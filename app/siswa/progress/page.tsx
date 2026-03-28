import { createClient } from '@/lib/supabase/server';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { JuzProgressBar, WeeklySetoranChart } from '@/components/charts/ProgressChart';
import { formatDateShort } from '@/lib/utils';

export default async function SiswaProgressPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: siswa } = await supabase
    .from('siswa')
    .select('id')
    .eq('user_id', user!.id)
    .single();

  const { data: hafalan } = await supabase
    .from('hafalan')
    .select('*')
    .eq('siswa_id', siswa?.id ?? '')
    .order('tanggal', { ascending: true });

  const { data: target } = await supabase
    .from('target')
    .select('*')
    .eq('siswa_id', siswa?.id ?? '')
    .single();

  const uniqueJuz = new Set(
    (hafalan ?? []).filter(h => h.status === 'ziyadah').map(h => h.juz)
  ).size;

  // Build weekly chart data (last 8 weeks)
  const weeklyData = buildWeeklyData(hafalan ?? []);

  // Juz breakdown
  const juzMap: Record<number, { ziyadah: number; murajaah: number }> = {};
  for (const h of hafalan ?? []) {
    if (!juzMap[h.juz]) juzMap[h.juz] = { ziyadah: 0, murajaah: 0 };
    const status = h.status as 'ziyadah' | 'murajaah';
    juzMap[h.juz][status]++;
  }

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="page-title">Progress Hafalan</h1>
        <p className="page-subtitle">Pantau perkembangan hafalan Anda</p>
      </div>

      <Card>
        <JuzProgressBar completed={uniqueJuz} total={target?.target_juz ?? 30} />
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Setoran Per Minggu</CardTitle>
        </CardHeader>
        <WeeklySetoranChart data={weeklyData} />
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Detail Per Juz</CardTitle>
        </CardHeader>
        <div className="space-y-3">
          {Object.entries(juzMap).sort(([a], [b]) => Number(a) - Number(b)).map(([juz, counts]) => (
            <div key={juz} className="flex items-center gap-4">
              <span className="text-sm font-medium text-gray-700 w-16">Juz {juz}</span>
              <div className="flex-1 bg-gray-100 rounded-full h-2">
                <div
                  className="h-2 rounded-full"
                  style={{ width: `${Math.min((counts.ziyadah / 10) * 100, 100)}%`, backgroundColor: '#fdf018' }}
                />
              </div>
              <span className="text-xs text-gray-500 w-24 text-right">
                {counts.ziyadah}Z · {counts.murajaah}M
              </span>
            </div>
          ))}
          {Object.keys(juzMap).length === 0 && (
            <p className="text-gray-500 text-sm text-center py-4">Belum ada data hafalan</p>
          )}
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

  return Object.entries(weeks)
    .slice(-8)
    .map(([week, counts]) => ({ week, ...counts }));
}
