# TahfidzTrack — Supabase Setup Guide

## Urutan Eksekusi SQL

### 1. `setup_complete.sql`
Schema utama: semua tabel, RLS, trigger auth.
**Jalankan pertama kali.**

### 2. `migrations.sql`
Semua fitur tambahan: kelompok, settings, login_log, tasmi, delete_user_function.
**Jalankan setelah setup_complete.sql.**

---

## Setup Akun

1. **Authentication → Sign In / Providers → Email** → matikan "Confirm email"
2. **Authentication → Users → Add user** (centang Auto Confirm):
   - `admin@tahfidztrack.com` / `password123`
   - `guru@tahfidztrack.com` / `password123`
   - `siswa@tahfidztrack.com` / `password123`
   - `orangtua@tahfidztrack.com` / `password123`

3. Set role di SQL Editor:
```sql
UPDATE public.users SET role = 'admin', name = 'Admin MTs' WHERE email = 'admin@tahfidztrack.com';
UPDATE public.users SET role = 'guru', name = 'Ustadz Ahmad' WHERE email = 'guru@tahfidztrack.com';
UPDATE public.users SET role = 'siswa', name = 'Muhammad Rizki' WHERE email = 'siswa@tahfidztrack.com';
UPDATE public.users SET role = 'orangtua', name = 'Orang Tua' WHERE email = 'orangtua@tahfidztrack.com';
```

## Environment Variables (Vercel / .env.local)

```
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```
