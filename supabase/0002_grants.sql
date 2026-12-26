-- ============================================================
-- VoteArena — grant privilege + storage bucket
-- Jalankan di Supabase Dashboard > SQL Editor (setelah 0001_init.sql)
-- Semua statement idempoten (aman dijalankan berulang).
-- ============================================================

-- ------------------------------------------------------------
-- 1. GRANT: izinkan role anon & authenticated membaca tabel
--    (pembatasan baris tetap lewat RLS di 0001_init.sql;
--     semua penulisan data lewat RPC security definer)
-- ------------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to anon, authenticated;
grant execute on all functions in schema public to anon, authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- Tulis tabel untuk panel admin (RLS policy "admin manage" yang membatasi)
grant insert, update, delete on public.events to authenticated;
grant insert, update, delete on public.event_days to authenticated;
grant insert, update, delete on public.candidates to authenticated;
grant insert, update, delete on public.quota_products to authenticated;

alter default privileges in schema public
  grant select on tables to anon, authenticated;

-- ------------------------------------------------------------
-- 2. STORAGE: bucket bukti pembayaran + policy
-- ------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('payment-proofs', 'payment-proofs', true)
on conflict (id) do update set public = true;

drop policy if exists "payment proofs upload" on storage.objects;
create policy "payment proofs upload" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'payment-proofs');

drop policy if exists "payment proofs read" on storage.objects;
create policy "payment proofs read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'payment-proofs');
