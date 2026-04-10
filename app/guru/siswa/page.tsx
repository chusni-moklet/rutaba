import { createClient } from '@/lib/supabase/server';
import { Card } from '@/components/ui/Card';
import Link from 'next/link';
import { Eye } from 'lucide-react';

export default async function GuruSiswaPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Ambil siswa dari kelompok tahfidz guru
  const { data: kelompokData } = await supabase
    .from('kelompok_tahfidz')
    .select('id, nama_kelompok, kelompok_siswa(siswa:siswa(id, nama, nis, kelas(nama_kelas)))')
    .eq('guru_id', user!.id);

  // Flatten + deduplicate
  const siswaMap = new Map<string, any & { kelompok: string[] }>();
  for (const k of kelompokData ?? []) {
    for (const ks of (k.kelompok_siswa as any[]) ?? []) {
      if (!ks.siswa) continue;
      if (!siswaMap.has(ks.siswa.id)) {
        siswaMap.set(ks.siswa.id, { ...ks.siswa, kelompok: [k.nama_kelompok] });
      } else {
        siswaMap.get(ks.siswa.id)!.kelompok.push(k.nama_kelompok);
      }
    }
  }

  let siswaList = Array.from(siswaMap.values()).sort((a, b) => a.nama.localeCompare(b.nama));

  // Fallback jika belum ada kelompok
  if (siswaList.length === 0) {
    const { data } = await supabase
      .from('siswa')
      .select('id, nama, nis, kelas(nama_kelas)')
      .order('nama');
    siswaList = (data ?? []).map(s => ({ ...s, kelompok: [] }));
  }

  // Hitung stats per siswa
  const siswaWithStats = await Promise.all(
    siswaList.map(async (siswa) => {
      const [hafalanRes, poinRes] = await Promise.all([
        supabase.from('hafalan').select('id', { count: 'exact', head: true }).eq('siswa_id', siswa.id),
        supabase.from('poin').select('jumlah').eq('siswa_id', siswa.id),
      ]);
      const totalPoin = (poinRes.data ?? []).reduce((s, p) => s + p.jumlah, 0);
      return { ...siswa, total_setoran: hafalanRes.count ?? 0, total_poin: totalPoin };
    })
  );

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="page-title">Daftar Santri</h1>
        <p className="page-subtitle">Santri dalam kelompok tahfidz Anda ({siswaWithStats.length} santri)</p>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[560px]">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left py-3 px-4 font-medium text-gray-600">Nama</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">NIS</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Kelas</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Kelompok</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Setoran</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Poin</th>
                <th className="text-right py-3 px-4 font-medium text-gray-600">Detail</th>
              </tr>
            </thead>
            <tbody>
              {siswaWithStats.map(siswa => (
                <tr key={siswa.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="py-3 px-4 font-medium text-gray-900">{siswa.nama}</td>
                  <td className="py-3 px-4 text-gray-500">{siswa.nis ?? '-'}</td>
                  <td className="py-3 px-4 text-gray-500">{(siswa.kelas as any)?.nama_kelas ?? '-'}</td>
                  <td className="py-3 px-4">
                    <div className="flex flex-wrap gap-1">
                      {siswa.kelompok?.length > 0 ? siswa.kelompok.map((k: string) => (
                        <span key={k} className="text-xs px-2 py-0.5 rounded-full font-medium"
                          style={{ backgroundColor: '#00BCD4', color: '#0D47A1' }}>
                          {k}
                        </span>
                      )) : <span className="text-gray-400 text-xs">-</span>}
                    </div>
                  </td>
                  <td className="py-3 px-4 font-semibold" style={{ color: '#0D47A1' }}>
                    {siswa.total_setoran}
                  </td>
                  <td className="py-3 px-4 font-semibold text-yellow-600">
                    ⭐ {siswa.total_poin}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Link href={`/guru/siswa/${siswa.id}`}
                      className="inline-flex items-center gap-1 text-xs font-medium hover:underline"
                      style={{ color: '#0D47A1' }}>
                      <Eye className="w-3 h-3" />
                      Lihat
                    </Link>
                  </td>
                </tr>
              ))}
              {siswaWithStats.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-gray-400">
                    Belum ada santri. Minta admin untuk menambahkan Anda ke kelompok tahfidz.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
