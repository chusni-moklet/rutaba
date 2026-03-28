import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import GantiPasswordForm from '@/components/profil/GantiPasswordForm';

export default async function AdminProfilPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase.from('users').select('name, email, role').eq('id', user.id).single();

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="page-title">Profil & Keamanan</h1>
        <p className="page-subtitle">Kelola informasi akun dan ganti password</p>
      </div>
      <GantiPasswordForm name={profile?.name ?? ''} email={profile?.email ?? user.email ?? ''} role={profile?.role ?? 'admin'} />
    </div>
  );
}
