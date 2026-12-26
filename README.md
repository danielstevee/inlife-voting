# VoteArena — E-Voting Event

Platform e-voting berbasis tiket event & paket kuota, dengan panel admin.

- **Tiket event** (per hari) → 1 hak suara Tim Terbaik + 1 hak suara Peserta Terbaik untuk event tersebut.
- **Paket kuota** → hak suara global (bisa dipakai di event mana pun).
- **Pembayaran** Tunai/QRIS dikirim user, lalu diverifikasi (di-acc/tolak) oleh admin sebelum saldo suara masuk.
- **Panel admin** di `/admin/dashboard`.

## Stack

React + Vite + TypeScript + Tailwind CSS + React Router + Supabase (Auth, Postgres, Storage).

## Setup Supabase

1. Buat project di Supabase, lalu salin URL & anon key ke `.env`:
   ```env
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=xxxx
   ```
2. Buka **SQL Editor** di Supabase Dashboard, jalankan berurutan:
   - `supabase/migrations/0001_init.sql` — tabel, RPC, RLS
   - `supabase/0002_grants.sql` — grant SELECT untuk `anon`/`authenticated` + bucket storage `payment-proofs`
   - `supabase/migrations/0003_messages.sql` — tabel pesan dukungan (`vote_messages`) + RPC `cast_vote` baru & `delete_message`
   - `supabase/migrations/0004_stock.sql` — kolom `stock` untuk `event_days` & `quota_products` + RPC stok (potong saat order, kembalikan saat tolak)
   - `supabase/migrations/0005_admin_grants_stock.sql` — grant tulis admin untuk panel + set stok awal 50 semua
   - `supabase/migrations/0006_cancel_order.sql` — RPC `cancel_order` (pembeli batalkan pesanan pending sebelum kirim pembayaran, stok kembali)
   - `supabase/seed.sql` — data awal event, hari, kandidat, paket kuota
4. (Disarankan untuk demo) Matikan konfirmasi email di **Authentication > Providers > Email > Confirm email = OFF** agar daftar langsung masuk.
5. Jalankan aplikasi. Akun admin dari `seed.sql` siap dipakai:
   - **Email:** `admin@votearena.id`
   - **Password:** `Admin123!`

   Login di `/login`, menu **Admin** akan muncul di navbar / buka `/admin/dashboard`.
   Untuk menjadikan akun lain admin: `update public.profiles set role = 'admin' where email = 'emailkamu@contoh.com';`

## Menjalankan

```bash
npm install
npm run dev
```

## Tabel Database

| Tabel | Isi |
|---|---|
| `profiles` | akun (id dari `auth.users`), `email`, `full_name`, `role` (`penonton`/`peserta`/`admin`) |
| `events` | event voting: `id`, `slug`, `title`, `location`, `image`, `description`, `is_active` |
| `event_days` | hari tiket per event: `id`, `event_id`, `label`, `date`, `price`, `stock` (null = tanpa batas) |
| `candidates` | kandidat: `id`, `event_id`, `category` (`tim`/`peserta`), `name`, `team`, `image`, `bio`, `votes` |
| `quota_products` | paket kuota: `id`, `name`, `price`, `quota_amount`, `stock` (null = tanpa batas), `is_active` |
| `orders` | pesanan tiket/kuota: `kind`, `event_id`, `quota_product_id`, `quantity`, `total_price`, `status`, `payment_method`, `proof_url`, `paid_at`, `reviewed_by`, `reviewed_at`, `reject_reason` |
| `order_days` | relasi pesanan tiket ke hari yang dibeli |
| `wallets` | saldo kuota global per user (`global`) |
| `wallet_event_balances` | saldo suara per user per event per kategori (`tim`/`peserta`) |
| `vote_logs` | riwayat vote (audit) |
| `vote_messages` | pesan dukungan saat vote: `candidate_id`, `user_id`, `display_name` (null jika anonim), `is_anonymous`, `message` (3–280 karakter), `created_at` |

RPC (security definer, atomik): `create_ticket_order`, `create_quota_order`, `submit_payment`, `cancel_order` (batalkan pesanan pending sebelum bayar, stok kembali), `approve_order`, `reject_order`, `cast_vote` (opsional pesan dukungan + anonim), `delete_message` (hapus pesan sendiri / admin), `admin_set_role`.

Pesan dukungan tampil di halaman detail kandidat `/kandidat/:id`; pengunjung bisa melihat nama atau "Anonim" beserta pesannya, dan pemilik pesan/admin bisa menghapusnya.

## Panel Admin (`/admin/...`)

- `/admin/dashboard` — statistik pengguna, event, kandidat, total suara, pesanan pending, pemasukan, pesanan terbaru.
- `/admin/pesanan` — filter status, lihat detail + bukti bayar, terima (saldo suara otomatis masuk) atau tolak dengan alasan.
- `/admin/event` — CRUD event + kelola hari tiket.
- `/admin/kandidat` — CRUD kandidat per event & kategori.
- `/admin/kuota` — CRUD paket kuota.
- `/admin/user` — daftar pengguna & ubah role.

## Catatan

- Saldo suara dipakai berurutan: saldo event dulu, lalu kuota global.
- Stok: `event_days.stock` (per hari tiket) & `quota_products.stock` diatur admin (kosong = tanpa batas). Stok dipotong saat order dibuat, dikembalikan otomatis saat order ditolak. Sisa stok tiket event ditampilkan di halaman publik; stok paket kuota tidak pernah ditampilkan ke publik. Hari/produk yang habis otomatis disembunyikan dari daftar publik (event yang semua harinya habis ikut tersembunyi).
- Bukti pembayaran diupload ke Supabase Storage bucket publik `payment-proofs`.
- Kandidat dikelompokkan per event, tiap event punya 2 kategori tetap: **Tim Terbaik** dan **Peserta Terbaik**.
- Navigasi mobile memakai bottom nav (Beranda, Event, Kuota, Pesanan, Akun); desktop memakai navbar atas.
- Halaman `/event/:slug` punya tab **Kandidat | Leaderboard** per event; halaman detail kandidat ada di `/kandidat/:id`.
