-- ============================================================
-- VoteArena — batas stok tiket event (per hari) & paket kuota
-- Jalankan di Supabase Dashboard > SQL Editor (setelah 0003_messages.sql)
-- stock = null  -> tanpa batas
-- stock = angka -> sisa stok yang masih bisa dipesan
-- ============================================================

-- ------------------------------------------------------------
-- 1. KOLOM STOK
-- ------------------------------------------------------------
alter table public.event_days
  add column if not exists stock integer;

alter table public.event_days
  drop constraint if exists event_days_stock_check;
alter table public.event_days
  add constraint event_days_stock_check check (stock is null or stock >= 0);

alter table public.quota_products
  add column if not exists stock integer;

alter table public.quota_products
  drop constraint if exists quota_products_stock_check;
alter table public.quota_products
  add constraint quota_products_stock_check check (stock is null or stock >= 0);

-- ------------------------------------------------------------
-- 2. RPC create_ticket_order (potong stok tiap hari saat order dibuat)
-- ------------------------------------------------------------
create or replace function public.create_ticket_order(p_event_id text, p_day_ids text[])
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_event public.events%rowtype;
  v_count integer;
  v_total integer;
  v_selected integer := coalesce(array_length(p_day_ids, 1), 0);
  v_habis text;
  v_order_id text := 'order_' || gen_random_uuid()::text;
begin
  if v_uid is null then raise exception 'Silakan masuk terlebih dahulu.'; end if;
  if v_selected = 0 then raise exception 'Hari tiket tidak valid.'; end if;

  select * into v_event from public.events where id = p_event_id and is_active;
  if not found then raise exception 'Event tidak ditemukan.'; end if;

  -- Kunci baris hari yang dipilih (urutan tetap untuk hindari deadlock)
  perform 1
  from public.event_days
  where event_id = p_event_id and id = any (p_day_ids)
  order by id
  for update;

  select count(*), coalesce(sum(price), 0)
    into v_count, v_total
  from public.event_days
  where event_id = p_event_id and id = any (p_day_ids);

  if v_count = 0 or v_count <> v_selected then
    raise exception 'Hari tiket tidak valid.';
  end if;

  select string_agg(label, ', ' order by label)
    into v_habis
  from public.event_days
  where event_id = p_event_id
    and id = any (p_day_ids)
    and stock is not null
    and stock < 1;

  if v_habis is not null then
    raise exception 'Stok tiket habis untuk: %.', v_habis;
  end if;

  update public.event_days
  set stock = stock - 1
  where event_id = p_event_id
    and id = any (p_day_ids)
    and stock is not null;

  insert into public.orders (id, user_id, kind, event_id, quantity, total_price, status)
  values (v_order_id, v_uid, 'ticket', p_event_id, v_count, v_total, 'pending');

  insert into public.order_days (order_id, event_day_id)
  select v_order_id, id from public.event_days
  where event_id = p_event_id and id = any (p_day_ids);

  return v_order_id;
end;
$$;

-- ------------------------------------------------------------
-- 3. RPC create_quota_order (potong stok sesuai jumlah paket)
-- ------------------------------------------------------------
create or replace function public.create_quota_order(p_product_id text, p_quantity integer)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_product public.quota_products%rowtype;
  v_order_id text := 'order_' || gen_random_uuid()::text;
begin
  if v_uid is null then raise exception 'Silakan masuk terlebih dahulu.'; end if;
  if p_quantity is null or p_quantity < 1 then raise exception 'Jumlah paket tidak valid.'; end if;

  select * into v_product
  from public.quota_products
  where id = p_product_id and is_active
  for update;

  if not found then raise exception 'Paket kuota tidak ditemukan.'; end if;

  if v_product.stock is not null and v_product.stock < p_quantity then
    raise exception 'Stok paket kuota habis.';
  end if;

  if v_product.stock is not null then
    update public.quota_products
    set stock = stock - p_quantity
    where id = p_product_id;
  end if;

  insert into public.orders (id, user_id, kind, quota_product_id, quantity, total_price, status)
  values (v_order_id, v_uid, 'quota', p_product_id, p_quantity, v_product.price * p_quantity, 'pending');

  return v_order_id;
end;
$$;

-- ------------------------------------------------------------
-- 4. RPC reject_order (kembalikan stok otomatis saat ditolak)
-- ------------------------------------------------------------
create or replace function public.reject_order(p_order_id text, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
begin
  if not public.is_admin() then raise exception 'Hanya admin yang bisa menolak pesanan.'; end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if not found then raise exception 'Pesanan tidak dapat ditolak.'; end if;
  if v_order.status <> 'pending' then raise exception 'Pesanan tidak dapat ditolak.'; end if;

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
      reject_reason = nullif(p_reason, ''),
      reviewed_by = auth.uid(),
      reviewed_at = now()
  where id = p_order_id;
end;
$$;

-- ------------------------------------------------------------
-- 5. GRANT (amankan hak akses RPC yang di-replace)
-- ------------------------------------------------------------
grant execute on function public.create_ticket_order(text, text[]) to anon, authenticated;
grant execute on function public.create_quota_order(text, integer) to anon, authenticated;
grant execute on function public.reject_order(text, text) to authenticated;
