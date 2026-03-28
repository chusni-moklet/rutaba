import { createClient } from '@/lib/supabase/server';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import BadgeCard from '@/components/gamifikasi/BadgeCard';
import { BADGE_DEFINITIONS } from '@/lib/constants';

export default async function SiswaBadgePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: siswa } = await supabase
    .from('siswa')
    .select('id')
    .eq('user_id', user!.id)
    .single();

  const [badgesRes, poinRes] = await Promise.all([
    supabase.from('badges').select('*').eq('siswa_id', siswa?.id ?? ''),
    supabase.from('poin').select('*').eq('siswa_id', siswa?.id ?? '').order('created_at', { ascending: false }),
  ]);

  const earnedBadges = badgesRes.data ?? [];
  const poinList = poinRes.data ?? [];
  const totalPoin = poinList.reduce((sum, p) => sum + p.jumlah, 0);
  const earnedNames = new Set(earnedBadges.map(b => b.nama));

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="page-title">Badge & Poin</h1>
        <p className="page-subtitle">Pencapaian dan reward hafalan Anda</p>
      </div>

      {/* Poin Summary */}
      <div className="rounded-2xl p-6 text-white" style={{ background: 'linear-gradient(135deg, #1b2a4a 0%, #2C3E6B 100%)' }}>
        <p className="text-sm" style={{ color: '#fdf018', opacity: 0.9 }}>Total Poin Terkumpul</p>
        <p className="text-5xl font-bold mt-1">⭐ {totalPoin}</p>
        <p className="text-xs mt-2" style={{ color: '#fdf018', opacity: 0.7 }}>
          Setiap setoran ziyadah = 10 poin · Murajaah = 5 poin
        </p>
      </div>

      {/* Badge Diraih */}
      <Card>
        <CardHeader>
          <CardTitle>Badge Diraih ({earnedBadges.length})</CardTitle>
        </CardHeader>
        {earnedBadges.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {earnedBadges.map(badge => (
              <BadgeCard key={badge.id} badge={badge} earned />
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-sm text-center py-6">
            Belum ada badge. Terus semangat menghafal! 💪
          </p>
        )}
      </Card>

      {/* All Badges */}
      <Card>
        <CardHeader>
          <CardTitle>Semua Badge</CardTitle>
        </CardHeader>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {BADGE_DEFINITIONS.map(def => {
            const earned = earnedNames.has(def.nama);
            const fakeBadge = {
              id: def.nama,
              siswa_id: '',
              nama: def.nama,
              deskripsi: def.deskripsi,
              icon: def.icon,
              earned_at: '',
            };
            return <BadgeCard key={def.nama} badge={fakeBadge} earned={earned} />;
          })}
        </div>
      </Card>

      {/* Riwayat Poin */}
      <Card>
        <CardHeader>
          <CardTitle>Riwayat Poin</CardTitle>
        </CardHeader>
        <div className="space-y-2">
          {poinList.slice(0, 20).map(p => (
            <div key={p.id} className="flex items-center justify-between py-2 border-b border-gray-50">
              <span className="text-sm text-gray-700">{p.keterangan}</span>
              <span className="text-sm font-semibold text-yellow-600">+{p.jumlah} poin</span>
            </div>
          ))}
          {poinList.length === 0 && (
            <p className="text-gray-500 text-sm text-center py-4">Belum ada poin</p>
          )}
        </div>
      </Card>
    </div>
  );
}
