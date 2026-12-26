-- ============================================================
-- VoteArena — pesan dukungan saat vote + hapus pesan
-- Jalankan di Supabase Dashboard > SQL Editor (setelah 0001_init.sql)
-- ============================================================

-- ------------------------------------------------------------
-- 1. TABEL vote_messages
-- ------------------------------------------------------------
create table if not exists public.vote_messages (
  id bigserial primary key,
  candidate_id text not null references public.candidates (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  display_name text,
  is_anonymous boolean not null default false,
  message text not null check (char_length(message) between 3 and 280),
  created_at timestamptz not null default now()
);

create index if not exists vote_messages_candidate_id_idx
  on public.vote_messages (candidate_id, created_at desc);

alter table public.vote_messages enable row level security;

drop policy if exists "vote_messages public read" on public.vote_messages;
create policy "vote_messages public read" on public.vote_messages
  for select to anon, authenticated
  using (
    exists (
      select 1 from public.candidates c
      join public.events e on e.id = c.event_id
      where c.id = candidate_id and (e.is_active or public.is_admin())
    )
  );

-- ------------------------------------------------------------
-- 2. RPC cast_vote (diperluas: pesan opsional + anonim)
-- ------------------------------------------------------------
drop function if exists public.cast_vote(text, integer);

create or replace function public.cast_vote(
  p_candidate_id text,
  p_amount integer,
  p_display_name text default null,
  p_message text default null,
  p_is_anonymous boolean default false
)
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
  v_message text := nullif(trim(coalesce(p_message, '')), '');
  v_name text;
begin
  if v_uid is null then raise exception 'Silakan masuk terlebih dahulu.'; end if;
  if p_amount is null or p_amount < 1 then raise exception 'Jumlah vote tidak valid.'; end if;

  select * into v_candidate from public.candidates where id = p_candidate_id;
  if not found then raise exception 'Kandidat tidak ditemukan.'; end if;

  if v_message is not null then
    if char_length(v_message) < 3 or char_length(v_message) > 280 then
      raise exception 'Pesan dukungan harus 3-280 karakter.';
    end if;
    if p_is_anonymous then
      v_name := null;
    else
      v_name := nullif(trim(coalesce(p_display_name, '')), '');
      if v_name is null then
        select full_name into v_name from public.profiles where id = v_uid;
      end if;
      v_name := coalesce(nullif(trim(v_name), ''), 'Pengunjung');
      if char_length(v_name) > 60 then
        raise exception 'Nama maksimal 60 karakter.';
      end if;
    end if;
  end if;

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

  if v_message is not null then
    insert into public.vote_messages (candidate_id, user_id, display_name, is_anonymous, message)
    values (p_candidate_id, v_uid, v_name, p_is_anonymous, v_message);
  end if;
end;
$$;

-- ------------------------------------------------------------
-- 3. RPC delete_message (pemilik pesan atau admin)
-- ------------------------------------------------------------
create or replace function public.delete_message(p_id bigint)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_msg public.vote_messages%rowtype;
  v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'Silakan masuk terlebih dahulu.'; end if;

  select * into v_msg from public.vote_messages where id = p_id;
  if not found then raise exception 'Pesan tidak ditemukan.'; end if;

  if v_msg.user_id <> v_uid and not public.is_admin() then
    raise exception 'Kamu hanya bisa menghapus pesanmu sendiri.';
  end if;

  delete from public.vote_messages where id = p_id;
end;
$$;

-- ------------------------------------------------------------
-- 4. GRANT
-- ------------------------------------------------------------
grant select on public.vote_messages to anon, authenticated;
grant usage, select on sequence public.vote_messages_id_seq to authenticated;
grant execute on function public.cast_vote(text, integer, text, text, boolean) to anon, authenticated;
grant execute on function public.delete_message(bigint) to authenticated;
