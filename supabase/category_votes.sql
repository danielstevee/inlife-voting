-- Migrasi: 1 tiket hari = 1 suara Tim Terbaik + 1 suara Peserta Terbaik.
-- Jalankan di Supabase SQL Editor.
-- Catatan: tabel event_wallets dimigrasi ke versi per-kategori.
-- Saldo lama dipertahankan dan dibagi ke kategori 'tim' dan 'peserta'.

-- Kolom pembayaran dummy (kalau belum ada)
alter table public.orders add column if not exists payment_method text;
alter table public.orders add column if not exists paid_at timestamptz;
alter table public.orders drop constraint if exists orders_payment_method_check;
alter table public.orders add constraint orders_payment_method_check
  check (payment_method is null or payment_method in ('tunai', 'qris'));

-- Migrasi tabel event_wallets agar punya kategori (tim/peserta),
-- sambil MEMPERTAHANKAN saldo lama (dibagi ke kedua kategori).
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'event_wallets' and column_name = 'category'
  ) then
    return;
  end if;

  if to_regclass('public.event_wallets') is null then
    return;
  end if;

  drop table if exists public.event_wallets_new cascade;

  create table public.event_wallets_new (
    user_id uuid not null references public.profiles (id) on delete cascade,
    event_id uuid not null references public.events (id) on delete cascade,
    category text not null check (category in ('tim', 'peserta')),
    balance int not null default 0 check (balance >= 0),
    updated_at timestamptz not null default now(),
    primary key (user_id, event_id, category)
  );

  insert into public.event_wallets_new (user_id, event_id, category, balance)
  select user_id, event_id, 'tim', balance from public.event_wallets
  union all
  select user_id, event_id, 'peserta', balance from public.event_wallets;

  drop table public.event_wallets cascade;
  alter table public.event_wallets_new rename to event_wallets;
end $$;

create table if not exists public.event_wallets (
  user_id uuid not null references public.profiles (id) on delete cascade,
  event_id uuid not null references public.events (id) on delete cascade,
  category text not null check (category in ('tim', 'peserta')),
  balance int not null default 0 check (balance >= 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, event_id, category)
);

alter table public.event_wallets enable row level security;

drop policy if exists event_wallets_select on public.event_wallets;
create policy event_wallets_select on public.event_wallets
  for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists event_wallets_admin on public.event_wallets;
create policy event_wallets_admin on public.event_wallets
  for all using (public.is_admin()) with check (public.is_admin());

grant select on public.event_wallets to authenticated;
grant insert, update, delete on public.event_wallets to authenticated;

-- Admin konfirmasi order: tiket -> +hari untuk Tim DAN Peserta.
create or replace function public.confirm_order(p_order_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders;
  v_quota int;
  v_days int;
begin
  if not public.is_admin() then
    raise exception 'hanya admin yang bisa konfirmasi';
  end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if v_order.id is null then
    raise exception 'order tidak ditemukan';
  end if;
  if v_order.status = 'paid' then
    return;
  end if;
  if v_order.status <> 'pending' then
    raise exception 'order tidak bisa dikonfirmasi';
  end if;

  if v_order.kind = 'ticket' then
    v_days := coalesce(array_length(v_order.event_day_ids, 1), 0);
    insert into public.event_wallets (user_id, event_id, category, balance)
    values
      (v_order.user_id, v_order.event_id, 'tim', v_days),
      (v_order.user_id, v_order.event_id, 'peserta', v_days)
    on conflict (user_id, event_id, category)
    do update set balance = public.event_wallets.balance + excluded.balance, updated_at = now();
  else
    select quota_amount into v_quota from public.quota_products where id = v_order.quota_product_id;
    if v_quota is null then
      raise exception 'paket kuota tidak ditemukan';
    end if;
    insert into public.wallets (user_id, balance)
    values (v_order.user_id, v_quota * v_order.quantity)
    on conflict (user_id)
    do update set balance = public.wallets.balance + excluded.balance, updated_at = now();
  end if;

  update public.orders set status = 'paid' where id = p_order_id;
end;
$$;

-- Vote: pakai saldo event SESUAI KATEGORI kandidat, lalu kuota global.
create or replace function public.cast_vote(p_candidate_id uuid, p_amount int)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_event_id uuid;
  v_category text;
  v_is_peserta boolean;
  v_event_bal int := 0;
  v_global_bal int := 0;
  v_remaining int;
  v_use int;
begin
  if auth.uid() is null then
    raise exception 'harus login';
  end if;
  if p_amount is null or p_amount < 1 then
    raise exception 'jumlah vote tidak valid';
  end if;

  select event_id, category into v_event_id, v_category
  from public.candidates
  where id = p_candidate_id and is_active;

  if v_event_id is null then
    raise exception 'kandidat tidak ditemukan';
  end if;

  select exists (
    select 1 from public.candidates c
    where c.event_id = v_event_id and c.user_id = auth.uid()
  ) into v_is_peserta;

  insert into public.wallets (user_id, balance)
  values (auth.uid(), 0)
  on conflict (user_id) do nothing;

  select balance into v_global_bal
  from public.wallets where user_id = auth.uid() for update;

  if not v_is_peserta then
    insert into public.event_wallets (user_id, event_id, category, balance)
    values (auth.uid(), v_event_id, v_category, 0)
    on conflict (user_id, event_id, category) do nothing;

    select balance into v_event_bal
    from public.event_wallets
    where user_id = auth.uid() and event_id = v_event_id and category = v_category
    for update;
  end if;

  v_remaining := p_amount;

  if not v_is_peserta and v_event_bal > 0 then
    v_use := least(v_event_bal, v_remaining);
    update public.event_wallets
    set balance = balance - v_use, updated_at = now()
    where user_id = auth.uid() and event_id = v_event_id and category = v_category;
    v_remaining := v_remaining - v_use;
  end if;

  if v_remaining > 0 then
    if v_global_bal < v_remaining then
      raise exception 'saldo suara tidak cukup';
    end if;
    update public.wallets
    set balance = balance - v_remaining, updated_at = now()
    where user_id = auth.uid();
  end if;

  update public.candidates
  set vote_count = vote_count + p_amount
  where id = p_candidate_id;

  insert into public.votes (user_id, candidate_id, event_id, amount)
  values (auth.uid(), p_candidate_id, v_event_id, p_amount);
end;
$$;

-- Pembayaran dummy: tiket -> +hari untuk Tim DAN Peserta.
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
    insert into public.event_wallets (user_id, event_id, category, balance)
    values
      (v_order.user_id, v_order.event_id, 'tim', v_days),
      (v_order.user_id, v_order.event_id, 'peserta', v_days)
    on conflict (user_id, event_id, category)
    do update set balance = public.event_wallets.balance + excluded.balance, updated_at = now();
  else
    select quota_amount into v_quota from public.quota_products where id = v_order.quota_product_id;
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

grant execute on function public.confirm_order(uuid) to authenticated;
grant execute on function public.cast_vote(uuid, int) to authenticated;
grant execute on function public.pay_order_simulated(uuid, text) to authenticated;

notify pgrst, 'reload schema';
