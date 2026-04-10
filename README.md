# Rutaba Shohibul Qur'an
## Platform Monitoring Hafalan Al-Quran — Rumah Tahfidz Balita

Aplikasi web untuk monitoring hafalan santri di Rumah Tahfidz Balita Rutaba Shohibul Qur'an.

## Setup

### 1. Buat Supabase Project Baru
- Buka [supabase.com](https://supabase.com) dan buat project baru
- Jalankan SQL dari `supabase/setup_complete.sql` di SQL Editor
- Salin URL dan API keys ke `.env.local`

### 2. Environment Variables
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### 3. Install & Run
```bash
npm install
npm run dev
```

## Role Pengguna
- **Super Admin** — Kelola semua lembaga
- **Admin** — Kelola santri, ustadz, kelas, kelompok
- **Ustadz/Ustadzah** — Input setoran hafalan
- **Santri** — Lihat progress hafalan
- **Orang Tua** — Pantau perkembangan anak

## Tech Stack
- Next.js 14 (App Router)
- Supabase (Auth + Database)
- Tailwind CSS
- TypeScript
