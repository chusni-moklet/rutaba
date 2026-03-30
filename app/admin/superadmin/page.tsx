import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import SuperAdminManager from './SuperAdminManager';

export default async function SuperAdminPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase.from('users').select('role').eq('id', user.id).single();
  if (profile?.role !== 'superadmin') redirect('/admin');

  const [sekolahRes, adminRes] = await Promise.all([
    supabase.from('sekolah').select('*').order('nama_sekolah'),
    supabase.from('users').select('id, name, email, role, created_at, sekolah_id').eq('role', 'admin').order('name'),
  ]);

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="page-title">Super Admin Panel</h1>
        <p className="page-subtitle">Kelola semua sekolah dan akun admin</p>
      </div>
      <SuperAdminManager
        sekolahList={sekolahRes.data ?? []}
        adminList={adminRes.data ?? []}
      />
    </div>
  );
}
