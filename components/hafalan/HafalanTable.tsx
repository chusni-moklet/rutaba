'use client';

import { formatDate, getAverageScore, getScoreLabel, getScoreColor } from '@/lib/utils';
import Badge from '@/components/ui/Badge';
import type { Hafalan } from '@/lib/types';

interface HafalanTableProps {
  data: Hafalan[];
  showSiswa?: boolean;
}

export default function HafalanTable({ data, showSiswa = false }: HafalanTableProps) {
  if (data.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <p>Belum ada data setoran</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto -mx-2 sm:mx-0">
      <table className="w-full text-sm min-w-[500px]">
        <thead>
          <tr className="border-b border-gray-100">
            {showSiswa && <th className="text-left py-3 px-4 font-medium text-gray-600">Siswa</th>}
            <th className="text-left py-3 px-4 font-medium text-gray-600">Surah</th>
            <th className="text-left py-3 px-4 font-medium text-gray-600">Ayat</th>
            <th className="text-left py-3 px-4 font-medium text-gray-600">Juz</th>
            <th className="text-left py-3 px-4 font-medium text-gray-600">Jenis</th>
            <th className="text-left py-3 px-4 font-medium text-gray-600">Nilai</th>
            <th className="text-left py-3 px-4 font-medium text-gray-600">Tanggal</th>
          </tr>
        </thead>
        <tbody>
          {data.map(h => {
            // penilaian dari supabase join bisa array atau object
            const raw = h.penilaian as any;
            const p = Array.isArray(raw) ? raw[0] : raw;
            const avg = p?.tajwid != null
              ? parseFloat(getAverageScore(p.tajwid, p.makhraj, p.kelancaran, p.adab))
              : null;

            return (
              <tr key={h.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                {showSiswa && (
                  <td className="py-3 px-4 font-medium text-gray-900">
                    {(h.siswa as any)?.nama ?? '-'}
                  </td>
                )}
                <td className="py-3 px-4 text-gray-900">{h.surah}</td>
                <td className="py-3 px-4 text-gray-600">{h.ayat_start}–{h.ayat_end}</td>
                <td className="py-3 px-4 text-gray-600">Juz {h.juz}</td>
                <td className="py-3 px-4">
                  <Badge variant={h.status === 'ziyadah' ? 'yellow' : h.status === 'tasmi' ? 'navy' : 'navy'}>
                    {h.status === 'ziyadah' ? 'Ziyadah' : h.status === 'tasmi' ? "Tasmi'" : 'Murajaah'}
                  </Badge>
                </td>
                <td className="py-3 px-4">
                  {avg !== null ? (
                    <span className={`font-semibold ${getScoreColor(avg)}`}>
                      {avg} <span className="font-normal text-xs">({getScoreLabel(avg)})</span>
                    </span>
                  ) : '-'}
                </td>
                <td className="py-3 px-4 text-gray-500">{formatDate(h.tanggal)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
