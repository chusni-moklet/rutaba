import { getUserList } from '@/lib/actions/admin';
import { createUser } from '@/lib/actions/auth';
import GuruManager from './GuruManager';

export default async function AdminGuruPage() {
  const { data: guruList } = await getUserList('guru');

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="page-title">Manajemen Guru</h1>
        <p className="page-subtitle">Kelola data guru / ustadz</p>
      </div>
      <GuruManager initialGuru={guruList ?? []} />
    </div>
  );
}
