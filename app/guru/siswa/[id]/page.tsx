import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import HafalanTable from '@/components/hafalan/HafalanTable';
import { JuzProgressBar } from '@/components/charts/ProgressChart';
import BadgeCard from '@/components/gamifikasi/BadgeCard';
import { ArrowLeft, Download } from 'lucide-react';
import Link from 'next/link';

export default async function SiswaDetailPage({ params }: { params: { id: string } }) {
  const supabase = await createClient();

  const { data: siswa } = await supabase
    .from('siswa')
    .select(`*, kelas(nama_kelas)`)
    .eq('id', params.id)
    .single();

  if (!siswa) notFound();

  const [hafalanRes, badgesRes, poinRes, targetRes] = await Promise.all([
    supabase.from('hafalan').select(`*, penilaian(*)`).eq('siswa_id', params.id).order('tanggal', { ascending: false }),
    supabase.from('badges').select('*').eq('siswa_id', params.id),
    supabase.from('poin').select('jumlah').eq('siswa_id', params.id),
    supabase.from('target').select('*').eq('siswa_id', params.id).single(),
  ]);

  const hafalan = hafalanRes.data ?? [];
  const badges = badgesRes.data ?? [];
  const totalPoin = poinRes.data?.reduce((sum, p) => sum + p.jumlah, 0) ?? 0;
  const target = targetRes.data;

  const uniqueJuz = new Set(hafalan.filter(h => h.status === 'ziyadah').map(h => h.juz)).size;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/guru/siswa" className="p-2 rounded-lg hover:bg-gray-100">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="page-title">{siswa.nama}</h1>
            <p className="page-subtitle">NIS: {siswa.nis ?? '-'} · {(siswa.kelas as any)?.nama_kelas ?? '-'}</p>
          </div>
        </div>
        <Link
          href={`/sertifikat/${params.id}`}
          target="_blank"
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold"
          style={{ backgroundColor: '#fdf018', color: '#1b2a4a' }}
        >
          <Download className="w-4 h-4" />
          Download Laporan
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <p className="text-sm text-gray-500">Total Setoran</p>
          <p className="text-3xl font-bold mt-1" style={{ color: '#1b2a4a' }}>{hafalan.length}</p>
        </Card>
        <Card>
          <p className="text-sm text-gray-500">Juz Selesai</p>
          <p className="text-3xl font-bold text-blue-600 mt-1">{uniqueJuz}/30</p>
        </Card>
        <Card>
          <p className="text-sm text-gray-500">Total Poin</p>
          <p className="text-3xl font-bold mt-1" style={{ color: '#d4c800' }}>⭐ {totalPoin}</p>
        </Card>
      </div>

      <Card>
        <JuzProgressBar completed={uniqueJuz} total={target?.target_juz ?? 30} />
      </Card>

      {badges.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Badge Diraih</CardTitle>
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
          <CardTitle>Riwayat Hafalan</CardTitle>
        </CardHeader>
        <HafalanTable data={hafalan as any} />
      </Card>
    </div>
  );
}
