import { getSekolahList } from '@/lib/actions/admin';
import SekolahManager from './SekolahManager';

export default async function AdminSekolahPage() {
  const { data: sekolahList } = await getSekolahList();

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="page-title">Manajemen Sekolah</h1>
        <p className="page-subtitle">Kelola data sekolah / TPQ / pesantren</p>
      </div>
      <SekolahManager initialSekolah={sekolahList ?? []} />
    </div>
  );
}
