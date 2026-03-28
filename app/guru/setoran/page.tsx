import { createClient } from '@/lib/supabase/server';
import { Card } from '@/components/ui/Card';
import SetoranForm from '@/components/hafalan/SetoranForm';

export default async function GuruSetoranPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Ambil siswa dari kelompok tahfidz guru ini
  const { data: kelompokData } = await supabase
    .from('kelompok_tahfidz')
    .select('id, nama_kelompok, kelompok_siswa(siswa:siswa(id, nama, nis, kelas(nama_kelas)))')
    .eq('guru_id', user!.id);

  // Flatten siswa dari semua kelompok, hilangkan duplikat
  const siswaMap = new Map<string, any>();
  for (const k of kelompokData ?? []) {
    for (const ks of (k.kelompok_siswa as any[]) ?? []) {
      if (ks.siswa && !siswaMap.has(ks.siswa.id)) {
        siswaMap.set(ks.siswa.id, ks.siswa);
      }
    }
  }

  let siswaList = Array.from(siswaMap.values()).sort((a, b) => a.nama.localeCompare(b.nama));

  // Fallback: jika guru belum punya kelompok, tampilkan semua siswa
  if (siswaList.length === 0) {
    const { data } = await supabase
      .from('siswa')
      .select('id, nama, nis, kelas(nama_kelas)')
      .order('nama');
    siswaList = data ?? [];
  }

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="page-title">Input Setoran Hafalan</h1>
        <p className="page-subtitle">
          Catat setoran ziyadah atau murajaah siswa
          {siswaList.length > 0 && ` · ${siswaList.length} siswa`}
        </p>
      </div>

      <div className="max-w-2xl">
        <Card>
          <SetoranForm siswaList={siswaList} />
        </Card>
      </div>
    </div>
  );
}
