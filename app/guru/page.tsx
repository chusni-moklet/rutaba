import { createClient } from '@/lib/supabase/server';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import StatCard from '@/components/ui/StatCard';
import HafalanTable from '@/components/hafalan/HafalanTable';
import { BookOpen, Users, CheckCircle, Clock, UsersRound } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import Link from 'next/link';
import Button from '@/components/ui/Button';

export default async function GuruDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const today = new Date().toISOString().split('T')[0];
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const [setoranRes, kelompokRes, setoranMingguRes] = await Promise.all([
    supabase
      .from('hafalan')
      .select('*, siswa(nama, nis), penilaian!inner(*)')
      .eq('tanggal', today)
      .eq('penilaian.guru_id', user!.id)
      .order('created_at', { ascending: false }),

    supabase
      .from('kelompok_tahfidz')
      .select('id, nama_kelompok, kelompok_siswa(siswa_id)')
      .eq('guru_id', user!.id),

    supabase
      .from('penilaian')
      .select('id', { count: 'exact', head: true })
      .eq('guru_id', user!.id)
      .gte('created_at', weekAgo),
  ]);

  const setoranHariIni = setoranRes.data ?? [];
  const kelompokList = kelompokRes.data ?? [];
  const totalSiswaKelompok = kelompokList.reduce(
    (sum, k) => sum + ((k.kelompok_siswa as any[])?.length ?? 0), 0
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="page-header">
          <h1 className="page-title">Dashboard Guru</h1>
          <p className="page-subtitle">{formatDate(new Date())}</p>
        </div>
        <Link href="/guru/setoran">
          <Button size="lg">
            <BookOpen className="w-4 h-4" />
            <span className="hidden sm:inline">Input Setoran</span>
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard title="Kelompok Saya" value={kelompokList.length} icon={UsersRound} color="yellow" />
        <StatCard title="Total Siswa" value={totalSiswaKelompok} icon={Users} color="navy" />
        <StatCard title="Setoran Hari Ini" value={setoranHariIni.length} icon={CheckCircle} color="yellow" />
        <StatCard title="Setoran Minggu Ini" value={setoranMingguRes.count ?? 0} icon={Clock} color="blue" />
      </div>

      {/* Kelompok Tahfidz */}
      {kelompokList.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Kelompok Tahfidz Saya</CardTitle>
          </CardHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {kelompokList.map(k => (
              <div key={k.id} className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:border-[#fdf018] transition-colors">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: '#fdf018' }}>
                  <UsersRound className="w-5 h-5" style={{ color: '#1b2a4a' }} />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{k.nama_kelompok}</p>
                  <p className="text-xs text-gray-500">
                    {(k.kelompok_siswa as any[])?.length ?? 0} siswa
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Setoran Hari Ini</CardTitle>
          <Link href="/guru/setoran"
            className="text-xs font-medium px-3 py-1.5 rounded-lg"
            style={{ backgroundColor: '#fdf018', color: '#1b2a4a' }}>
            + Input Baru
          </Link>
        </CardHeader>
        <HafalanTable data={setoranHariIni as any} showSiswa />
      </Card>
    </div>
  );
}
