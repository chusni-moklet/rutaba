-- ================================================================
-- RUTABA SHOHIBUL QUR'AN — Buat Akun Admin, Superadmin & Orangtua
-- Jalankan di Supabase SQL Editor → Role: postgres
-- ================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
DECLARE
  v_superadmin_id UUID;
  v_admin_id      UUID;
  v_orangtua_id   UUID;
BEGIN

  -- ════════════════════════════════════════════════
  -- SUPERADMIN: chusniarin12@gmail.com / chusnimoklet88
  -- ════════════════════════════════════════════════
  SELECT id INTO v_superadmin_id FROM auth.users WHERE email = 'chusniarin12@gmail.com';

  IF v_superadmin_id IS NULL THEN
    v_superadmin_id := gen_random_uuid();
    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token, recovery_token,
      email_change_token_new, email_change
    ) VALUES (
      v_superadmin_id, '00000000-0000-0000-0000-000000000000',
      'authenticated', 'authenticated',
      'chusniarin12@gmail.com', crypt('chusnimoklet88', gen_salt('bf')),
      NOW(), '{"provider":"email","providers":["email"]}',
      '{"name":"Chusni Arin","role":"superadmin"}',
      NOW(), NOW(), '', '', '', ''
    );
    RAISE NOTICE 'Superadmin DIBUAT, id: %', v_superadmin_id;
  ELSE
    UPDATE auth.users SET
      encrypted_password = crypt('chusnimoklet88', gen_salt('bf')),
      email_confirmed_at = NOW(), updated_at = NOW()
    WHERE id = v_superadmin_id;
    RAISE NOTICE 'Superadmin diperbarui, id: %', v_superadmin_id;
  END IF;

  INSERT INTO public.users (id, name, email, role)
  VALUES (v_superadmin_id, 'Chusni Arin', 'chusniarin12@gmail.com', 'superadmin')
  ON CONFLICT (id) DO UPDATE SET role = 'superadmin', name = 'Chusni Arin';

  -- ════════════════════════════════════════════════
  -- ADMIN: admin@rutaba.com / rutabapass123
  -- ════════════════════════════════════════════════
  SELECT id INTO v_admin_id FROM auth.users WHERE email = 'admin@rutaba.com';

  IF v_admin_id IS NULL THEN
    v_admin_id := gen_random_uuid();
    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token, recovery_token,
      email_change_token_new, email_change
    ) VALUES (
      v_admin_id, '00000000-0000-0000-0000-000000000000',
      'authenticated', 'authenticated',
      'admin@rutaba.com', crypt('rutabapass123', gen_salt('bf')),
      NOW(), '{"provider":"email","providers":["email"]}',
      '{"name":"Admin Rutaba","role":"admin"}',
      NOW(), NOW(), '', '', '', ''
    );
    RAISE NOTICE 'Admin DIBUAT, id: %', v_admin_id;
  ELSE
    UPDATE auth.users SET
      encrypted_password = crypt('rutabapass123', gen_salt('bf')),
      email_confirmed_at = NOW(), updated_at = NOW()
    WHERE id = v_admin_id;
    RAISE NOTICE 'Admin diperbarui, id: %', v_admin_id;
  END IF;

  INSERT INTO public.users (id, name, email, role)
  VALUES (v_admin_id, 'Admin Rutaba', 'admin@rutaba.com', 'admin')
  ON CONFLICT (id) DO UPDATE SET role = 'admin', name = 'Admin Rutaba';

  -- ════════════════════════════════════════════════
  -- ORANGTUA DEMO: orangtua@rutaba.com / rutaba123
  -- ════════════════════════════════════════════════
  SELECT id INTO v_orangtua_id FROM auth.users WHERE email = 'orangtua@rutaba.com';

  IF v_orangtua_id IS NULL THEN
    v_orangtua_id := gen_random_uuid();
    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token, recovery_token,
      email_change_token_new, email_change
    ) VALUES (
      v_orangtua_id, '00000000-0000-0000-0000-000000000000',
      'authenticated', 'authenticated',
      'orangtua@rutaba.com', crypt('rutaba123', gen_salt('bf')),
      NOW(), '{"provider":"email","providers":["email"]}',
      '{"name":"Orang Tua Demo","role":"orangtua"}',
      NOW(), NOW(), '', '', '', ''
    );
    RAISE NOTICE 'Orangtua DIBUAT, id: %', v_orangtua_id;
  ELSE
    UPDATE auth.users SET
      encrypted_password = crypt('rutaba123', gen_salt('bf')),
      email_confirmed_at = NOW(), updated_at = NOW()
    WHERE id = v_orangtua_id;
    RAISE NOTICE 'Orangtua diperbarui, id: %', v_orangtua_id;
  END IF;

  INSERT INTO public.users (id, name, email, role)
  VALUES (v_orangtua_id, 'Orang Tua Demo', 'orangtua@rutaba.com', 'orangtua')
  ON CONFLICT (id) DO UPDATE SET role = 'orangtua', name = 'Orang Tua Demo';

END $$;

-- ════════════════════════════════════════════════
-- VERIFIKASI
-- ════════════════════════════════════════════════
SELECT
  au.email,
  au.email_confirmed_at IS NOT NULL AS email_confirmed,
  pu.name,
  pu.role
FROM auth.users au
LEFT JOIN public.users pu ON pu.id = au.id
WHERE au.email IN ('chusniarin12@gmail.com', 'admin@rutaba.com', 'orangtua@rutaba.com')
ORDER BY pu.role;
