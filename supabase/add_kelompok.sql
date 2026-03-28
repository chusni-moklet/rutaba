-- ============================================
-- Tambah tabel kelompok tahfidz
-- ============================================

-- Tabel kelompok
CREATE TABLE IF NOT EXISTS public.kelompok_tahfidz (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nama_kelompok TEXT NOT NULL,
  guru_id UUID REFERENCES public.users(id),
  deskripsi TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabel relasi siswa <-> kelompok (many-to-many)
CREATE TABLE IF NOT EXISTS public.kelompok_siswa (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  kelompok_id UUID REFERENCES public.kelompok_tahfidz(id) ON DELETE CASCADE,
  siswa_id UUID REFERENCES public.siswa(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(kelompok_id, siswa_id)
);

-- RLS
ALTER TABLE public.kelompok_tahfidz ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kelompok_siswa ENABLE ROW LEVEL SECURITY;

CREATE POLICY "kelompok_select" ON public.kelompok_tahfidz FOR SELECT USING (true);
CREATE POLICY "kelompok_all" ON public.kelompok_tahfidz FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "kelompok_siswa_select" ON public.kelompok_siswa FOR SELECT USING (true);
CREATE POLICY "kelompok_siswa_all" ON public.kelompok_siswa FOR ALL USING (auth.role() = 'authenticated');

-- Verifikasi
SELECT 'kelompok_tahfidz created' as info;
