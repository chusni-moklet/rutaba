-- ================================================================
-- RUTABA SHOHIBUL QUR'AN — Buat Akun Admin & Superadmin
-- 
-- CARA PAKAI:
-- 1. Buka Supabase Dashboard → SQL Editor
-- 2. Paste seluruh isi file ini
-- 3. Klik RUN
-- ================================================================

-- Pastikan extension tersedia
CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
DECLARE
  v_superadmin_id UUID;
  v_admin_id UUID;
BEGIN

  -- ════════════════════════════════════════════════
  -- SUPERADMIN: chusniarin12@gmail.com / chusnimoklet88
  -- ════════════════════════════════════════════════
  SELECT id INTO v_superadmin_id
  FROM auth.users
  WHERE email = 'chusniarin12@gmail.com';

  IF v_superadmin_id IS NULL THEN
    -- Buat baru
    v_superadmin_id := gen_random_uuid();
    INSERT INTO auth.users (
      id, instance_id, aud, role,
      email, encrypted_password,
      email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at,
      confirmation_token, recovery_token,
      email_change_token_new, email_change
    ) VALUES (
      v_superadmin_id,
      '00000000-0000-0000-0000-000000000000',
      'authenticated', 'authenticated',
      'chusniarin12@gmail.com',
      crypt('chusnimoklet88', gen_salt('bf')),
      NOW(),
      '{"provider":"email","providers":["email"]}',
      '{"name":"Chusni Arin","role":"superadmin"}',
      NOW(), NOW(),
      '', '', '', ''
    );
    RAISE NOTICE 'Superadmin DIBUAT baru, id: %', v_superadmin_id;
  ELSE
    -- Update password & konfirmasi email
    UPDATE auth.users SET
      encrypted_password = crypt('chusnimoklet88', gen_salt('bf')),
      email_confirmed_at = NOW(),
      updated_at = NOW(),
      raw_user_meta_data = '{"name":"Chusni Arin","role":"superadmin"}'
    WHERE id = v_superadmin_id;
    RAISE NOTICE 'Superadmin SUDAH ADA, password diperbarui, id: %', v_superadmin_id;
  END IF;

  -- Upsert ke public.users
  INSERT INTO public.users (id, name, email, role)
  VALUES (v_superadmin_id, 'Chusni Arin', 'chusniarin12@gmail.com', 'superadmin')
  ON CONFLICT (id) DO UPDATE SET
    name  = 'Chusni Arin',
    email = 'chusniarin12@gmail.com',
    role  = 'superadmin';

  -- ════════════════════════════════════════════════
  -- ADMIN: admin@rutaba.com / rutabapass123
  -- ════════════════════════════════════════════════
  SELECT id INTO v_admin_id
  FROM auth.users
  WHERE email = 'admin@rutaba.com';

  IF v_admin_id IS NULL THEN
    v_admin_id := gen_random_uuid();
    INSERT INTO auth.users (
      id, instance_id, aud, role,
      email, encrypted_password,
      email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at,
      confirmation_token, recovery_token,
      email_change_token_new, email_change
    ) VALUES (
      v_admin_id,
      '00000000-0000-0000-0000-000000000000',
      'authenticated', 'authenticated',
      'admin@rutaba.com',
      crypt('rutabapass123', gen_salt('bf')),
      NOW(),
      '{"provider":"email","providers":["email"]}',
      '{"name":"Admin Rutaba","role":"admin"}',
      NOW(), NOW(),
      '', '', '', ''
    );
    RAISE NOTICE 'Admin DIBUAT baru, id: %', v_admin_id;
  ELSE
    UPDATE auth.users SET
      encrypted_password = crypt('rutabapass123', gen_salt('bf')),
      email_confirmed_at = NOW(),
      updated_at = NOW(),
      raw_user_meta_data = '{"name":"Admin Rutaba","role":"admin"}'
    WHERE id = v_admin_id;
    RAISE NOTICE 'Admin SUDAH ADA, password diperbarui, id: %', v_admin_id;
  END IF;

  -- Upsert ke public.users
  INSERT INTO public.users (id, name, email, role)
  VALUES (v_admin_id, 'Admin Rutaba', 'admin@rutaba.com', 'admin')
  ON CONFLICT (id) DO UPDATE SET
    name  = 'Admin Rutaba',
    email = 'admin@rutaba.com',
    role  = 'admin';

END $$;

-- ════════════════════════════════════════════════
-- VERIFIKASI — cek hasilnya di sini
-- ════════════════════════════════════════════════
SELECT
  au.email,
  au.email_confirmed_at IS NOT NULL AS "email_confirmed",
  pu.name,
  pu.role,
  au.id
FROM auth.users au
LEFT JOIN public.users pu ON pu.id = au.id
WHERE au.email IN ('chusniarin12@gmail.com', 'admin@rutaba.com')
ORDER BY pu.role DESC;
