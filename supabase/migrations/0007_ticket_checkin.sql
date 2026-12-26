-- ============================================================
-- VoteArena — E-tiket (QR per hari) + check-in kehadiran hari H
-- Jalankan di Supabase Dashboard > SQL Editor (setelah 0006)
-- ticket_code dibuat per (order, hari) dan ditampilkan ke pembeli
-- hanya setelah pesanan berstatus 'paid' (lunas).
-- ============================================================

-- ------------------------------------------------------------
-- 1. KOLOM TIKET DI order_days
-- ------------------------------------------------------------
alter table public.order_days
  add column if not exists ticket_code text;

alter table public.order_days
  add column if not exists checked_in_at timestamptz;

alter table public.order_days
  add column if not exists checked_in_by uuid references public.profiles (id) on delete set null;

-- Backfill kode tiket untuk baris yang sudah ada (termasuk order lunas lama)
update public.order_days
set ticket_code = 'TKT-' || upper(replace(gen_random_uuid()::text, '-', ''))
where ticket_code is null;

alter table public.order_days
  alter column ticket_code set not null;

create unique index if not exists order_days_ticket_code_idx
  on public.order_days (ticket_code);

-- ------------------------------------------------------------
-- 2. RPC create_ticket_order: generate kode tiket per hari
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

  insert into public.order_days (order_id, event_day_id, ticket_code)
  select v_order_id, id, 'TKT-' || upper(replace(gen_random_uuid()::text, '-', ''))
  from public.event_days
  where event_id = p_event_id and id = any (p_day_ids);

  return v_order_id;
end;
$$;

-- ------------------------------------------------------------
-- 3. RPC check_in_ticket: admin memindai kode tiket di hari H
--    - tiket harus berasal dari pesanan berstatus 'paid'
--    - scan pertama menandai kehadiran; scan ulang tidak menimpa
--      waktu check-in pertama dan mengembalikan already = true
-- ------------------------------------------------------------
create or replace function public.check_in_ticket(p_ticket_code text)
returns table (
  ticket_code text,
  order_id text,
  buyer_name text,
  buyer_email text,
  event_title text,
  day_label text,
  day_date text,
  checked_in_at timestamptz,
  already boolean
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_code text := upper(trim(coalesce(p_ticket_code, '')));
  v_day public.order_days%rowtype;
  v_order public.orders%rowtype;
  v_customer public.profiles%rowtype;
  v_event_title text;
  v_day_label text;
  v_day_date text;
  v_already boolean;
  v_checked_at timestamptz;
begin
  if v_uid is null then raise exception 'Silakan masuk terlebih dahulu.'; end if;
  if not public.is_admin() then raise exception 'Hanya admin yang bisa check-in tiket.'; end if;
  if v_code = '' then raise exception 'Kode tiket tidak valid.'; end if;

  select od.* into v_day
  from public.order_days od
  where od.ticket_code = v_code
  for update;

  if not found then
    raise exception 'Tiket tidak ditemukan. Periksa kembali kode tiket.';
  end if;

  select o.* into v_order
  from public.orders o
  where o.id = v_day.order_id;

  if not found then
    raise exception 'Pesanan tiket tidak ditemukan.';
  end if;

  if v_order.status = 'pending' then
    raise exception 'Pembayaran tiket belum lunas.';
  end if;

  if v_order.status <> 'paid' then
    raise exception 'Pesanan tiket sudah dibatalkan atau ditolak.';
  end if;

  select p.* into v_customer
  from public.profiles p
  where p.id = v_order.user_id;

  select e.title into v_event_title
  from public.events e
  where e.id = v_order.event_id;

  select d.label, d.date into v_day_label, v_day_date
  from public.event_days d
  where d.id = v_day.event_day_id;

  v_already := v_day.checked_in_at is not null;

  if v_already then
    v_checked_at := v_day.checked_in_at;
  else
    update public.order_days od
    set checked_in_at = now(),
        checked_in_by = v_uid
    where od.order_id = v_day.order_id
      and od.event_day_id = v_day.event_day_id
    returning od.checked_in_at into v_checked_at;
  end if;

  return query
  select
    v_day.ticket_code,
    v_day.order_id,
    coalesce(v_customer.full_name, '-'),
    coalesce(v_customer.email, '-'),
    coalesce(v_event_title, 'Event'),
    coalesce(v_day_label, '-'),
    coalesce(v_day_date, ''),
    v_checked_at,
    v_already;
end;
$$;

-- ------------------------------------------------------------
-- 4. GRANT
-- ------------------------------------------------------------
grant execute on function public.create_ticket_order(text, text[]) to anon, authenticated;
grant execute on function public.check_in_ticket(text) to authenticated;
