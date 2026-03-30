-- ============================================
-- TahfidzTrack — Migration SQL
-- Jalankan SETELAH setup_complete.sql
-- ============================================

-- 1. Tabel kelompok tahfidz
CREATE TABLE IF NOT EXISTS public.kelompok_tahfidz (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nama_kelompok TEXT NOT NULL,
  guru_id UUID REFERENCES public.users(id),
  deskripsi TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.kelompok_siswa (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  kelompok_id UUID REFERENCES public.kelompok_tahfidz(id) ON DELETE CASCADE,
  siswa_id UUID REFERENCES public.siswa(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(kelompok_id, siswa_id)
);

ALTER TABLE public.kelompok_tahfidz ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kelompok_siswa ENABLE ROW LEVEL SECURITY;

CREATE POLICY "kelompok_select" ON public.kelompok_tahfidz FOR SELECT USING (true);
CREATE POLICY "kelompok_all" ON public.kelompok_tahfidz FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "kelompok_siswa_select" ON public.kelompok_siswa FOR SELECT USING (true);
CREATE POLICY "kelompok_siswa_all" ON public.kelompok_siswa FOR ALL USING (auth.role() = 'authenticated');

-- 2. Tabel pengaturan sertifikat
CREATE TABLE IF NOT EXISTS public.settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  nama_sekolah TEXT DEFAULT 'MTs MUHAMMADIYAH 1 MALANG',
  alamat_sekolah TEXT DEFAULT 'Jl. Bandung No. 7, Malang, Jawa Timur',
  nama_kepala_sekolah TEXT DEFAULT '',
  nip_kepala_sekolah TEXT DEFAULT '',
  kop_tambahan TEXT DEFAULT '',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "settings_read" ON public.settings FOR SELECT USING (true);
CREATE POLICY "settings_write" ON public.settings FOR ALL USING (auth.role() = 'authenticated');

INSERT INTO public.settings (id) VALUES ('default') ON CONFLICT (id) DO NOTHING;

-- 3. Tabel log login
CREATE TABLE IF NOT EXISTS public.login_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  email TEXT,
  role TEXT,
  name TEXT,
  logged_in_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.login_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "login_log_insert" ON public.login_log FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "login_log_select" ON public.login_log FOR SELECT USING (auth.role() = 'authenticated');

-- 4. Tambah nilai tasmi ke enum
ALTER TYPE hafalan_status ADD VALUE IF NOT EXISTS 'tasmi';

-- 5. Function hapus user
DROP FUNCTION IF EXISTS public.delete_user_by_id(UUID);

CREATE OR REPLACE FUNCTION public.delete_user_by_id(p_user_id UUID)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  UPDATE public.kelas SET guru_id = NULL WHERE guru_id = p_user_id;
  UPDATE public.kelompok_tahfidz SET guru_id = NULL WHERE guru_id = p_user_id;
  UPDATE public.penilaian SET guru_id = NULL WHERE guru_id = p_user_id;
  UPDATE public.siswa SET orangtua_id = NULL WHERE orangtua_id = p_user_id;
  DELETE FROM auth.users WHERE id = p_user_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.delete_user_by_id TO authenticated;

-- 6. Kolom sekolah_id di users (relasi admin-sekolah)
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS sekolah_id UUID REFERENCES public.sekolah(id) ON DELETE SET NULL;

-- 7. Unique constraint nama sekolah
ALTER TABLE public.sekolah ADD CONSTRAINT IF NOT EXISTS sekolah_nama_unique UNIQUE (nama_sekolah);
