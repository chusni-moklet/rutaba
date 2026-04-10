-- ================================================================
-- RUTABA SHOHIBUL QUR'AN — Migrations
-- Semua sudah digabung ke setup_complete.sql
-- File ini tidak perlu dijalankan lagi jika sudah pakai
-- setup_complete.sql versi terbaru.
-- ================================================================

-- Jika perlu jalankan ulang hanya bagian ini saja:

-- Tambah kolom sekolah_id ke users (jika belum ada)
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS sekolah_id UUID REFERENCES public.sekolah(id) ON DELETE SET NULL;

-- Tambah tasmi ke enum (jika belum ada)
ALTER TYPE hafalan_status ADD VALUE IF NOT EXISTS 'tasmi';

-- Unique constraint sekolah
DO $$ BEGIN
  ALTER TABLE public.sekolah ADD CONSTRAINT sekolah_nama_unique UNIQUE (nama_sekolah);
EXCEPTION WHEN duplicate_table THEN NULL;
END $$;
