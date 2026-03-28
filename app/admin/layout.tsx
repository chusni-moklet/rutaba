import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import DashboardLayout from '@/components/layout/DashboardLayout';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single();

  // Jika profile tidak ada, buat dulu dengan role admin (untuk setup awal)
  if (!profile) {
    await supabase.from('users').upsert({
      id: user.id,
      name: user.email?.split('@')[0] ?? 'Admin',
      email: user.email ?? '',
      role: 'admin',
    });
    // Reload dengan profile baru
    return (
      <DashboardLayout role="admin" userName={user.email ?? 'Admin'}>
        {children}
      </DashboardLayout>
    );
  }

  // Redirect role lain ke dashboard mereka
  if (!['superadmin', 'admin'].includes(profile.role)) {
    const roleRedirects: Record<string, string> = {
      guru: '/guru',
      siswa: '/siswa',
      orangtua: '/orangtua',
    };
    redirect(roleRedirects[profile.role] ?? '/login');
  }

  return (
    <DashboardLayout role={profile.role} userName={profile.name}>
      {children}
    </DashboardLayout>
  );
}
