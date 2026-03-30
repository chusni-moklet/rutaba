-- Tambah kolom sekolah_id ke users untuk relasi admin-sekolah
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS sekolah_id UUID REFERENCES public.sekolah(id) ON DELETE SET NULL;

-- Tambah unique constraint nama sekolah
ALTER TABLE public.sekolah ADD CONSTRAINT sekolah_nama_unique UNIQUE (nama_sekolah);
