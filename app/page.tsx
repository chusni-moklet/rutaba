import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export default async function HomePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single();

  const roleRedirects: Record<string, string> = {
    superadmin: '/admin',
    admin: '/admin',
    guru: '/guru',
    siswa: '/siswa',
    orangtua: '/orangtua',
  };

  redirect(roleRedirects[profile?.role ?? 'siswa'] ?? '/siswa');
}
