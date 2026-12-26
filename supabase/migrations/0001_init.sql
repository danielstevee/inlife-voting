-- ============================================================
-- VoteArena — Supabase schema, RPC, RLS
-- Jalankan di Supabase Dashboard > SQL Editor (sekali saja)
-- ============================================================

-- ------------------------------------------------------------
-- 1. TABEL
-- ------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  full_name text not null,
  role text not null default 'penonton' check (role in ('penonton', 'peserta', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.events (
  id text primary key,
  slug text not null unique,
  title text not null,
  location text not null default '',
  image text not null default '',
  description text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.event_days (
  id text primary key,
  event_id text not null references public.events (id) on delete cascade,
  label text not null,
  date text not null default '',
  price integer not null default 0 check (price >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.candidates (
  id text primary key,
  event_id text not null references public.events (id) on delete cascade,
  category text not null check (category in ('tim', 'peserta')),
  name text not null,
  team text,
  image text not null default '',
  bio text,
  votes integer not null default 0 check (votes >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.quota_products (
  id text primary key,
  name text not null,
  price integer not null default 0 check (price >= 0),
  quota_amount integer not null check (quota_amount > 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id text primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('ticket', 'quota')),
  event_id text references public.events (id) on delete set null,
  quota_product_id text references public.quota_products (id) on delete set null,
  quantity integer not null default 1 check (quantity > 0),
  total_price integer not null default 0 check (total_price >= 0),
  status text not null default 'pending' check (status in ('pending', 'paid', 'rejected')),
  payment_method text check (payment_method in ('tunai', 'qris')),
  proof_url text,
  paid_at timestamptz,
  reviewed_by uuid references public.profiles (id) on delete set null,
  reviewed_at timestamptz,
  reject_reason text,
  created_at timestamptz not null default now()
);

create table if not exists public.order_days (
  order_id text not null references public.orders (id) on delete cascade,
  event_day_id text not null references public.event_days (id) on delete cascade,
  primary key (order_id, event_day_id)
);

create table if not exists public.wallets (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  global integer not null default 0 check (global >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.wallet_event_balances (
  user_id uuid not null references public.profiles (id) on delete cascade,
  event_id text not null references public.events (id) on delete cascade,
  category text not null check (category in ('tim', 'peserta')),
  balance integer not null default 0 check (balance >= 0),
  primary key (user_id, event_id, category)
);

create table if not exists public.vote_logs (
  id bigserial primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  candidate_id text not null references public.candidates (id) on delete cascade,
  amount integer not null check (amount > 0),
  created_at timestamptz not null default now()
);

create index if not exists orders_user_id_idx on public.orders (user_id);
create index if not exists orders_status_idx on public.orders (status);
create index if not exists candidates_event_id_idx on public.candidates (event_id);
create index if not exists vote_logs_user_id_idx on public.vote_logs (user_id);

-- ------------------------------------------------------------
-- 2. FUNGSI & TRIGGER
-- ------------------------------------------------------------

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Auto-buat profile + wallet saat user mendaftar lewat Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), split_part(new.email, '@', 1)),
    case
      when new.raw_user_meta_data ->> 'role' in ('penonton', 'peserta')
        then new.raw_user_meta_data ->> 'role'
      else 'penonton'
    end
  )
  on conflict (id) do nothing;

  insert into public.wallets (user_id) values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ------------------------------------------------------------
-- 3. RPC (semua penulisan data lewat fungsi ini, atomik)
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
  v_order_id text := 'order_' || gen_random_uuid()::text;
begin
  if v_uid is null then raise exception 'Silakan masuk terlebih dahulu.'; end if;

  select * into v_event from public.events where id = p_event_id and is_active;
  if not found then raise exception 'Event tidak ditemukan.'; end if;

  select count(*), coalesce(sum(price), 0)
    into v_count, v_total
  from public.event_days
  where event_id = p_event_id and id = any (p_day_ids);

  if v_count = 0 or v_count <> coalesce(array_length(p_day_ids, 1), 0) then
    raise exception 'Hari tiket tidak valid.';
  end if;

  insert into public.orders (id, user_id, kind, event_id, quantity, total_price, status)
  values (v_order_id, v_uid, 'ticket', p_event_id, v_count, v_total, 'pending');

  insert into public.order_days (order_id, event_day_id)
  select v_order_id, id from public.event_days
  where event_id = p_event_id and id = any (p_day_ids);

  return v_order_id;
end;
$$;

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

  select * into v_product from public.quota_products where id = p_product_id and is_active;
  if not found then raise exception 'Paket kuota tidak ditemukan.'; end if;

  insert into public.orders (id, user_id, kind, quota_product_id, quantity, total_price, status)
  values (v_order_id, v_uid, 'quota', p_product_id, p_quantity, v_product.price * p_quantity, 'pending');

  return v_order_id;
end;
$$;

-- User mengirim metode pembayaran + (opsional) bukti bayar. Status tetap pending sampai di-acc admin.
create or replace function public.submit_payment(p_order_id text, p_method text, p_proof_url text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'Silakan masuk terlebih dahulu.'; end if;
  if p_method not in ('tunai', 'qris') then raise exception 'Metode pembayaran tidak valid.'; end if;

  update public.orders
  set payment_method = p_method,
      proof_url = nullif(p_proof_url, '')
  where id = p_order_id and user_id = v_uid and status = 'pending';

  if not found then
    raise exception 'Pesanan tidak ditemukan atau sudah diproses.';
  end if;
end;
$$;

-- Admin acc pesanan: tandai lunas + isi saldo suara secara atomik
create or replace function public.approve_order(p_order_id text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_days integer;
  v_product public.quota_products%rowtype;
begin
  if not public.is_admin() then raise exception 'Hanya admin yang bisa menyetujui pesanan.'; end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if not found then raise exception 'Pesanan tidak ditemukan.'; end if;
  if v_order.status = 'paid' then return; end if;
  if v_order.status <> 'pending' then raise exception 'Pesanan tidak bisa disetujui.'; end if;

  insert into public.wallets (user_id) values (v_order.user_id)
  on conflict (user_id) do nothing;

  if v_order.kind = 'ticket' then
    select count(*) into v_days from public.order_days where order_id = v_order.id;

    insert into public.wallet_event_balances (user_id, event_id, category, balance)
    values
      (v_order.user_id, v_order.event_id, 'tim', v_days),
      (v_order.user_id, v_order.event_id, 'peserta', v_days)
    on conflict (user_id, event_id, category)
    do update set balance = public.wallet_event_balances.balance + excluded.balance;
  elsif v_order.kind = 'quota' then
    select * into v_product from public.quota_products where id = v_order.quota_product_id;
    if not found then raise exception 'Paket kuota tidak ditemukan.'; end if;

    update public.wallets
    set global = global + (v_product.quota_amount * v_order.quantity),
        updated_at = now()
    where user_id = v_order.user_id;
  end if;

  update public.orders
  set status = 'paid',
      paid_at = now(),
      reviewed_by = auth.uid(),
      reviewed_at = now(),
      reject_reason = null
  where id = p_order_id;
end;
$$;

create or replace function public.reject_order(p_order_id text, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'Hanya admin yang bisa menolak pesanan.'; end if;

  update public.orders
  set status = 'rejected',
      reject_reason = nullif(p_reason, ''),
      reviewed_by = auth.uid(),
      reviewed_at = now()
  where id = p_order_id and status = 'pending';

  if not found then raise exception 'Pesanan tidak dapat ditolak.'; end if;
end;
$$;

-- Voting: saldo event dipakai dulu, lalu kuota global
create or replace function public.cast_vote(p_candidate_id text, p_amount integer)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_candidate public.candidates%rowtype;
  v_global integer;
  v_event_balance integer;
  v_from_event integer;
  v_from_global integer;
begin
  if v_uid is null then raise exception 'Silakan masuk terlebih dahulu.'; end if;
  if p_amount is null or p_amount < 1 then raise exception 'Jumlah vote tidak valid.'; end if;

  select * into v_candidate from public.candidates where id = p_candidate_id;
  if not found then raise exception 'Kandidat tidak ditemukan.'; end if;

  insert into public.wallets (user_id) values (v_uid)
  on conflict (user_id) do nothing;

  select global into v_global from public.wallets where user_id = v_uid for update;

  select balance into v_event_balance
  from public.wallet_event_balances
  where user_id = v_uid and event_id = v_candidate.event_id and category = v_candidate.category
  for update;
  v_event_balance := coalesce(v_event_balance, 0);

  if v_event_balance + v_global < p_amount then
    raise exception 'Saldo suara tidak cukup.';
  end if;

  v_from_event := least(v_event_balance, p_amount);
  v_from_global := p_amount - v_from_event;

  if v_from_event > 0 then
    update public.wallet_event_balances
    set balance = balance - v_from_event
    where user_id = v_uid and event_id = v_candidate.event_id and category = v_candidate.category;
  end if;

  if v_from_global > 0 then
    update public.wallets
    set global = global - v_from_global, updated_at = now()
    where user_id = v_uid;
  end if;

  insert into public.vote_logs (user_id, candidate_id, amount)
  values (v_uid, p_candidate_id, p_amount);

  update public.candidates set votes = votes + p_amount where id = p_candidate_id;
end;
$$;

create or replace function public.admin_set_role(p_user_id uuid, p_role text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'Hanya admin yang bisa mengubah role.'; end if;
  if p_role not in ('penonton', 'peserta', 'admin') then raise exception 'Role tidak valid.'; end if;

  update public.profiles set role = p_role where id = p_user_id;
end;
$$;

-- ------------------------------------------------------------
-- 4. RLS
-- ------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.events enable row level security;
alter table public.event_days enable row level security;
alter table public.candidates enable row level security;
alter table public.quota_products enable row level security;
alter table public.orders enable row level security;
alter table public.order_days enable row level security;
alter table public.wallets enable row level security;
alter table public.wallet_event_balances enable row level security;
alter table public.vote_logs enable row level security;

-- profiles: baca sendiri atau admin
drop policy if exists "profiles select own or admin" on public.profiles;
create policy "profiles select own or admin" on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_admin());

-- konten publik: baca semua (nonaktif hanya terlihat admin), tulis hanya admin
drop policy if exists "events public read" on public.events;
create policy "events public read" on public.events
  for select to anon, authenticated
  using (is_active or public.is_admin());

drop policy if exists "events admin manage" on public.events;
create policy "events admin manage" on public.events
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "event_days public read" on public.event_days;
create policy "event_days public read" on public.event_days
  for select to anon, authenticated
  using (
    exists (
      select 1 from public.events e
      where e.id = event_id and (e.is_active or public.is_admin())
    )
  );

drop policy if exists "event_days admin manage" on public.event_days;
create policy "event_days admin manage" on public.event_days
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "candidates public read" on public.candidates;
create policy "candidates public read" on public.candidates
  for select to anon, authenticated
  using (
    exists (
      select 1 from public.events e
      where e.id = event_id and (e.is_active or public.is_admin())
    )
  );

drop policy if exists "candidates admin manage" on public.candidates;
create policy "candidates admin manage" on public.candidates
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "quota_products public read" on public.quota_products;
create policy "quota_products public read" on public.quota_products
  for select to anon, authenticated
  using (is_active or public.is_admin());

drop policy if exists "quota_products admin manage" on public.quota_products;
create policy "quota_products admin manage" on public.quota_products
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- orders: baca milik sendiri atau admin (tulis hanya via RPC)
drop policy if exists "orders select own or admin" on public.orders;
create policy "orders select own or admin" on public.orders
  for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "order_days select own or admin" on public.order_days;
create policy "order_days select own or admin" on public.order_days
  for select to authenticated
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())
    )
  );

-- wallets: baca milik sendiri atau admin (tulis hanya via RPC)
drop policy if exists "wallets select own or admin" on public.wallets;
create policy "wallets select own or admin" on public.wallets
  for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "wallet_event_balances select own or admin" on public.wallet_event_balances;
create policy "wallet_event_balances select own or admin" on public.wallet_event_balances
  for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "vote_logs select own or admin" on public.vote_logs;
create policy "vote_logs select own or admin" on public.vote_logs
  for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- ------------------------------------------------------------
-- 5. STORAGE: bucket bukti pembayaran
-- ------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('payment-proofs', 'payment-proofs', true)
on conflict (id) do nothing;

drop policy if exists "payment proofs upload" on storage.objects;
create policy "payment proofs upload" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'payment-proofs');

drop policy if exists "payment proofs read" on storage.objects;
create policy "payment proofs read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'payment-proofs');
