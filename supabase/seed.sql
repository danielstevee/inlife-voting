-- Seed data contoh (opsional). Jalankan setelah schema.sql.

insert into public.events (id, title, slug, description, poster_url, location, start_date, end_date)
values
  ('11111111-1111-1111-1111-111111111111', 'Lomba Paskibra Nasional 2026', 'lomba-paskibra',
   'Ajang bergengsi baris-berbaris tingkat nasional. Pilih tim dan peserta terbaik favoritmu.',
   'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1200&q=80',
   'Surabaya, Jawa Timur', '2026-11-01', '2026-11-03'),
  ('22222222-2222-2222-2222-222222222222', 'Mobile Legends Campus Championship', 'mobile-legends',
   'Turnamen esports antar kampus. Dukung tim dan MVP terbaik sepanjang babak final.',
   'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80',
   'Bandung, Jawa Barat', '2026-11-08', '2026-11-09'),
  ('33333333-3333-3333-3333-333333333333', 'Futsal League antar Fakultas', 'futsal',
   'Liga futsal seru antar fakultas. Tentukan tim dan pemain terbaik musim ini.',
   'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80',
   'Malang, Jawa Timur', '2026-11-15', '2026-11-16')
on conflict (id) do nothing;

insert into public.event_days (event_id, day_number, date, price)
values
  ('11111111-1111-1111-1111-111111111111', 1, '2026-11-01', 25000),
  ('11111111-1111-1111-1111-111111111111', 2, '2026-11-02', 25000),
  ('11111111-1111-1111-1111-111111111111', 3, '2026-11-03', 35000),
  ('22222222-2222-2222-2222-222222222222', 1, '2026-11-08', 20000),
  ('22222222-2222-2222-2222-222222222222', 2, '2026-11-09', 30000),
  ('33333333-3333-3333-3333-333333333333', 1, '2026-11-15', 20000),
  ('33333333-3333-3333-3333-333333333333', 2, '2026-11-16', 30000)
on conflict (event_id, day_number) do nothing;

insert into public.candidates (event_id, category, name, photo_url, bio, vote_count)
values
  ('11111111-1111-1111-1111-111111111111', 'tim', 'Tim Garuda', 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=600&q=80', 'Paskibra SMAN 1', 1240),
  ('11111111-1111-1111-1111-111111111111', 'tim', 'Tim Rajawali', 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=600&q=80', 'Paskibra SMAN 5', 980),
  ('11111111-1111-1111-1111-111111111111', 'tim', 'Tim Elang', 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=600&q=80', 'Paskibra SMA 2', 870),
  ('11111111-1111-1111-1111-111111111111', 'peserta', 'Nadia Putri', 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=80', 'Tim Garuda', 1432),
  ('11111111-1111-1111-1111-111111111111', 'peserta', 'Raka Pratama', 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=80', 'Tim Rajawali', 1105),
  ('11111111-1111-1111-1111-111111111111', 'peserta', 'Sinta Dewi', 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=600&q=80', 'Tim Elang', 940),
  ('22222222-2222-2222-2222-222222222222', 'tim', 'EVOS Legacy', 'https://images.unsplash.com/photo-1560253023-3ec5d502959f?auto=format&fit=crop&w=600&q=80', 'EVOS Esports', 2100),
  ('22222222-2222-2222-2222-222222222222', 'tim', 'RRQ Hoshi', 'https://images.unsplash.com/photo-1542751110-97427bbecf20?auto=format&fit=crop&w=600&q=80', 'RRQ', 1980),
  ('22222222-2222-2222-2222-222222222222', 'tim', 'Onic Esports', 'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?auto=format&fit=crop&w=600&q=80', 'ONIC', 1750),
  ('22222222-2222-2222-2222-222222222222', 'peserta', 'Reza Arap', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80', 'EVOS Legacy', 1320),
  ('22222222-2222-2222-2222-222222222222', 'peserta', 'Dimas Wijaya', 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=600&q=80', 'RRQ Hoshi', 1180),
  ('33333333-3333-3333-3333-333333333333', 'tim', 'Garuda FC', 'https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=600&q=80', 'Fakultas Teknik', 760),
  ('33333333-3333-3333-3333-333333333333', 'tim', 'Bintang FC', 'https://images.unsplash.com/photo-1526232761682-d26e03ac148e?auto=format&fit=crop&w=600&q=80', 'Fakultas Ekonomi', 690),
  ('33333333-3333-3333-3333-333333333333', 'peserta', 'Fajar Nugroho', 'https://images.unsplash.com/photo-1504593811423-6dd665756598?auto=format&fit=crop&w=600&q=80', 'Garuda FC', 540),
  ('33333333-3333-3333-3333-333333333333', 'peserta', 'Bayu Saputra', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80', 'Bintang FC', 505);

insert into public.quota_products (name, price, quota_amount)
values
  ('Paket Kuota 5', 25000, 5),
  ('Paket Kuota 10', 45000, 10),
  ('Paket Kuota 25', 100000, 25)
on conflict do nothing;
