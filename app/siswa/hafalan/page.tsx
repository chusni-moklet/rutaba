import { createClient } from '@/lib/supabase/server';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import HafalanTable from '@/components/hafalan/HafalanTable';

export default async function SiswaHafalanPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: siswa } = await supabase
    .from('siswa')
    .select('id')
    .eq('user_id', user!.id)
    .single();

  const { data: hafalan } = await supabase
    .from('hafalan')
    .select(`*, penilaian(*)`)
    .eq('siswa_id', siswa?.id ?? '')
    .order('tanggal', { ascending: false });

  const ziyadah = hafalan?.filter(h => h.status === 'ziyadah') ?? [];
  const murajaah = hafalan?.filter(h => h.status === 'murajaah') ?? [];

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="page-title">Riwayat Hafalan</h1>
        <p className="page-subtitle">Semua catatan setoran hafalan Anda</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Ziyadah (Hafalan Baru)</CardTitle>
          <span className="text-sm text-gray-500">{ziyadah.length} setoran</span>
        </CardHeader>
        <HafalanTable data={ziyadah as any} />
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Murajaah (Pengulangan)</CardTitle>
          <span className="text-sm text-gray-500">{murajaah.length} setoran</span>
        </CardHeader>
        <HafalanTable data={murajaah as any} />
      </Card>
    </div>
  );
}
