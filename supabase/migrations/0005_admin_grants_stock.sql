-- ============================================================
-- VoteArena — hak tulis admin (panel) + set stok awal 50
-- Jalankan di Supabase Dashboard > SQL Editor (setelah 0004_stock.sql)
-- ============================================================

-- ------------------------------------------------------------
-- 1. GRANT: panel admin menulis langsung ke tabel (RLS tetap
--    membatasi hanya role admin yang lolos policy "admin manage")
-- ------------------------------------------------------------
grant insert, update, delete on public.events to authenticated;
grant insert, update, delete on public.event_days to authenticated;
grant insert, update, delete on public.candidates to authenticated;
grant insert, update, delete on public.quota_products to authenticated;

-- ------------------------------------------------------------
-- 2. Set stok awal = 50 untuk semua hari tiket & paket kuota
--    yang belum punya batas stok
-- ------------------------------------------------------------
update public.event_days set stock = 50 where stock is null;
update public.quota_products set stock = 50 where stock is null;

-- Verifikasi
select 'event_days' as tabel, id, stock from public.event_days order by id;
select 'quota_products' as tabel, id, stock from public.quota_products order by id;
