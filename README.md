# VoteArena — E-Voting Event

Platform e-voting where voting rights are generated from purchases:

- **Tiket event** (per hari) → 1 hak suara khusus event tersebut.
- **Paket kuota** → hak suara global (bisa dipakai di event mana pun).
- **Peserta lomba** tidak bisa membeli tiket event-nya sendiri, tetapi boleh membeli paket kuota untuk voting.

## Stack

React + Vite + TypeScript + Tailwind CSS + React Router. Backend: Supabase (Postgres + Auth).

## Setup Supabase

1. Buat project gratis di [supabase.com](https://supabase.com).
2. Buka SQL Editor, jalankan `supabase/schema.sql`, lalu `supabase/seed.sql` (opsional).
3. Salin `.env.example` menjadi `.env`, isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` (Project Settings → API).
4. Jalankan `npm run dev`.
5. Jadikan akun admin: `update public.profiles set role = 'admin' where id = '<user-id>';`

## Menjalankan

```bash
npm install
npm run dev
```

## Struktur Kandidat

Kandidat dikelompokkan per **event** (pembatas), dan tiap event punya 2 kategori tetap: **Tim Terbaik** dan **Peserta Terbaik**.

## Status

- [x] Fase 0 — Fondasi (Vite, React, Tailwind, Router, token warna)
- [x] Fase 1 — Layout + Landing (Navbar, Footer, Hero, HowItWorks, FeaturedCandidates, CTA)
- [x] Restruktur kandidat — per event + 2 kategori (Tim/Peserta), halaman detail event
- [x] Fase 2 — Database + Auth (schema, RLS, RPC order/vote, register/login, dashboard)
- [ ] Fase 3 — Event + Tiket
- [ ] Fase 4 — Paket Kuota
- [ ] Fase 5 — Voting
- [ ] Fase 6 — Leaderboard + Dashboard
- [ ] Fase 7 — Admin Panel
- [ ] Fase 8 — Polish + Deploy
