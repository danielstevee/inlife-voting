-- ============================================================
-- VoteArena — seed data awal (dari src/data/seed.json)
-- Jalankan setelah 0001_init.sql
-- ============================================================

insert into public.events (id, slug, title, location, image, description) values
  ('e1', 'lomba-paskibra', 'Lomba Paskibra Nasional 2026', 'Surabaya, Jawa Timur', 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1200&q=80', 'Ajang bergengsi baris-berbaris tingkat nasional. Pilih tim dan peserta terbaik favoritmu.'),
  ('e2', 'mobile-legends', 'Mobile Legends Campus Championship', 'Bandung, Jawa Barat', 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80', 'Turnamen esports antar kampus. Dukung tim dan MVP terbaik sepanjang babak final.'),
  ('e3', 'futsal', 'Futsal League antar Fakultas', 'Malang, Jawa Timur', 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80', 'Liga futsal seru antar fakultas. Tentukan tim dan pemain terbaik musim ini.')
on conflict (id) do nothing;

insert into public.event_days (id, event_id, label, date, price, stock) values
  ('e1d1', 'e1', 'Hari 1 - Penyisihan', '1 Nov 2026', 25000, 50),
  ('e1d2', 'e1', 'Hari 2 - Semifinal', '2 Nov 2026', 25000, 50),
  ('e1d3', 'e1', 'Hari 3 - Final', '3 Nov 2026', 35000, 50),
  ('e2d1', 'e2', 'Hari 1 - Grup Stage', '8 Nov 2026', 20000, 50),
  ('e2d2', 'e2', 'Hari 2 - Grand Final', '9 Nov 2026', 30000, 50),
  ('e3d1', 'e3', 'Hari 1 - Fase Grup', '15 Nov 2026', 20000, 50),
  ('e3d2', 'e3', 'Hari 2 - Semifinal & Final', '16 Nov 2026', 30000, 50)
on conflict (id) do nothing;

insert into public.candidates (id, event_id, category, name, team, image, votes) values
  ('e1t1', 'e1', 'tim', 'Tim Garuda', 'Paskibra SMAN 1', 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=600&q=80', 1240),
  ('e1t2', 'e1', 'tim', 'Tim Rajawali', 'Paskibra SMAN 5', 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=600&q=80', 980),
  ('e1t3', 'e1', 'tim', 'Tim Elang', 'Paskibra SMA 2', 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=600&q=80', 870),
  ('e1p1', 'e1', 'peserta', 'Nadia Putri', 'Tim Garuda', 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=80', 1432),
  ('e1p2', 'e1', 'peserta', 'Raka Pratama', 'Tim Rajawali', 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=80', 1105),
  ('e1p3', 'e1', 'peserta', 'Sinta Dewi', 'Tim Elang', 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=600&q=80', 940),
  ('e2t1', 'e2', 'tim', 'EVOS Legacy', 'EVOS Esports', 'https://images.unsplash.com/photo-1560253023-3ec5d502959f?auto=format&fit=crop&w=600&q=80', 2100),
  ('e2t2', 'e2', 'tim', 'RRQ Hoshi', 'RRQ', 'https://images.unsplash.com/photo-1542751110-97427bbecf20?auto=format&fit=crop&w=600&q=80', 1980),
  ('e2t3', 'e2', 'tim', 'Onic Esports', 'ONIC', 'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?auto=format&fit=crop&w=600&q=80', 1750),
  ('e2p1', 'e2', 'peserta', 'Reza Arap', 'EVOS Legacy', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80', 1320),
  ('e2p2', 'e2', 'peserta', 'Dimas Wijaya', 'RRQ Hoshi', 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=600&q=80', 1180),
  ('e3t1', 'e3', 'tim', 'Garuda FC', 'Fakultas Teknik', 'https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=600&q=80', 760),
  ('e3t2', 'e3', 'tim', 'Bintang FC', 'Fakultas Ekonomi', 'https://images.unsplash.com/photo-1526232761682-d26e03ac148e?auto=format&fit=crop&w=600&q=80', 690),
  ('e3p1', 'e3', 'peserta', 'Fajar Nugroho', 'Garuda FC', 'https://images.unsplash.com/photo-1504593811423-6dd665756598?auto=format&fit=crop&w=600&q=80', 540),
  ('e3p2', 'e3', 'peserta', 'Bayu Saputra', 'Bintang FC', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80', 505)
on conflict (id) do nothing;

insert into public.quota_products (id, name, price, quota_amount, stock) values
  ('q5', 'Paket Kuota 5', 25000, 5, 50),
  ('q10', 'Paket Kuota 10', 45000, 10, 50),
  ('q25', 'Paket Kuota 25', 100000, 25, 50)
on conflict (id) do nothing;

-- ============================================================
-- AKUN ADMIN DEFAULT
-- Email    : admin@votearena.id
-- Password : Admin123!
-- (Ganti password setelah login / lewat Dashboard Supabase)
-- ============================================================
create extension if not exists pgcrypto with schema extensions;

do $$
declare
  v_user_id uuid;
  v_email text := 'admin@votearena.id';
  v_password text := 'Admin123!';
begin
  select id into v_user_id from auth.users where email = v_email;

  if v_user_id is null then
    v_user_id := gen_random_uuid();

    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, recovery_token, email_change_token_new, email_change
    ) values (
      '00000000-0000-0000-0000-000000000000',
      v_user_id,
      'authenticated',
      'authenticated',
      v_email,
      extensions.crypt(v_password, extensions.gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"full_name":"Admin VoteArena","role":"penonton"}'::jsonb,
      now(),
      now(),
      '',
      '',
      '',
      ''
    );
  end if;

  insert into auth.identities (id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
  values (
    gen_random_uuid(),
    v_user_id,
    v_user_id::text,
    'email',
    jsonb_build_object('sub', v_user_id::text, 'email', v_email, 'email_verified', true),
    now(),
    now(),
    now()
  )
  on conflict do nothing;

  insert into public.profiles (id, email, full_name, role)
  values (v_user_id, v_email, 'Admin VoteArena', 'admin')
  on conflict (id) do update set role = 'admin';

  insert into public.wallets (user_id)
  values (v_user_id)
  on conflict (user_id) do nothing;
end $$;
