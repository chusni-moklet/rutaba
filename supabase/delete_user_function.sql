-- Jalankan di SQL Editor Supabase
DROP FUNCTION IF EXISTS public.delete_user_by_id(UUID);

CREATE OR REPLACE FUNCTION public.delete_user_by_id(p_user_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.kelas SET guru_id = NULL WHERE guru_id = p_user_id;
  UPDATE public.kelompok_tahfidz SET guru_id = NULL WHERE guru_id = p_user_id;
  UPDATE public.penilaian SET guru_id = NULL WHERE guru_id = p_user_id;
  UPDATE public.siswa SET orangtua_id = NULL WHERE orangtua_id = p_user_id;
  DELETE FROM auth.users WHERE id = p_user_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.delete_user_by_id TO authenticated;
