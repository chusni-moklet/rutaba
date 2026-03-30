-- Set akun sebagai superadmin
UPDATE public.users
SET role = 'superadmin', name = 'Chusni Arin'
WHERE email = 'chusniarin12@gmail.com';

-- Verifikasi
SELECT id, name, email, role FROM public.users WHERE email = 'chusniarin12@gmail.com';
