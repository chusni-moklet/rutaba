import { createClient } from '@/lib/supabase/server';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { WeeklySetoranChart } from '@/components/charts/ProgressChart';
import { formatDate, getAverageScore, getScoreLabel, formatDateShort } from '@/lib/utils';

export default async function GuruLaporanPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Get all hafalan by this guru's penilaian
  const { data: penilaianList } = await supabase
    .from('penilaian')
    .select(`*, hafalan(*, siswa(nama))`)
    .eq('guru_id', user!.id)
    .order('created_at', { ascending: false })
    .limit(100);

  const hafalanData = (penilaianList ?? []).map(p => ({
    ...(p.hafalan as any),
    penilaian: p,
  }));

  // Weekly data
  const weeklyData = buildWeeklyData(hafalanData);

  // Top siswa by setoran
  const siswaMap: Record<string, { nama: string; count: number; avgScore: number }> = {};
  for (const p of penilaianList ?? []) {
    const h = p.hafalan as any;
    const siswaId = h?.siswa_id;
    const nama = h?.siswa?.nama ?? 'Unknown';
    if (!siswaMap[siswaId]) siswaMap[siswaId] = { nama, count: 0, avgScore: 0 };
    siswaMap[siswaId].count++;
    siswaMap[siswaId].avgScore += parseFloat(getAverageScore(p.tajwid, p.makhraj, p.kelancaran, p.adab));
  }

  const topSiswa = Object.values(siswaMap)
    .map(s => ({ ...s, avgScore: s.count > 0 ? (s.avgScore / s.count).toFixed(1) : '0' }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="page-title">Laporan Guru</h1>
        <p className="page-subtitle">Rekap setoran yang telah dinilai</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Card className="text-center">
          <p className="text-3xl font-bold text-[#0D47A1]">{penilaianList?.length ?? 0}</p>
          <p className="text-xs text-gray-500 mt-1">Total Penilaian</p>
        </Card>
        <Card className="text-center">
          <p className="text-3xl font-bold text-blue-600">{Object.keys(siswaMap).length}</p>
          <p className="text-xs text-gray-500 mt-1">Siswa Dinilai</p>
        </Card>
        <Card className="text-center">
          <p className="text-3xl font-bold text-yellow-600">{weeklyData.slice(-1)[0]?.ziyadah ?? 0}</p>
          <p className="text-xs text-gray-500 mt-1">Setoran Minggu Ini</p>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Setoran Per Minggu</CardTitle>
        </CardHeader>
        <WeeklySetoranChart data={weeklyData} />
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Top Siswa Aktif</CardTitle>
        </CardHeader>
        <div className="space-y-3">
          {topSiswa.map((s, i) => (
            <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 bg-[#E0F7FA] text-[#0D47A1] rounded-full flex items-center justify-center text-xs font-bold">
                  {i + 1}
                </span>
                <span className="font-medium text-gray-900">{s.nama}</span>
              </div>
              <div className="flex gap-4 text-sm">
                <span className="text-gray-500">{s.count} setoran</span>
                <span className="font-semibold text-[#0D47A1]">Avg: {s.avgScore}</span>
              </div>
            </div>
          ))}
          {topSiswa.length === 0 && (
            <p className="text-gray-500 text-sm text-center py-4">Belum ada data</p>
          )}
        </div>
      </Card>
    </div>
  );
}

function buildWeeklyData(hafalan: any[]) {
  const weeks: Record<string, { ziyadah: number; murajaah: number }> = {};
  for (const h of hafalan) {
    if (!h.tanggal) continue;
    const date = new Date(h.tanggal);
    const weekStart = new Date(date);
    weekStart.setDate(date.getDate() - date.getDay());
    const key = formatDateShort(weekStart);
    if (!weeks[key]) weeks[key] = { ziyadah: 0, murajaah: 0 };
    if(h.status === 'ziyadah' || h.status === 'tasmi') weeks[key].ziyadah++; else weeks[key].murajaah++;
  }
  return Object.entries(weeks).slice(-8).map(([week, counts]) => ({ week, ...counts }));
}
