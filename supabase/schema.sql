-- VoteArena schema (Supabase / PostgreSQL)
-- Jalankan seluruh file ini di Supabase SQL Editor.

-- =========================================================
-- TABEL
-- =========================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  role text not null default 'penonton' check (role in ('penonton', 'peserta', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text not null default '',
  poster_url text,
  location text not null default '',
  start_date date,
  end_date date,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.event_days (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  day_number int not null,
  date date,
  price int not null default 0 check (price >= 0),
  is_active boolean not null default true,
  unique (event_id, day_number)
);

create table if not exists public.candidates (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  category text not null check (category in ('tim', 'peserta')),
  name text not null,
  photo_url text,
  bio text not null default '',
  members text[] not null default '{}',
  vote_count int not null default 0 check (vote_count >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists candidates_event_category_idx on public.candidates (event_id, category);

create table if not exists public.quota_products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price int not null check (price >= 0),
  quota_amount int not null check (quota_amount > 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('ticket', 'quota')),
  event_id uuid references public.events (id) on delete set null,
  event_day_ids uuid[] not null default '{}',
  quota_product_id uuid references public.quota_products (id) on delete set null,
  quantity int not null default 1 check (quantity > 0),
  total_price int not null default 0 check (total_price >= 0),
  status text not null default 'pending' check (status in ('pending', 'paid', 'rejected')),
  proof_url text,
  created_at timestamptz not null default now()
);

create index if not exists orders_user_idx on public.orders (user_id);

create table if not exists public.wallets (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  balance int not null default 0 check (balance >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.event_wallets (
  user_id uuid not null references public.profiles (id) on delete cascade,
  event_id uuid not null references public.events (id) on delete cascade,
  category text not null check (category in ('tim', 'peserta')),
  balance int not null default 0 check (balance >= 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, event_id, category)
);

create table if not exists public.votes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  candidate_id uuid not null references public.candidates (id) on delete cascade,
  event_id uuid not null references public.events (id) on delete cascade,
  amount int not null check (amount > 0),
  created_at timestamptz not null default now()
);

create index if not exists votes_user_idx on public.votes (user_id);
create index if not exists votes_candidate_idx on public.votes (candidate_id);

-- =========================================================
-- HELPER
-- =========================================================

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );
$$;

-- Buat profil + wallet otomatis saat user sign up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role text;
begin
  v_role := coalesce(new.raw_user_meta_data ->> 'role', 'penonton');
  if v_role not in ('penonton', 'peserta') then
    v_role := 'penonton';
  end if;

  insert into public.profiles (id, full_name, role)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''), v_role)
  on conflict (id) do nothing;

  insert into public.wallets (user_id, balance)
  values (new.id, 0)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Cegah user biasa mengubah role sendiri.
create or replace function public.guard_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role <> old.role and not public.is_admin() then
    raise exception 'role tidak boleh diubah';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_profile_role on public.profiles;
create trigger trg_guard_profile_role
before update on public.profiles
for each row execute function public.guard_profile_role();

-- =========================================================
-- RPC: ORDER
-- =========================================================

create or replace function public.create_ticket_order(p_event_id uuid, p_day_ids uuid[])
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count int;
  v_total int;
  v_order_id uuid;
begin
  if auth.uid() is null then
    raise exception 'harus login';
  end if;

  if exists (
    select 1 from public.candidates c
    where c.event_id = p_event_id and c.user_id = auth.uid()
  ) then
    raise exception 'peserta tidak bisa membeli tiket untuk event yang diikuti';
  end if;

  select count(*), coalesce(sum(price), 0)
    into v_count, v_total
  from public.event_days
  where id = any (p_day_ids) and event_id = p_event_id and is_active;

  if coalesce(array_length(p_day_ids, 1), 0) = 0 or v_count <> array_length(p_day_ids, 1) then
    raise exception 'hari tiket tidak valid';
  end if;

  insert into public.orders (user_id, kind, event_id, event_day_ids, quantity, total_price, status)
  values (auth.uid(), 'ticket', p_event_id, p_day_ids, v_count, v_total, 'pending')
  returning id into v_order_id;

  return v_order_id;
end;
$$;

create or replace function public.create_quota_order(p_product_id uuid, p_quantity int default 1)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_price int;
  v_order_id uuid;
begin
  if auth.uid() is null then
    raise exception 'harus login';
  end if;
  if p_quantity is null or p_quantity < 1 then
    raise exception 'jumlah tidak valid';
  end if;

  select price into v_price
  from public.quota_products
  where id = p_product_id and is_active;

  if v_price is null then
    raise exception 'paket kuota tidak ditemukan';
  end if;

  insert into public.orders (user_id, kind, quota_product_id, quantity, total_price, status)
  values (auth.uid(), 'quota', p_product_id, p_quantity, v_price * p_quantity, 'pending')
  returning id into v_order_id;

  return v_order_id;
end;
$$;

-- Admin menyetujui order -> saldo suara bertambah.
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

create or replace function public.reject_order(p_order_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'hanya admin yang bisa menolak';
  end if;
  update public.orders set status = 'rejected' where id = p_order_id and status = 'pending';
end;
$$;

-- =========================================================
-- RPC: VOTE
-- =========================================================

-- Pakai saldo event dulu, lalu saldo global.
-- Peserta event hanya boleh memakai saldo global untuk event yang diikuti.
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

grant execute on function public.create_ticket_order(uuid, uuid[]) to authenticated;
grant execute on function public.create_quota_order(uuid, int) to authenticated;
grant execute on function public.confirm_order(uuid) to authenticated;
grant execute on function public.reject_order(uuid) to authenticated;
grant execute on function public.cast_vote(uuid, int) to authenticated;

-- =========================================================
-- ROW LEVEL SECURITY
-- =========================================================

alter table public.profiles enable row level security;
alter table public.events enable row level security;
alter table public.event_days enable row level security;
alter table public.candidates enable row level security;
alter table public.quota_products enable row level security;
alter table public.orders enable row level security;
alter table public.wallets enable row level security;
alter table public.event_wallets enable row level security;
alter table public.votes enable row level security;

-- profiles
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles
  for select using (id = auth.uid() or public.is_admin());

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists profiles_admin_all on public.profiles;
create policy profiles_admin_all on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- events
drop policy if exists events_read on public.events;
create policy events_read on public.events
  for select using (is_active or public.is_admin());

drop policy if exists events_admin on public.events;
create policy events_admin on public.events
  for all using (public.is_admin()) with check (public.is_admin());

-- event_days
drop policy if exists event_days_read on public.event_days;
create policy event_days_read on public.event_days
  for select using (is_active or public.is_admin());

drop policy if exists event_days_admin on public.event_days;
create policy event_days_admin on public.event_days
  for all using (public.is_admin()) with check (public.is_admin());

-- candidates
drop policy if exists candidates_read on public.candidates;
create policy candidates_read on public.candidates
  for select using (is_active or public.is_admin());

drop policy if exists candidates_admin on public.candidates;
create policy candidates_admin on public.candidates
  for all using (public.is_admin()) with check (public.is_admin());

-- quota_products
drop policy if exists quota_products_read on public.quota_products;
create policy quota_products_read on public.quota_products
  for select using (is_active or public.is_admin());

drop policy if exists quota_products_admin on public.quota_products;
create policy quota_products_admin on public.quota_products
  for all using (public.is_admin()) with check (public.is_admin());

-- orders
drop policy if exists orders_select on public.orders;
create policy orders_select on public.orders
  for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists orders_insert_own on public.orders;
create policy orders_insert_own on public.orders
  for insert with check (user_id = auth.uid() and status = 'pending');

drop policy if exists orders_admin on public.orders;
create policy orders_admin on public.orders
  for all using (public.is_admin()) with check (public.is_admin());

-- wallets (hanya baca; perubahan lewat RPC security definer)
drop policy if exists wallets_select on public.wallets;
create policy wallets_select on public.wallets
  for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists wallets_admin on public.wallets;
create policy wallets_admin on public.wallets
  for all using (public.is_admin()) with check (public.is_admin());

-- event_wallets
drop policy if exists event_wallets_select on public.event_wallets;
create policy event_wallets_select on public.event_wallets
  for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists event_wallets_admin on public.event_wallets;
create policy event_wallets_admin on public.event_wallets
  for all using (public.is_admin()) with check (public.is_admin());

-- votes
drop policy if exists votes_select on public.votes;
create policy votes_select on public.votes
  for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists votes_admin on public.votes;
create policy votes_admin on public.votes
  for all using (public.is_admin()) with check (public.is_admin());

-- =========================================================
-- GRANTS
-- RLS mengatur baris, GRANT mengatur akses tabel.
-- Tanpa grant, anon/authenticated akan kena "permission denied".
-- =========================================================

grant usage on schema public to anon, authenticated;

-- Baca publik (landing, event, kandidat, paket kuota)
grant select on public.events, public.event_days, public.candidates, public.quota_products to anon, authenticated;

-- User login: baca data milik sendiri
grant select on public.profiles to authenticated;
grant select on public.orders to authenticated;
grant select on public.wallets to authenticated;
grant select on public.event_wallets to authenticated;
grant select on public.votes to authenticated;

-- User login: insert order (RLS membatasi hanya order milik sendiri & status pending)
grant insert on public.orders to authenticated;

-- Admin (RLS membatasi hanya role admin) untuk kelola data
grant insert, update, delete on public.events to authenticated;
grant insert, update, delete on public.event_days to authenticated;
grant insert, update, delete on public.candidates to authenticated;
grant insert, update, delete on public.quota_products to authenticated;
grant update on public.profiles to authenticated;
grant insert, update, delete on public.orders to authenticated;
grant insert, update, delete on public.wallets to authenticated;
grant insert, update, delete on public.event_wallets to authenticated;
grant insert, update, delete on public.votes to authenticated;

-- =========================================================
-- PEMBAYARAN DUMMY (Tunai/QRIS) + AUTO-LUNAS
-- =========================================================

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
    insert into public.event_wallets (user_id, event_id, category, balance)
    values
      (v_order.user_id, v_order.event_id, 'tim', v_days),
      (v_order.user_id, v_order.event_id, 'peserta', v_days)
    on conflict (user_id, event_id, category)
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

-- Reload PostgREST schema cache
notify pgrst, 'reload schema';

