'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Star, Trophy } from 'lucide-react';

interface LeaderboardEntry {
  siswa_id: string;
  nama: string;
  kelas: string;
  total_setoran: number;
  total_juz: number;
  total_poin: number;
  rank: number;
}

export default function LeaderboardClient() {
  const [data, setData] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  async function fetchLeaderboard() {
    const supabase = createClient();

    // Ambil semua siswa
    const { data: siswaList } = await supabase
      .from('siswa')
      .select('id, nama, kelas(nama_kelas)');

    if (!siswaList) return;

    // Hitung stats per siswa
    const entries = await Promise.all(
      siswaList.map(async (siswa) => {
        const [hafalanRes, poinRes] = await Promise.all([
          supabase
            .from('hafalan')
            .select('juz, status')
            .eq('siswa_id', siswa.id),
          supabase
            .from('poin')
            .select('jumlah')
            .eq('siswa_id', siswa.id),
        ]);

        const hafalan = hafalanRes.data ?? [];
        const uniqueJuz = new Set(
          hafalan.filter(h => h.status === 'ziyadah').map(h => h.juz)
        ).size;
        const totalPoin = (poinRes.data ?? []).reduce((s, p) => s + p.jumlah, 0);

        return {
          siswa_id: siswa.id,
          nama: siswa.nama,
          kelas: (siswa.kelas as any)?.nama_kelas ?? '-',
          total_setoran: hafalan.length,
          total_juz: uniqueJuz,
          total_poin: totalPoin,
          rank: 0,
        };
      })
    );

    // Sort by poin desc, lalu juz, lalu setoran
    const sorted = entries
      .sort((a, b) => b.total_poin - a.total_poin || b.total_juz - a.total_juz || b.total_setoran - a.total_setoran)
      .slice(0, 10)
      .map((e, i) => ({ ...e, rank: i + 1 }));

    setData(sorted);
    setLastUpdate(new Date());
    setLoading(false);
  }

  useEffect(() => {
    fetchLeaderboard();

    // Realtime subscription — refresh saat ada setoran baru
    const supabase = createClient();
    const channel = supabase
      .channel('leaderboard-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'hafalan' }, () => {
        fetchLeaderboard();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'poin' }, () => {
        fetchLeaderboard();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  function getRankIcon(rank: number) {
    if (rank === 1) return <span className="text-2xl">🥇</span>;
    if (rank === 2) return <span className="text-2xl">🥈</span>;
    if (rank === 3) return <span className="text-2xl">🥉</span>;
    return <span className="w-6 h-6 flex items-center justify-center text-sm font-bold text-gray-400">{rank}</span>;
  }

  function getRankBg(rank: number) {
    if (rank === 1) return 'bg-[#E0F7FA] border-[#00BCD4] border-2';
    if (rank === 2) return 'bg-gray-50 border-gray-300 border';
    if (rank === 3) return 'bg-amber-50 border-amber-300 border';
    return 'bg-white border border-gray-100';
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin w-8 h-8 border-4 border-[#00BCD4] border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs text-gray-400">
          Update terakhir: {lastUpdate.toLocaleTimeString('id-ID')}
          <span className="ml-2 inline-flex items-center gap-1">
            <span className="w-2 h-2 bg-[#00BCD4] rounded-full animate-pulse" />
            Realtime
          </span>
        </p>
        <button
          onClick={fetchLeaderboard}
          className="text-xs px-3 py-1 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
        >
          Refresh
        </button>
      </div>

      {data.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <Trophy className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>Belum ada data hafalan</p>
        </div>
      ) : (
        data.map((entry) => (
          <div
            key={entry.siswa_id}
            className={`flex items-center gap-4 p-4 rounded-xl transition-all ${getRankBg(entry.rank)}`}
          >
            {/* Rank */}
            <div className="w-8 flex items-center justify-center flex-shrink-0">
              {getRankIcon(entry.rank)}
            </div>

            {/* Avatar */}
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold"
              style={{ backgroundColor: '#0D47A1', color: '#E0F7FA' }}
            >
              {entry.nama.charAt(0).toUpperCase()}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-900 truncate">{entry.nama}</p>
              <p className="text-xs text-gray-500">{entry.kelas}</p>
            </div>

            {/* Stats */}
            <div className="flex items-center gap-3 text-right flex-shrink-0">
              <div className="hidden sm:block">
                <p className="text-xs text-gray-400">Juz</p>
                <p className="font-bold text-sm" style={{ color: '#0D47A1' }}>{entry.total_juz}</p>
              </div>
              <div className="hidden sm:block">
                <p className="text-xs text-gray-400">Setoran</p>
                <p className="font-bold text-sm text-blue-600">{entry.total_setoran}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Poin</p>
                <p className="font-bold text-sm" style={{ color: '#00BCD4' }}>
                  ⭐ {entry.total_poin}
                </p>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
