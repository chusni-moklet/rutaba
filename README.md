# TahfidzTrack — MTs Muhammadiyah 1 Malang

Platform monitoring hafalan Al-Quran untuk MTs Muhammadiyah 1 Malang (MATSAMUTU).
   
## Stack   
  
- **Next.js 14** (App Router + Server Actions)
- **Supabase** (Auth + PostgreSQL + Realtime)
- **Tailwind CSS**
- **Recharts** (visualisasi)
- **React Hook Form + Zod** (validasi form)
 
## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Setup Supabase

1. Buat project baru di [supabase.com](https://supabase.com)
2. Jalankan `supabase/schema.sql` di SQL Editor Supabase
3. (Opsional) Jalankan `supabase/seed.sql` untuk data awal

### 3. Environment variables

```bash
cp .env.local.example .env.local
```

Isi dengan kredensial Supabase Anda:
```
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

### 4. Buat akun demo

Di Supabase Dashboard > Authentication > Users, buat user:
- `admin@tahfidztrack.com` / `password123` → set role `admin`
- `guru@tahfidztrack.com` / `password123` → set role `guru`
- `siswa@tahfidztrack.com` / `password123` → set role `siswa`
- `orangtua@tahfidztrack.com` / `password123` → set role `orangtua`

### 5. Jalankan

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000)

## Role & Akses

| Role | Akses |
|------|-------|
| superadmin / admin | `/admin` — kelola semua data |
| guru | `/guru` — input setoran, lihat siswa |
| siswa | `/siswa` — lihat progress & badge |
| orangtua | `/orangtua` — pantau progress anak |

## Fitur

- ✅ RBAC (Role-Based Access Control)
- ✅ Input setoran hafalan (ziyadah & murajaah)
- ✅ Penilaian (tajwid, makhraj, kelancaran, adab)
- ✅ Progress tracking per juz
- ✅ Gamifikasi (badge & poin)
- ✅ Grafik setoran mingguan
- ✅ Dashboard per role
- ✅ Realtime update (Supabase)
- ✅ CRUD siswa, guru, kelas, sekolah
- ✅ Laporan orang tua
