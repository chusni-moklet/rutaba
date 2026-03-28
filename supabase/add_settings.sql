-- Tabel pengaturan sertifikat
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

-- Insert default
INSERT INTO public.settings (id) VALUES ('default') ON CONFLICT (id) DO NOTHING;
