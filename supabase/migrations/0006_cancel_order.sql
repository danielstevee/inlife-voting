-- ============================================================
-- VoteArena — RPC cancel_order (pembeli membatalkan pesanan
-- sebelum mengirim pembayaran; stok otomatis dikembalikan)
-- Jalankan di Supabase Dashboard > SQL Editor (setelah 0005)
-- ============================================================

create or replace function public.cancel_order(p_order_id text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_order public.orders%rowtype;
begin
  if v_uid is null then raise exception 'Silakan masuk terlebih dahulu.'; end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if not found or v_order.user_id <> v_uid then
    raise exception 'Pesanan tidak ditemukan.';
  end if;

  if v_order.status <> 'pending' then
    raise exception 'Pesanan tidak dapat dibatalkan.';
  end if;
  if v_order.payment_method is not null then
    raise exception 'Pembayaran sudah dikirim dan sedang diverifikasi admin.';
  end if;

  if v_order.kind = 'ticket' then
    update public.event_days d
    set stock = d.stock + 1
    from public.order_days od
    where od.order_id = v_order.id
      and od.event_day_id = d.id
      and d.stock is not null;
  elsif v_order.kind = 'quota' and v_order.quota_product_id is not null then
    update public.quota_products
    set stock = stock + v_order.quantity
    where id = v_order.quota_product_id
      and stock is not null;
  end if;

  update public.orders
  set status = 'rejected',
      reject_reason = 'Dibatalkan oleh pembeli',
      reviewed_by = v_uid,
      reviewed_at = now()
  where id = p_order_id;
end;
$$;

grant execute on function public.cancel_order(text) to authenticated;
