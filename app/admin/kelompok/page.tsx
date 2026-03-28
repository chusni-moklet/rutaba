import { getKelompokList } from '@/lib/actions/kelompok';
import { getSiswaList, getUserList } from '@/lib/actions/admin';
import KelompokManager from './KelompokManager';

export default async function AdminKelompokPage() {
  const [kelompokRes, siswaRes, guruRes] = await Promise.all([
    getKelompokList(),
    getSiswaList(),
    getUserList('guru'),
  ]);

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="page-title">Kelompok Tahfidz</h1>
        <p className="page-subtitle">Kelola kelompok hafalan lintas kelas</p>
      </div>
      <KelompokManager
        initialKelompok={kelompokRes.data ?? []}
        siswaList={siswaRes.data ?? []}
        guruList={guruRes.data ?? []}
      />
    </div>
  );
}
