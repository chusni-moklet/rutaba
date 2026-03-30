# TahfidzTrack — Supabase Setup Guide

## Urutan Eksekusi SQL

### 1. `setup_complete.sql`
Schema utama: semua tabel, RLS, trigger auth.
**Jalankan pertama kali.**

### 2. `migrations.sql`
Semua fitur tambahan:
- Kelompok tahfidz
- Pengaturan sertifikat
- Login log
- Jenis setoran Tasmi'
- Function hapus user
- Relasi admin-sekolah

**Jalankan setelah setup_complete.sql.**

---

## Setup Akun

1. **Authentication → Sign In / Providers → Email** → matikan "Confirm email"
2. **Authentication → Users → Add user** (centang Auto Confirm):

| Email | Password | Role |
|-------|----------|------|
| `chusniarin12@gmail.com` | `chusnimoklet88` | superadmin |
| `admin@tahfidztrack.com` | `password123` | admin |
| `guru@tahfidztrack.com` | `password123` | guru |
| `siswa@tahfidztrack.com` | `password123` | siswa |
| `orangtua@tahfidztrack.com` | `password123` | orangtua |

3. Set role di SQL Editor:
```sql
UPDATE public.users SET role = 'superadmin', name = 'Chusni Arin' WHERE email = 'chusniarin12@gmail.com';
UPDATE public.users SET role = 'admin', name = 'Admin MTs' WHERE email = 'admin@tahfidztrack.com';
UPDATE public.users SET role = 'guru', name = 'Ustadz Ahmad' WHERE email = 'guru@tahfidztrack.com';
UPDATE public.users SET role = 'siswa', name = 'Muhammad Rizki' WHERE email = 'siswa@tahfidztrack.com';
UPDATE public.users SET role = 'orangtua', name = 'Orang Tua' WHERE email = 'orangtua@tahfidztrack.com';
```

## Environment Variables

```
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```
