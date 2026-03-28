import { createClient } from '@/lib/supabase/server';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import StatCard from '@/components/ui/StatCard';
import HafalanTable from '@/components/hafalan/HafalanTable';
import { JuzProgressBar } from '@/components/charts/ProgressChart';
import BadgeCard from '@/components/gamifikasi/BadgeCard';
import { BookOpen, Star, Target, TrendingUp, Download } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import Link from 'next/link';

export default async function SiswaDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Get siswa record
  const { data: siswa } = await supabase
    .from('siswa')
    .select(`*, kelas(nama_kelas), target(*)`)
    .eq('user_id', user!.id)
    .single();

  if (!siswa) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">Data siswa belum tersedia. Hubungi admin.</p>
      </div>
    );
  }

  const [hafalanRes, badgesRes, poinRes] = await Promise.all([
    supabase.from('hafalan').select(`*, penilaian(*)`).eq('siswa_id', siswa.id).order('tanggal', { ascending: false }).limit(10),
    supabase.from('badges').select('*').eq('siswa_id', siswa.id),
    supabase.from('poin').select('jumlah').eq('siswa_id', siswa.id),
  ]);

  const hafalan = hafalanRes.data ?? [];
  const badges = badgesRes.data ?? [];
  const totalPoin = poinRes.data?.reduce((sum, p) => sum + p.jumlah, 0) ?? 0;
  const target = (siswa.target as any)?.[0];

  const uniqueJuz = new Set(hafalan.filter(h => h.status === 'ziyadah').map(h => h.juz)).size;
  const ziyadahCount = hafalan.filter(h => h.status === 'ziyadah').length;
  const murajaahCount = hafalan.filter(h => h.status === 'murajaah').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="page-header">
          <h1 className="page-title">Assalamu'alaikum, {siswa.nama.split(' ')[0]} 👋</h1>
          <p className="page-subtitle">{formatDate(new Date())} · {(siswa.kelas as any)?.nama_kelas ?? '-'}</p>
        </div>
        <Link
          href={`/sertifikat/${siswa.id}`}
          target="_blank"
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold flex-shrink-0"
          style={{ backgroundColor: '#fdf018', color: '#1b2a4a' }}
        >
          <Download className="w-4 h-4" />
          <span className="hidden sm:inline">Download Laporan</span>
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard title="Juz Selesai" value={`${uniqueJuz}/30`} icon={BookOpen} color="yellow" />
        <StatCard title="Total Setoran" value={hafalan.length} icon={TrendingUp} color="blue" />
        <StatCard title="Ziyadah" value={ziyadahCount} icon={Target} color="navy" />
        <StatCard title="Poin Saya" value={`⭐ ${totalPoin}`} icon={Star} color="yellow" />
      </div>

      <Card>
        <JuzProgressBar completed={uniqueJuz} total={target?.target_juz ?? 30} />
        {target && (
          <p className="text-xs text-gray-500 mt-3">
            Target: {target.target_per_minggu} juz/minggu · Target total: {target.target_juz} juz
          </p>
        )}
      </Card>

      {badges.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Badge Saya 🏅</CardTitle>
          </CardHeader>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {badges.map(badge => (
              <BadgeCard key={badge.id} badge={badge} />
            ))}
          </div>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Setoran Terbaru</CardTitle>
        </CardHeader>
        <HafalanTable data={hafalan as any} />
      </Card>
    </div>
  );
}
