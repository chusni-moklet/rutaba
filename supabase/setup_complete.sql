-- ================================================================
-- RUTABA SHOHIBUL QUR'AN — Setup Lengkap
-- Aman dijalankan BERULANG KALI (idempotent)
-- Jalankan di Supabase SQL Editor → Role: postgres
-- ================================================================

-- STEP 1: Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- STEP 2: Enum types
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('superadmin', 'admin', 'guru', 'siswa', 'orangtua');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE hafalan_status AS ENUM ('ziyadah', 'murajaah', 'tasmi');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Tambah 'tasmi' jika enum sudah ada tapi belum punya nilai ini
DO $$ BEGIN
  ALTER TYPE hafalan_status ADD VALUE IF NOT EXISTS 'tasmi';
EXCEPTION WHEN others THEN NULL;
END $$;

-- STEP 3: Tabel users (tanpa sekolah_id dulu, ditambah setelah sekolah dibuat)
CREATE TABLE IF NOT EXISTS public.users (
  id         UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name       TEXT NOT NULL DEFAULT '',
  email      TEXT NOT NULL DEFAULT '',
  role       user_role NOT NULL DEFAULT 'siswa',
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- STEP 4: Tabel sekolah
CREATE TABLE IF NOT EXISTS public.sekolah (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nama_sekolah TEXT NOT NULL,
  alamat       TEXT,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- Unique constraint nama sekolah
DO $$ BEGIN
  ALTER TABLE public.sekolah ADD CONSTRAINT sekolah_nama_unique UNIQUE (nama_sekolah);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Tambah kolom sekolah_id ke users SETELAH tabel sekolah ada
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS sekolah_id UUID;

-- FK sekolah_id → sekolah (tambah jika belum ada)
DO $$ BEGIN
  ALTER TABLE public.users
    ADD CONSTRAINT users_sekolah_fk
    FOREIGN KEY (sekolah_id) REFERENCES public.sekolah(id) ON DELETE SET NULL;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- STEP 5: Tabel kelas
CREATE TABLE IF NOT EXISTS public.kelas (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nama_kelas   TEXT NOT NULL,
  sekolah_id   UUID REFERENCES public.sekolah(id) ON DELETE CASCADE,
  guru_id      UUID REFERENCES public.users(id),
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- STEP 6: Tabel siswa
CREATE TABLE IF NOT EXISTS public.siswa (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID REFERENCES public.users(id) ON DELETE CASCADE,
  kelas_id      UUID REFERENCES public.kelas(id),
  nama          TEXT NOT NULL,
  nis           TEXT UNIQUE,
  orangtua_id   UUID REFERENCES public.users(id),
  tanggal_lahir DATE,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- STEP 7: Tabel hafalan
CREATE TABLE IF NOT EXISTS public.hafalan (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  siswa_id     UUID REFERENCES public.siswa(id) ON DELETE CASCADE,
  juz          INTEGER NOT NULL CHECK (juz BETWEEN 1 AND 30),
  surah        TEXT NOT NULL,
  surah_number INTEGER,
  ayat_start   INTEGER NOT NULL,
  ayat_end     INTEGER NOT NULL,
  status       hafalan_status NOT NULL DEFAULT 'ziyadah',
  tanggal      DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- STEP 8: Tabel penilaian
CREATE TABLE IF NOT EXISTS public.penilaian (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  hafalan_id UUID REFERENCES public.hafalan(id) ON DELETE CASCADE,
  tajwid     INTEGER NOT NULL CHECK (tajwid BETWEEN 1 AND 5),
  makhraj    INTEGER NOT NULL CHECK (makhraj BETWEEN 1 AND 5),
  kelancaran INTEGER NOT NULL CHECK (kelancaran BETWEEN 1 AND 5),
  adab       INTEGER NOT NULL CHECK (adab BETWEEN 1 AND 5),
  catatan    TEXT,
  guru_id    UUID REFERENCES public.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- STEP 9: Tabel target
CREATE TABLE IF NOT EXISTS public.target (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  siswa_id         UUID REFERENCES public.siswa(id) ON DELETE CASCADE,
  target_juz       INTEGER NOT NULL DEFAULT 30,
  target_per_minggu INTEGER NOT NULL DEFAULT 1,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

-- STEP 10: Tabel murajaah_log
CREATE TABLE IF NOT EXISTS public.murajaah_log (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  siswa_id   UUID REFERENCES public.siswa(id) ON DELETE CASCADE,
  hafalan_id UUID REFERENCES public.hafalan(id),
  tanggal    DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- STEP 11: Tabel badges
CREATE TABLE IF NOT EXISTS public.badges (
  id        UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  siswa_id  UUID REFERENCES public.siswa(id) ON DELETE CASCADE,
  nama      TEXT NOT NULL,
  deskripsi TEXT,
  icon      TEXT,
  earned_at TIMESTAMPTZ DEFAULT NOW()
);

-- STEP 12: Tabel poin
CREATE TABLE IF NOT EXISTS public.poin (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  siswa_id   UUID REFERENCES public.siswa(id) ON DELETE CASCADE,
  jumlah     INTEGER NOT NULL DEFAULT 0,
  keterangan TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- STEP 13: Tabel kelompok_tahfidz
CREATE TABLE IF NOT EXISTS public.kelompok_tahfidz (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nama_kelompok  TEXT NOT NULL,
  guru_id        UUID REFERENCES public.users(id),
  deskripsi      TEXT,
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.kelompok_siswa (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  kelompok_id UUID REFERENCES public.kelompok_tahfidz(id) ON DELETE CASCADE,
  siswa_id    UUID REFERENCES public.siswa(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(kelompok_id, siswa_id)
);

-- STEP 14: Tabel settings
CREATE TABLE IF NOT EXISTS public.settings (
  id                   TEXT PRIMARY KEY DEFAULT 'default',
  nama_sekolah         TEXT DEFAULT 'RUTABA SHOHIBUL QUR''AN',
  alamat_sekolah       TEXT DEFAULT '',
  nama_kepala_sekolah  TEXT DEFAULT '',
  nip_kepala_sekolah   TEXT DEFAULT '',
  kop_tambahan         TEXT DEFAULT '',
  updated_at           TIMESTAMPTZ DEFAULT NOW()
);

-- STEP 15: Tabel login_log
CREATE TABLE IF NOT EXISTS public.login_log (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id      UUID REFERENCES public.users(id) ON DELETE CASCADE,
  email        TEXT,
  role         TEXT,
  name         TEXT,
  logged_in_at TIMESTAMPTZ DEFAULT NOW()
);

-- STEP 16: Enable RLS
ALTER TABLE public.users          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sekolah        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kelas          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.siswa          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hafalan        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.penilaian      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.target         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.murajaah_log   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.badges         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.poin           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kelompok_tahfidz ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kelompok_siswa ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.login_log      ENABLE ROW LEVEL SECURITY;

-- STEP 17: Drop SEMUA policy lama (nama lama & baru)
DO $$ DECLARE r RECORD; BEGIN
  FOR r IN
    SELECT policyname, tablename
    FROM pg_policies
    WHERE schemaname = 'public'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', r.policyname, r.tablename);
  END LOOP;
END $$;

-- STEP 18: Buat ulang semua policy
-- users
CREATE POLICY "users_select" ON public.users FOR SELECT USING (true);
CREATE POLICY "users_insert" ON public.users FOR INSERT WITH CHECK (true);
CREATE POLICY "users_update" ON public.users FOR UPDATE USING (auth.uid() = id);

-- sekolah
CREATE POLICY "sekolah_select" ON public.sekolah FOR SELECT USING (true);
CREATE POLICY "sekolah_all"    ON public.sekolah FOR ALL   USING (auth.role() = 'authenticated');

-- kelas
CREATE POLICY "kelas_select" ON public.kelas FOR SELECT USING (true);
CREATE POLICY "kelas_all"    ON public.kelas FOR ALL   USING (auth.role() = 'authenticated');

-- siswa
CREATE POLICY "siswa_select" ON public.siswa FOR SELECT USING (true);
CREATE POLICY "siswa_all"    ON public.siswa FOR ALL   USING (auth.role() = 'authenticated');

-- hafalan
CREATE POLICY "hafalan_select" ON public.hafalan FOR SELECT USING (true);
CREATE POLICY "hafalan_all"    ON public.hafalan FOR ALL   USING (auth.role() = 'authenticated');

-- penilaian
CREATE POLICY "penilaian_select" ON public.penilaian FOR SELECT USING (true);
CREATE POLICY "penilaian_all"    ON public.penilaian FOR ALL   USING (auth.role() = 'authenticated');

-- target
CREATE POLICY "target_select" ON public.target FOR SELECT USING (true);
CREATE POLICY "target_all"    ON public.target FOR ALL   USING (auth.role() = 'authenticated');

-- murajaah_log
CREATE POLICY "murajaah_select" ON public.murajaah_log FOR SELECT USING (true);
CREATE POLICY "murajaah_all"    ON public.murajaah_log FOR ALL   USING (auth.role() = 'authenticated');

-- badges
CREATE POLICY "badges_select" ON public.badges FOR SELECT USING (true);
CREATE POLICY "badges_all"    ON public.badges FOR ALL   USING (auth.role() = 'authenticated');

-- poin
CREATE POLICY "poin_select" ON public.poin FOR SELECT USING (true);
CREATE POLICY "poin_all"    ON public.poin FOR ALL   USING (auth.role() = 'authenticated');

-- kelompok_tahfidz
CREATE POLICY "kelompok_select" ON public.kelompok_tahfidz FOR SELECT USING (true);
CREATE POLICY "kelompok_all"    ON public.kelompok_tahfidz FOR ALL   USING (auth.role() = 'authenticated');

-- kelompok_siswa
CREATE POLICY "kelompok_siswa_select" ON public.kelompok_siswa FOR SELECT USING (true);
CREATE POLICY "kelompok_siswa_all"    ON public.kelompok_siswa FOR ALL   USING (auth.role() = 'authenticated');

-- settings
CREATE POLICY "settings_select" ON public.settings FOR SELECT USING (true);
CREATE POLICY "settings_all"    ON public.settings FOR ALL   USING (auth.role() = 'authenticated');

-- login_log
CREATE POLICY "login_log_insert" ON public.login_log FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "login_log_select" ON public.login_log FOR SELECT USING (auth.role() = 'authenticated');

-- STEP 19: Trigger auto-insert ke public.users saat signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.users (id, name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.email, ''),
    COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'siswa'::user_role)
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- STEP 20: Function hapus user (cascade safe)
DROP FUNCTION IF EXISTS public.delete_user_by_id(UUID);

CREATE OR REPLACE FUNCTION public.delete_user_by_id(p_user_id UUID)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  UPDATE public.kelas          SET guru_id     = NULL WHERE guru_id     = p_user_id;
  UPDATE public.kelompok_tahfidz SET guru_id   = NULL WHERE guru_id     = p_user_id;
  UPDATE public.penilaian      SET guru_id     = NULL WHERE guru_id     = p_user_id;
  UPDATE public.siswa          SET orangtua_id = NULL WHERE orangtua_id = p_user_id;
  DELETE FROM auth.users WHERE id = p_user_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.delete_user_by_id TO authenticated;

-- STEP 21: Seed data awal
INSERT INTO public.sekolah (id, nama_sekolah, alamat)
VALUES ('a1b2c3d4-0000-0000-0000-000000000001', 'RUTABA SHOHIBUL QUR''AN', 'Rumah Tahfidz Balita')
ON CONFLICT (id) DO UPDATE SET
  nama_sekolah = 'RUTABA SHOHIBUL QUR''AN',
  alamat       = 'Rumah Tahfidz Balita';

INSERT INTO public.kelas (id, nama_kelas, sekolah_id)
VALUES
  ('b1b2c3d4-0000-0000-0000-000000000001', 'Halaqah A', 'a1b2c3d4-0000-0000-0000-000000000001'),
  ('b1b2c3d4-0000-0000-0000-000000000002', 'Halaqah B', 'a1b2c3d4-0000-0000-0000-000000000001'),
  ('b1b2c3d4-0000-0000-0000-000000000003', 'Halaqah C', 'a1b2c3d4-0000-0000-0000-000000000001')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.settings (id, nama_sekolah, alamat_sekolah)
VALUES ('default', 'RUTABA SHOHIBUL QUR''AN', 'Rumah Tahfidz Balita')
ON CONFLICT (id) DO UPDATE SET
  nama_sekolah   = 'RUTABA SHOHIBUL QUR''AN',
  alamat_sekolah = 'Rumah Tahfidz Balita';

-- ================================================================
-- SELESAI — Lanjutkan dengan create_admin_users.sql
-- ================================================================
SELECT 'Setup selesai! Jalankan create_admin_users.sql berikutnya.' AS status;
