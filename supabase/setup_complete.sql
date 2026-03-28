-- ============================================
-- JALANKAN FILE INI DI SUPABASE SQL EDITOR
-- Satu kali, dari atas ke bawah
-- ============================================

-- STEP 1: Buat extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- STEP 2: Buat enum (abaikan error jika sudah ada)
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('superadmin', 'admin', 'guru', 'siswa', 'orangtua');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE hafalan_status AS ENUM ('ziyadah', 'murajaah');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- STEP 3: Buat tabel users
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  role user_role NOT NULL DEFAULT 'siswa',
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- STEP 4: Buat tabel sekolah
CREATE TABLE IF NOT EXISTS public.sekolah (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nama_sekolah TEXT NOT NULL,
  alamat TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- STEP 5: Buat tabel kelas
CREATE TABLE IF NOT EXISTS public.kelas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nama_kelas TEXT NOT NULL,
  sekolah_id UUID REFERENCES public.sekolah(id) ON DELETE CASCADE,
  guru_id UUID REFERENCES public.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- STEP 6: Buat tabel siswa
CREATE TABLE IF NOT EXISTS public.siswa (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  kelas_id UUID REFERENCES public.kelas(id),
  nama TEXT NOT NULL,
  nis TEXT UNIQUE,
  orangtua_id UUID REFERENCES public.users(id),
  tanggal_lahir DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- STEP 7: Buat tabel hafalan
CREATE TABLE IF NOT EXISTS public.hafalan (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  siswa_id UUID REFERENCES public.siswa(id) ON DELETE CASCADE,
  juz INTEGER NOT NULL CHECK (juz BETWEEN 1 AND 30),
  surah TEXT NOT NULL,
  surah_number INTEGER,
  ayat_start INTEGER NOT NULL,
  ayat_end INTEGER NOT NULL,
  status hafalan_status NOT NULL DEFAULT 'ziyadah',
  tanggal DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- STEP 8: Buat tabel penilaian
CREATE TABLE IF NOT EXISTS public.penilaian (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  hafalan_id UUID REFERENCES public.hafalan(id) ON DELETE CASCADE,
  tajwid INTEGER NOT NULL CHECK (tajwid BETWEEN 1 AND 5),
  makhraj INTEGER NOT NULL CHECK (makhraj BETWEEN 1 AND 5),
  kelancaran INTEGER NOT NULL CHECK (kelancaran BETWEEN 1 AND 5),
  adab INTEGER NOT NULL CHECK (adab BETWEEN 1 AND 5),
  catatan TEXT,
  guru_id UUID REFERENCES public.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- STEP 9: Buat tabel target
CREATE TABLE IF NOT EXISTS public.target (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  siswa_id UUID REFERENCES public.siswa(id) ON DELETE CASCADE,
  target_juz INTEGER NOT NULL DEFAULT 30,
  target_per_minggu INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- STEP 10: Buat tabel murajaah_log
CREATE TABLE IF NOT EXISTS public.murajaah_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  siswa_id UUID REFERENCES public.siswa(id) ON DELETE CASCADE,
  hafalan_id UUID REFERENCES public.hafalan(id),
  tanggal DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- STEP 11: Buat tabel badges
CREATE TABLE IF NOT EXISTS public.badges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  siswa_id UUID REFERENCES public.siswa(id) ON DELETE CASCADE,
  nama TEXT NOT NULL,
  deskripsi TEXT,
  icon TEXT,
  earned_at TIMESTAMPTZ DEFAULT NOW()
);

-- STEP 12: Buat tabel poin
CREATE TABLE IF NOT EXISTS public.poin (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  siswa_id UUID REFERENCES public.siswa(id) ON DELETE CASCADE,
  jumlah INTEGER NOT NULL DEFAULT 0,
  keterangan TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- STEP 13: Enable RLS semua tabel
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sekolah ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kelas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.siswa ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hafalan ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.penilaian ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.target ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.murajaah_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.poin ENABLE ROW LEVEL SECURITY;

-- STEP 14: Drop semua policy lama
DROP POLICY IF EXISTS "users_read_own" ON public.users;
DROP POLICY IF EXISTS "users_update_own" ON public.users;
DROP POLICY IF EXISTS "users_insert_trigger" ON public.users;
DROP POLICY IF EXISTS "sekolah_read" ON public.sekolah;
DROP POLICY IF EXISTS "sekolah_write" ON public.sekolah;
DROP POLICY IF EXISTS "kelas_read" ON public.kelas;
DROP POLICY IF EXISTS "kelas_write" ON public.kelas;
DROP POLICY IF EXISTS "siswa_read" ON public.siswa;
DROP POLICY IF EXISTS "siswa_write" ON public.siswa;
DROP POLICY IF EXISTS "hafalan_read" ON public.hafalan;
DROP POLICY IF EXISTS "hafalan_write" ON public.hafalan;
DROP POLICY IF EXISTS "penilaian_read" ON public.penilaian;
DROP POLICY IF EXISTS "penilaian_write" ON public.penilaian;
DROP POLICY IF EXISTS "target_read" ON public.target;
DROP POLICY IF EXISTS "target_write" ON public.target;
DROP POLICY IF EXISTS "murajaah_read" ON public.murajaah_log;
DROP POLICY IF EXISTS "murajaah_write" ON public.murajaah_log;
DROP POLICY IF EXISTS "badges_read" ON public.badges;
DROP POLICY IF EXISTS "badges_write" ON public.badges;
DROP POLICY IF EXISTS "poin_read" ON public.poin;
DROP POLICY IF EXISTS "poin_write" ON public.poin;

-- STEP 15: Buat policies
-- Users
CREATE POLICY "users_select" ON public.users FOR SELECT USING (true);
CREATE POLICY "users_insert" ON public.users FOR INSERT WITH CHECK (true);
CREATE POLICY "users_update" ON public.users FOR UPDATE USING (auth.uid() = id);

-- Sekolah
CREATE POLICY "sekolah_select" ON public.sekolah FOR SELECT USING (true);
CREATE POLICY "sekolah_all" ON public.sekolah FOR ALL USING (auth.role() = 'authenticated');

-- Kelas
CREATE POLICY "kelas_select" ON public.kelas FOR SELECT USING (true);
CREATE POLICY "kelas_all" ON public.kelas FOR ALL USING (auth.role() = 'authenticated');

-- Siswa
CREATE POLICY "siswa_select" ON public.siswa FOR SELECT USING (true);
CREATE POLICY "siswa_all" ON public.siswa FOR ALL USING (auth.role() = 'authenticated');

-- Hafalan
CREATE POLICY "hafalan_select" ON public.hafalan FOR SELECT USING (true);
CREATE POLICY "hafalan_all" ON public.hafalan FOR ALL USING (auth.role() = 'authenticated');

-- Penilaian
CREATE POLICY "penilaian_select" ON public.penilaian FOR SELECT USING (true);
CREATE POLICY "penilaian_all" ON public.penilaian FOR ALL USING (auth.role() = 'authenticated');

-- Target
CREATE POLICY "target_select" ON public.target FOR SELECT USING (true);
CREATE POLICY "target_all" ON public.target FOR ALL USING (auth.role() = 'authenticated');

-- Murajaah log
CREATE POLICY "murajaah_select" ON public.murajaah_log FOR SELECT USING (true);
CREATE POLICY "murajaah_all" ON public.murajaah_log FOR ALL USING (auth.role() = 'authenticated');

-- Badges
CREATE POLICY "badges_select" ON public.badges FOR SELECT USING (true);
CREATE POLICY "badges_all" ON public.badges FOR ALL USING (auth.role() = 'authenticated');

-- Poin
CREATE POLICY "poin_select" ON public.poin FOR SELECT USING (true);
CREATE POLICY "poin_all" ON public.poin FOR ALL USING (auth.role() = 'authenticated');

-- STEP 16: Buat trigger function
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.users (id, name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.email, ''),
    COALESCE(
      (NEW.raw_user_meta_data->>'role')::user_role,
      'siswa'::user_role
    )
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- STEP 17: Seed data sekolah
INSERT INTO public.sekolah (id, nama_sekolah, alamat)
VALUES ('a1b2c3d4-0000-0000-0000-000000000001', 'MTS MUHAMMADIYAH 1 MALANG', 'Jl. Bandung No. 7, Malang, Jawa Timur')
ON CONFLICT (id) DO NOTHING;

-- STEP 18: Seed kelas
INSERT INTO public.kelas (id, nama_kelas, sekolah_id)
VALUES
  ('b1b2c3d4-0000-0000-0000-000000000001', 'Kelas 7A - Tahfidz', 'a1b2c3d4-0000-0000-0000-000000000001'),
  ('b1b2c3d4-0000-0000-0000-000000000002', 'Kelas 8A - Tahfidz', 'a1b2c3d4-0000-0000-0000-000000000001'),
  ('b1b2c3d4-0000-0000-0000-000000000003', 'Kelas 9A - Tahfidz', 'a1b2c3d4-0000-0000-0000-000000000001')
ON CONFLICT (id) DO NOTHING;

-- Selesai! Sekarang buat user di Authentication > Users dashboard Supabase
-- Lalu jalankan setup_users.sql untuk set role mereka
