import { getKelasList, getSekolahList, getUserList, getSiswaList } from '@/lib/actions/admin';
import KelasManager from './KelasManager';

export default async function AdminKelasPage() {
  const [kelasResult, sekolahResult, guruResult, siswaResult] = await Promise.all([
    getKelasList(),
    getSekolahList(),
    getUserList('guru'),
    getSiswaList(),
  ]);

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="page-title">Manajemen Kelas</h1>
        <p className="page-subtitle">Kelola kelas dan lihat daftar siswa per kelas</p>
      </div>
      <KelasManager
        initialKelas={kelasResult.data ?? []}
        sekolahList={sekolahResult.data ?? []}
        guruList={guruResult.data ?? []}
        siswaList={siswaResult.data ?? []}
      />
    </div>
  );
}
