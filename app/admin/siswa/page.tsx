import { getSiswaList, getKelasList } from '@/lib/actions/admin';
import SiswaManager from './SiswaManager';

export default async function AdminSiswaPage() {
  const [siswaResult, kelasResult] = await Promise.all([
    getSiswaList(),
    getKelasList(),
  ]);

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="page-title">Manajemen Siswa</h1>
        <p className="page-subtitle">Kelola data siswa dan penempatan kelas</p>
      </div>
      <SiswaManager
        initialSiswa={siswaResult.data ?? []}
        kelasList={kelasResult.data ?? []}
      />
    </div>
  );
}
