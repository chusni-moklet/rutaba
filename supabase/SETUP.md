# TahfidzTrack — Supabase Setup Guide

Jalankan file SQL berikut secara berurutan di **Supabase SQL Editor**:

## Urutan Eksekusi

### 1. `setup_complete.sql`
Schema utama: semua tabel, RLS policies, trigger auth.
**Jalankan pertama kali saat setup project.**

### 2. `add_kelompok.sql`
Tabel kelompok tahfidz (many-to-many siswa ↔ kelompok).
**Jalankan setelah setup_complete.sql.**

### 3. `add_settings.sql`
Tabel pengaturan sertifikat (kop surat, kepala sekolah).
**Jalankan setelah add_kelompok.sql.**

### 4. `delete_user_function.sql`
Function untuk hapus user beserta semua relasinya.
**Jalankan agar fitur hapus guru berfungsi.**

---

## Setelah SQL Selesai

1. Buka **Authentication → Sign In / Providers → Email** → matikan "Confirm email"
2. Buat user di **Authentication → Users → Add user** (centang Auto Confirm):
   - `admin@tahfidztrack.com` / `password123` → role: admin
   - `guru@tahfidztrack.com` / `password123` → role: guru
3. Jalankan query berikut untuk set role:
```sql
UPDATE public.users SET role = 'admin', name = 'Admin MTs' WHERE email = 'admin@tahfidztrack.com';
UPDATE public.users SET role = 'guru', name = 'Ustadz Ahmad' WHERE email = 'guru@tahfidztrack.com';
```
4. Login di `localhost:3000`
