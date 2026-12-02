-- Migrasi pembayaran dummy (Tunai/QRIS) + auto-lunas.
-- Jalankan di Supabase SQL Editor (setelah schema.sql).

alter table public.orders add column if not exists payment_method text;
alter table public.orders add column if not exists paid_at timestamptz;

alter table public.orders drop constraint if exists orders_payment_method_check;
alter table public.orders add constraint orders_payment_method_check
  check (payment_method is null or payment_method in ('tunai', 'qris'));

create or replace function public.pay_order_simulated(p_order_id uuid, p_method text default 'tunai')
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders;
  v_quota int;
  v_days int;
  v_method text;
begin
  if auth.uid() is null then
    raise exception 'harus login';
  end if;

  v_method := lower(coalesce(p_method, 'tunai'));
  if v_method not in ('tunai', 'qris') then
    raise exception 'metode pembayaran tidak valid';
  end if;

  select * into v_order
  from public.orders
  where id = p_order_id and user_id = auth.uid()
  for update;

  if v_order.id is null then
    raise exception 'order tidak ditemukan';
  end if;
  if v_order.status = 'paid' then
    return;
  end if;
  if v_order.status <> 'pending' then
    raise exception 'order tidak bisa dibayar';
  end if;

  if v_order.kind = 'ticket' then
    v_days := coalesce(array_length(v_order.event_day_ids, 1), 0);
    insert into public.event_wallets (user_id, event_id, balance)
    values (v_order.user_id, v_order.event_id, v_days)
    on conflict (user_id, event_id)
    do update set balance = public.event_wallets.balance + excluded.balance, updated_at = now();
  else
    select quota_amount into v_quota
    from public.quota_products
    where id = v_order.quota_product_id;
    if v_quota is null then
      raise exception 'paket kuota tidak ditemukan';
    end if;
    insert into public.wallets (user_id, balance)
    values (v_order.user_id, v_quota * v_order.quantity)
    on conflict (user_id)
    do update set balance = public.wallets.balance + excluded.balance, updated_at = now();
  end if;

  update public.orders
  set status = 'paid', paid_at = now(), payment_method = v_method
  where id = p_order_id;
end;
$$;

grant execute on function public.pay_order_simulated(uuid, text) to authenticated;

-- Paksa PostgREST memuat ulang skema (agar RPC langsung dikenali)
notify pgrst, 'reload schema';

