import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import DashboardLayout from '@/components/layout/DashboardLayout';

export default async function GuruLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single();

  if (!profile || !['superadmin', 'admin', 'guru'].includes(profile.role)) {
    redirect('/login');
  }

  return (
    <DashboardLayout role={profile.role} userName={profile.name}>
      {children}
    </DashboardLayout>
  );
}
