'use client';

import { useState, useEffect, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Search, BookOpen, Star, Target, TrendingUp, ChevronDown, ChevronUp, Download, X } from 'lucide-react';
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
  const [showDropdown, setShowDropdown] = useState(false);
  const [showAllHafalan, setShowAllHafalan] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Live search — cari saat ketik (debounce 300ms)
  useEffect(() => {
    if (query.trim().length < 1) {
      setResults([]);
      setShowDropdown(false);
      return;
    }

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      const supabase = createClient();
      const { data } = await supabase
        .from('siswa')
        .select('id, nama, nis, kelas(nama_kelas)')
        .ilike('nama', `%${query.trim()}%`)
        .limit(8);
      setResults(data ?? []);
      setShowDropdown(true);
      setLoading(false);
    }, 300);

    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [query]);

  async function handleSelect(siswa: any) {
    setShowDropdown(false);
    setQuery(siswa.nama);
    setLoading(true);
    const supabase = createClient();

    const [hafalanRes, badgesRes, poinRes, targetRes] = await Promise.all([
      supabase.from('hafalan').select('*, penilaian(*)').eq('siswa_id', siswa.id).order('tanggal', { ascending: false }),
      supabase.from('badges').select('*').eq('siswa_id', siswa.id),
      supabase.from('poin').select('jumlah').eq('siswa_id', siswa.id),
      supabase.from('target').select('*').eq('siswa_id', siswa.id).single(),
    ]);

    const hafalan = hafalanRes.data ?? [];
    const uniqueJuz = new Set(hafalan.filter((h: any) => h.status === 'ziyadah').map((h: any) => h.juz)).size;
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

  function handleClear() {
    setQuery('');
    setSelected(null);
    setResults([]);
    setShowDropdown(false);
  }

  const displayedHafalan = showAllHafalan ? selected?.hafalan ?? [] : (selected?.hafalan ?? []).slice(0, 5);

  return (
    <div className="space-y-4">
      {/* Search Box */}
      <Card>
        <div className="relative">
          <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={e => { setQuery(e.target.value); setSelected(null); }}
            placeholder="Ketik nama santri..."
            className="w-full pl-9 pr-10 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00BCD4]"
            autoComplete="off"
          />
          {query && (
            <button onClick={handleClear} className="absolute right-3 top-3 text-gray-400 hover:text-gray-600">
              <X className="w-4 h-4" />
            </button>
          )}

          {/* Dropdown hasil */}
          {showDropdown && results.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-20 overflow-hidden">
              {loading && <div className="px-4 py-2 text-xs text-gray-400">Mencari...</div>}
              {results.map(s => (
                <button
                  key={s.id}
                  onClick={() => handleSelect(s)}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-cyan-50 transition-colors text-left border-b border-gray-50 last:border-0"
                >
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                    style={{ backgroundColor: '#0D47A1', color: '#E0F7FA' }}>
                    {s.nama.charAt(0)}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{s.nama}</p>
                    <p className="text-xs text-gray-500">{s.kelas?.nama_kelas ?? '-'}</p>
                  </div>
                </button>
              ))}
            </div>
          )}

          {showDropdown && results.length === 0 && !loading && query.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-20 px-4 py-3 text-sm text-gray-500">
              Santri &quot;{query}&quot; tidak ditemukan
            </div>
          )}
        </div>
      </Card>

      {/* Loading */}
      {loading && !showDropdown && (
        <div className="flex justify-center py-8">
          <div className="animate-spin w-8 h-8 border-4 border-[#00BCD4] border-t-transparent rounded-full" />
        </div>
      )}

      {/* Detail Siswa */}
      {selected && (
        <div className="space-y-4">
          <Card>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold flex-shrink-0"
                  style={{ backgroundColor: '#0D47A1', color: '#E0F7FA' }}>
                  {selected.nama.charAt(0)}
                </div>
                <div>
                  <h2 className="font-bold text-gray-900">{selected.nama}</h2>
                  <p className="text-sm text-gray-500">{selected.kelas}</p>
                </div>
              </div>
              <a
                href={`/sertifikat/${selected.id}`}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold"
                style={{ backgroundColor: '#00BCD4', color: '#0D47A1' }}
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Download </span>Laporan
              </a>
            </div>
          </Card>

          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Juz Selesai', value: `${selected.total_juz}/30`, icon: BookOpen, color: '#0D47A1' },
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

          <Card>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-medium text-gray-700">Progress Hafalan</span>
                <span className="font-bold" style={{ color: '#0D47A1' }}>
                  {selected.total_juz}/{selected.target?.target_juz ?? 30} Juz
                </span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-4">
                <div className="h-4 rounded-full transition-all duration-700"
                  style={{
                    width: `${Math.min((selected.total_juz / (selected.target?.target_juz ?? 30)) * 100, 100)}%`,
                    backgroundColor: '#00BCD4',
                  }} />
              </div>
            </div>
          </Card>

          {selected.badges.length > 0 && (
            <Card>
              <h3 className="font-semibold text-gray-900 mb-3">Badge Diraih 🏅</h3>
              <div className="flex flex-wrap gap-2">
                {selected.badges.map((badge: any) => (
                  <div key={badge.id} className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium"
                    style={{ backgroundColor: '#E0F7FA', color: '#0D47A1', border: '1px solid #00BCD4' }}>
                    <span>{badge.icon}</span><span>{badge.nama}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}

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
                    const avg = p?.tajwid != null ? parseFloat(getAverageScore(p.tajwid, p.makhraj, p.kelancaran, p.adab)) : null;
                    return (
                      <div key={h.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0"
                            style={h.status === 'ziyadah' ? { backgroundColor: '#00BCD4', color: '#0D47A1' } : h.status === 'tasmi' ? { backgroundColor: '#7c3aed', color: 'white' } : { backgroundColor: '#0D47A1', color: '#E0F7FA' }}>
                            {h.status === 'ziyadah' ? 'Z' : h.status === 'tasmi' ? 'T' : 'M'}
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">{h.surah}</p>
                            <p className="text-xs text-gray-500">Juz {h.juz} · {h.ayat_start}–{h.ayat_end}</p>
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0 ml-2">
                          {avg !== null && (
                            <p className="text-sm font-bold" style={{ color: '#0D47A1' }}>{avg}</p>
                          )}
                          <p className="text-xs text-gray-400">{formatDate(h.tanggal)}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
                {selected.hafalan.length > 5 && (
                  <button onClick={() => setShowAllHafalan(!showAllHafalan)}
                    className="mt-3 w-full flex items-center justify-center gap-1 text-sm py-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                    style={{ color: '#0D47A1' }}>
                    {showAllHafalan
                      ? <><ChevronUp className="w-4 h-4" /> Tampilkan lebih sedikit</>
                      : <><ChevronDown className="w-4 h-4" /> Lihat semua {selected.hafalan.length} setoran</>}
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
