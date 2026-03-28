'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Search, BookOpen, Star, Target, TrendingUp, ChevronDown, ChevronUp, Download } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { formatDate, getAverageScore, getScoreLabel } from '@/lib/utils';

interface SiswaResult {
  id: string;
  nama: string;
  nis: string;
  kelas: string;
  total_setoran: number;
  total_juz: number;
  total_poin: number;
  hafalan: any[];
  badges: any[];
  target: any;
}

export default function CariSiswaClient() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [selected, setSelected] = useState<SiswaResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [showAllHafalan, setShowAllHafalan] = useState(false);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setSelected(null);
    setSearched(true);

    const supabase = createClient();
    const { data } = await supabase
      .from('siswa')
      .select('id, nama, nis, kelas(nama_kelas)')
      .ilike('nama', `%${query}%`)
      .limit(10);

    setResults(data ?? []);
    setLoading(false);
  }

  async function handleSelect(siswa: any) {
    setLoading(true);
    const supabase = createClient();

    const [hafalanRes, badgesRes, poinRes, targetRes] = await Promise.all([
      supabase
        .from('hafalan')
        .select('*, penilaian(*)')
        .eq('siswa_id', siswa.id)
        .order('tanggal', { ascending: false }),
      supabase.from('badges').select('*').eq('siswa_id', siswa.id),
      supabase.from('poin').select('jumlah').eq('siswa_id', siswa.id),
      supabase.from('target').select('*').eq('siswa_id', siswa.id).single(),
    ]);

    const hafalan = hafalanRes.data ?? [];
    const uniqueJuz = new Set(
      hafalan.filter((h: any) => h.status === 'ziyadah').map((h: any) => h.juz)
    ).size;
    const totalPoin = (poinRes.data ?? []).reduce((s: number, p: any) => s + p.jumlah, 0);

    setSelected({
      id: siswa.id,
      nama: siswa.nama,
      nis: siswa.nis ?? '-',
      kelas: siswa.kelas?.nama_kelas ?? '-',
      total_setoran: hafalan.length,
      total_juz: uniqueJuz,
      total_poin: totalPoin,
      hafalan,
      badges: badgesRes.data ?? [],
      target: targetRes.data,
    });
    setShowAllHafalan(false);
    setLoading(false);
  }

  const displayedHafalan = showAllHafalan
    ? selected?.hafalan ?? []
    : (selected?.hafalan ?? []).slice(0, 5);

  return (
    <div className="space-y-4">
      {/* Search Box */}
      <Card>
        <form onSubmit={handleSearch} className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Ketik nama siswa..."
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#fdf018]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50"
            style={{ backgroundColor: '#fdf018', color: '#1b2a4a' }}
          >
            {loading ? 'Mencari...' : 'Cari'}
          </button>
        </form>

        {/* Search Results */}
        {searched && results.length === 0 && !loading && (
          <p className="text-sm text-gray-500 mt-4 text-center py-4">
            Siswa "{query}" tidak ditemukan
          </p>
        )}

        {results.length > 0 && !selected && (
          <div className="mt-4 space-y-2">
            <p className="text-xs text-gray-500 mb-2">{results.length} siswa ditemukan:</p>
            {results.map(siswa => (
              <button
                key={siswa.id}
                onClick={() => handleSelect(siswa)}
                className="w-full flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:border-[#fdf018] hover:bg-yellow-50 transition-all text-left"
              >
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold"
                  style={{ backgroundColor: '#1b2a4a', color: '#fdf018' }}
                >
                  {siswa.nama.charAt(0)}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{siswa.nama}</p>
                  <p className="text-xs text-gray-500">
                    NIS: {siswa.nis ?? '-'} · {siswa.kelas?.nama_kelas ?? '-'}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </Card>

      {/* Loading detail */}
      {loading && selected === null && results.length > 0 && (
        <div className="flex justify-center py-8">
          <div className="animate-spin w-8 h-8 border-4 border-[#fdf018] border-t-transparent rounded-full" />
        </div>
      )}

      {/* Detail Siswa */}
      {selected && (
        <div className="space-y-4">
          {/* Header */}
          <Card>
            <div className="flex items-center gap-4">
              <div
                className="w-14 h-14 rounded-full flex items-center justify-center text-xl font-bold flex-shrink-0"
                style={{ backgroundColor: '#1b2a4a', color: '#fdf018' }}
              >
                {selected.nama.charAt(0)}
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-gray-900">{selected.nama}</h2>
                <p className="text-sm text-gray-500">NIS: {selected.nis} · {selected.kelas}</p>
              </div>
              <button
                onClick={() => { setSelected(null); setResults([]); setQuery(''); setSearched(false); }}
                className="text-xs text-gray-400 hover:text-gray-600 underline"
              >
                Cari lain
              </button>
              <a
                href={`/sertifikat/${selected.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
                style={{ backgroundColor: '#fdf018', color: '#1b2a4a' }}
              >
                <Download className="w-3.5 h-3.5" />
                Download Laporan
              </a>
            </div>
          </Card>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Juz Selesai', value: `${selected.total_juz}/30`, icon: BookOpen, color: '#1b2a4a' },
              { label: 'Total Setoran', value: selected.total_setoran, icon: TrendingUp, color: '#2563EB' },
              { label: 'Target Juz', value: selected.target?.target_juz ?? 30, icon: Target, color: '#059669' },
              { label: 'Total Poin', value: `⭐ ${selected.total_poin}`, icon: Star, color: '#D97706' },
            ].map(stat => (
              <Card key={stat.label} className="text-center p-4">
                <p className="text-xl font-bold" style={{ color: stat.color }}>{stat.value}</p>
                <p className="text-xs text-gray-500 mt-1">{stat.label}</p>
              </Card>
            ))}
          </div>

          {/* Progress Bar */}
          <Card>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 font-medium">Progress Hafalan</span>
                <span className="font-bold" style={{ color: '#1b2a4a' }}>
                  {selected.total_juz}/{selected.target?.target_juz ?? 30} Juz
                </span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-4">
                <div
                  className="h-4 rounded-full transition-all duration-700"
                  style={{
                    width: `${Math.min((selected.total_juz / (selected.target?.target_juz ?? 30)) * 100, 100)}%`,
                    backgroundColor: '#fdf018',
                  }}
                />
              </div>
              <p className="text-xs text-gray-400 text-right">
                {((selected.total_juz / (selected.target?.target_juz ?? 30)) * 100).toFixed(1)}%
              </p>
            </div>
          </Card>

          {/* Badges */}
          {selected.badges.length > 0 && (
            <Card>
              <h3 className="font-semibold text-gray-900 mb-3">Badge Diraih 🏅</h3>
              <div className="flex flex-wrap gap-2">
                {selected.badges.map((badge: any) => (
                  <div
                    key={badge.id}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium"
                    style={{ backgroundColor: '#fefdb0', color: '#1b2a4a', border: '1px solid #fdf018' }}
                  >
                    <span>{badge.icon}</span>
                    <span>{badge.nama}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Riwayat Hafalan */}
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">Riwayat Setoran</h3>
              <span className="text-xs text-gray-400">{selected.hafalan.length} total</span>
            </div>

            {selected.hafalan.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-6">Belum ada setoran</p>
            ) : (
              <>
                <div className="space-y-2">
                  {displayedHafalan.map((h: any) => {
                    const raw = h.penilaian;
                    const p = Array.isArray(raw) ? raw[0] : raw;
                    const avg = p?.tajwid != null
                      ? parseFloat(getAverageScore(p.tajwid, p.makhraj, p.kelancaran, p.adab))
                      : null;
                    return (
                      <div
                        key={h.id}
                        className="flex items-center justify-between p-3 rounded-lg bg-gray-50"
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className="text-xs px-2 py-0.5 rounded-full font-medium"
                            style={
                              h.status === 'ziyadah'
                                ? { backgroundColor: '#fdf018', color: '#1b2a4a' }
                                : { backgroundColor: '#1b2a4a', color: '#fdf018' }
                            }
                          >
                            {h.status === 'ziyadah' ? 'Ziyadah' : 'Murajaah'}
                          </span>
                          <div>
                            <p className="text-sm font-medium text-gray-900">{h.surah}</p>
                            <p className="text-xs text-gray-500">
                              Juz {h.juz} · Ayat {h.ayat_start}–{h.ayat_end}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          {avg !== null && (
                            <p className="text-sm font-bold" style={{ color: '#1b2a4a' }}>
                              {avg} <span className="text-xs font-normal text-gray-400">({getScoreLabel(avg)})</span>
                            </p>
                          )}
                          <p className="text-xs text-gray-400">{formatDate(h.tanggal)}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {selected.hafalan.length > 5 && (
                  <button
                    onClick={() => setShowAllHafalan(!showAllHafalan)}
                    className="mt-3 w-full flex items-center justify-center gap-1 text-sm py-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                    style={{ color: '#1b2a4a' }}
                  >
                    {showAllHafalan ? (
                      <><ChevronUp className="w-4 h-4" /> Tampilkan lebih sedikit</>
                    ) : (
                      <><ChevronDown className="w-4 h-4" /> Lihat semua {selected.hafalan.length} setoran</>
                    )}
                  </button>
                )}
              </>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
