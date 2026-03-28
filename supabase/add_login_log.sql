-- Tabel log kunjungan/login
CREATE TABLE IF NOT EXISTS public.login_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  email TEXT,
  role TEXT,
  name TEXT,
  logged_in_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.login_log ENABLE ROW LEVEL SECURITY;

-- Semua user bisa insert log sendiri
CREATE POLICY "login_log_insert" ON public.login_log
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Admin bisa baca semua
CREATE POLICY "login_log_select" ON public.login_log
  FOR SELECT USING (auth.role() = 'authenticated');
