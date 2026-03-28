import { createClient } from '@/lib/supabase/server';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { WeeklySetoranChart } from '@/components/charts/ProgressChart';
import { getDashboardStats } from '@/lib/actions/admin';
import { formatDateShort } from '@/lib/utils';

export default async function OrangtuaLaporanPage() {
  const supabase = await createClient();
  const stats = await getDashboardStats();

  // Hafalan 60 hari terakhir
  const sixtyDaysAgo = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const { data: hafalan } = await supabase
    .from('hafalan')
    .select('*')
    .gte('tanggal', sixtyDaysAgo)
    .order('tanggal', { ascending: true });

  const weeklyData = buildWeeklyData(hafalan ?? []);

  // Statistik per kelas
  const { data: kelasStats } = await supabase
    .from('kelas')
    .select('id, nama_kelas, siswa(id)')
    .order('nama_kelas');

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="page-title">Laporan Keseluruhan</h1>
        <p className="page-subtitle">Monitoring seluruh aktivitas hafalan</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Total Siswa',       value: stats.total_siswa,            color: '#1b2a4a' },
          { label: 'Total Guru',        value: stats.total_guru,             color: '#2563EB' },
          { label: 'Setoran Hari Ini',  value: stats.total_setoran_hari_ini, color: '#D97706' },
          { label: 'Setoran Minggu Ini',value: stats.total_setoran_minggu_ini, color: '#7C3AED' },
        ].map(item => (
          <Card key={item.label} className="text-center">
            <p className="text-3xl font-bold" style={{ color: item.color }}>{item.value}</p>
            <p className="text-xs text-gray-500 mt-1">{item.label}</p>
          </Card>
        ))}
      </div>

      {/* Grafik tren */}
      <Card>
        <CardHeader>
          <CardTitle>Tren Setoran (60 Hari)</CardTitle>
        </CardHeader>
        <WeeklySetoranChart data={weeklyData} />
      </Card>

      {/* Statistik per kelas */}
      <Card>
        <CardHeader>
          <CardTitle>Statistik Per Kelas</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left py-3 px-4 font-medium text-gray-600">Kelas</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Jumlah Siswa</th>
              </tr>
            </thead>
            <tbody>
              {(kelasStats ?? []).map(k => (
                <tr key={k.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="py-3 px-4 font-medium text-gray-900">{k.nama_kelas}</td>
                  <td className="py-3 px-4 text-gray-500">
                    {(k.siswa as any[])?.length ?? 0} siswa
                  </td>
                </tr>
              ))}
              {(kelasStats ?? []).length === 0 && (
                <tr>
                  <td colSpan={2} className="py-6 text-center text-gray-400">Belum ada data kelas</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function buildWeeklyData(hafalan: any[]) {
  const weeks: Record<string, { ziyadah: number; murajaah: number }> = {};
  for (const h of hafalan) {
    const date = new Date(h.tanggal);
    const weekStart = new Date(date);
    weekStart.setDate(date.getDate() - date.getDay());
    const key = formatDateShort(weekStart);
    if (!weeks[key]) weeks[key] = { ziyadah: 0, murajaah: 0 };
    if(h.status === 'ziyadah' || h.status === 'tasmi') weeks[key].ziyadah++; else weeks[key].murajaah++;
  }
  return Object.entries(weeks).slice(-8).map(([week, counts]) => ({ week, ...counts }));
}
