-- ================================================================
-- RUTABA — Reset Password & Fix Akun
-- Jalankan di Supabase SQL Editor → Role: postgres
-- ================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
DECLARE
  v_id UUID;
BEGIN

  -- ── SUPERADMIN: chusniarin12@gmail.com ──────────────────────
  -- Password baru: chusni123 (sesuai yang diketik di screenshot)
  SELECT id INTO v_id FROM auth.users WHERE email = 'chusniarin12@gmail.com';

  IF v_id IS NULL THEN
    -- Buat baru jika belum ada
    v_id := gen_random_uuid();
    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token, recovery_token,
      email_change_token_new, email_change
    ) VALUES (
      v_id, '00000000-0000-0000-0000-000000000000',
      'authenticated', 'authenticated',
      'chusniarin12@gmail.com', crypt('chusni123', gen_salt('bf')),
      NOW(), '{"provider":"email","providers":["email"]}',
      '{"name":"Chusni Arin","role":"superadmin"}',
      NOW(), NOW(), '', '', '', ''
    );
    RAISE NOTICE 'Superadmin DIBUAT BARU';
  ELSE
    UPDATE auth.users SET
      encrypted_password = crypt('chusni123', gen_salt('bf')),
      email_confirmed_at = NOW(),
      updated_at = NOW()
    WHERE id = v_id;
    RAISE NOTICE 'Superadmin password direset ke: chusni123';
  END IF;

  INSERT INTO public.users (id, name, email, role)
  VALUES (v_id, 'Chusni Arin', 'chusniarin12@gmail.com', 'superadmin')
  ON CONFLICT (id) DO UPDATE SET role = 'superadmin', name = 'Chusni Arin', email = 'chusniarin12@gmail.com';

  -- ── ADMIN: admin@rutaba.com ──────────────────────────────────
  SELECT id INTO v_id FROM auth.users WHERE email = 'admin@rutaba.com';

  IF v_id IS NULL THEN
    v_id := gen_random_uuid();
    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token, recovery_token,
      email_change_token_new, email_change
    ) VALUES (
      v_id, '00000000-0000-0000-0000-000000000000',
      'authenticated', 'authenticated',
      'admin@rutaba.com', crypt('rutabapass123', gen_salt('bf')),
      NOW(), '{"provider":"email","providers":["email"]}',
      '{"name":"Admin Rutaba","role":"admin"}',
      NOW(), NOW(), '', '', '', ''
    );
    RAISE NOTICE 'Admin DIBUAT BARU';
  ELSE
    UPDATE auth.users SET
      encrypted_password = crypt('rutabapass123', gen_salt('bf')),
      email_confirmed_at = NOW(),
      updated_at = NOW()
    WHERE id = v_id;
    RAISE NOTICE 'Admin password dikonfirmasi: rutabapass123';
  END IF;

  INSERT INTO public.users (id, name, email, role)
  VALUES (v_id, 'Admin Rutaba', 'admin@rutaba.com', 'admin')
  ON CONFLICT (id) DO UPDATE SET role = 'admin', name = 'Admin Rutaba', email = 'admin@rutaba.com';

  -- ── ORANGTUA DEMO: orangtua@rutaba.com ──────────────────────
  SELECT id INTO v_id FROM auth.users WHERE email = 'orangtua@rutaba.com';

  IF v_id IS NULL THEN
    v_id := gen_random_uuid();
    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token, recovery_token,
      email_change_token_new, email_change
    ) VALUES (
      v_id, '00000000-0000-0000-0000-000000000000',
      'authenticated', 'authenticated',
      'orangtua@rutaba.com', crypt('rutaba123', gen_salt('bf')),
      NOW(), '{"provider":"email","providers":["email"]}',
      '{"name":"Orang Tua Demo","role":"orangtua"}',
      NOW(), NOW(), '', '', '', ''
    );
    RAISE NOTICE 'Orangtua DIBUAT BARU';
  ELSE
    UPDATE auth.users SET
      encrypted_password = crypt('rutaba123', gen_salt('bf')),
      email_confirmed_at = NOW(),
      updated_at = NOW()
    WHERE id = v_id;
    RAISE NOTICE 'Orangtua password dikonfirmasi: rutaba123';
  END IF;

  INSERT INTO public.users (id, name, email, role)
  VALUES (v_id, 'Orang Tua Demo', 'orangtua@rutaba.com', 'orangtua')
  ON CONFLICT (id) DO UPDATE SET role = 'orangtua', name = 'Orang Tua Demo', email = 'orangtua@rutaba.com';

END $$;

-- ── FIX: Pastikan semua user di auth.users punya email_confirmed ──
-- (akun yang dibuat manual via dashboard kadang belum confirmed)
UPDATE auth.users
SET email_confirmed_at = NOW()
WHERE email_confirmed_at IS NULL
  AND email IN (
    'chusniarin12@gmail.com',
    'admin@rutaba.com',
    'orangtua@rutaba.com'
  );

-- ── FIX: Pastikan semua ada di public.users dengan role benar ──
-- Cek akun ustadz yang sudah terdaftar tapi belum ada di public.users
INSERT INTO public.users (id, name, email, role)
SELECT
  au.id,
  COALESCE(au.raw_user_meta_data->>'name', split_part(au.email, '@', 1)),
  au.email,
  COALESCE((au.raw_user_meta_data->>'role')::user_role, 'guru'::user_role)
FROM auth.users au
WHERE NOT EXISTS (SELECT 1 FROM public.users pu WHERE pu.id = au.id)
  AND au.email NOT IN ('chusniarin12@gmail.com', 'admin@rutaba.com', 'orangtua@rutaba.com');

-- ── VERIFIKASI ────────────────────────────────────────────────
SELECT
  au.email,
  au.email_confirmed_at IS NOT NULL AS "✓ confirmed",
  pu.name,
  pu.role
FROM auth.users au
LEFT JOIN public.users pu ON pu.id = au.id
ORDER BY pu.role, au.email;
