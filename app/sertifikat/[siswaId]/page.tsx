import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import { formatDate } from '@/lib/utils';
import PrintButton from './PrintButton';

export default async function SertifikatPage({ params }: { params: { siswaId: string } }) {
  const supabase = await createClient();

  const { data: siswa } = await supabase
    .from('siswa')
    .select('*, kelas(nama_kelas, sekolah(nama_sekolah))')
    .eq('id', params.siswaId)
    .single();

  if (!siswa) notFound();

  const [hafalanRes, badgesRes, poinRes, targetRes, kelompokRes, settingsRes] = await Promise.all([
    supabase.from('hafalan').select('*, penilaian(*)').eq('siswa_id', params.siswaId).order('tanggal', { ascending: false }),
    supabase.from('badges').select('*').eq('siswa_id', params.siswaId),
    supabase.from('poin').select('jumlah').eq('siswa_id', params.siswaId),
    supabase.from('target').select('*').eq('siswa_id', params.siswaId).single(),
    supabase.from('kelompok_siswa').select('kelompok:kelompok_tahfidz(nama_kelompok, guru:users!kelompok_tahfidz_guru_id_fkey(name))').eq('siswa_id', params.siswaId).single(),
    supabase.from('settings').select('*').eq('id', 'default').single(),
  ]);

  const hafalan = hafalanRes.data ?? [];
  const badges = badgesRes.data ?? [];
  const totalPoin = (poinRes.data ?? []).reduce((s, p) => s + p.jumlah, 0);
  const target = targetRes.data;
  const settings = settingsRes.data;

  // Guru pembimbing dari kelompok
  const kelompok = kelompokRes.data?.kelompok as any;
  const namaGuru = kelompok?.guru?.name ?? 'Ustadz / Ustadzah';
  const namaKelompok = kelompok?.nama_kelompok ?? '';

  const uniqueJuz = new Set(hafalan.filter(h => h.status === 'ziyadah').map(h => h.juz)).size;
  const ziyadahCount = hafalan.filter(h => h.status === 'ziyadah').length;
  const murajaahCount = hafalan.filter(h => h.status === 'murajaah').length;
  const progressPct = Math.min((uniqueJuz / (target?.target_juz ?? 30)) * 100, 100).toFixed(1);

  // Hitung nilai rata-rata
  const scores = hafalan.map(h => {
    const p = Array.isArray(h.penilaian) ? (h.penilaian as any[])[0] : h.penilaian as any;
    if (!p?.tajwid) return null;
    return (p.tajwid + p.makhraj + p.kelancaran + p.adab) / 4;
  }).filter((s): s is number => s !== null);
  const avgScore = scores.length > 0 ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : '-';

  // Data kop surat dari settings
  const namaSekolah = settings?.nama_sekolah ?? 'MTs MUHAMMADIYAH 1 MALANG';
  const alamatSekolah = settings?.alamat_sekolah ?? '';
  const kopTambahan = settings?.kop_tambahan ?? '';
  const namaKepala = settings?.nama_kepala_sekolah ?? '';
  const nipKepala = settings?.nip_kepala_sekolah ?? '';

  const kelas = (siswa.kelas as any);
  const sekolah = namaSekolah;

  return (
    <>
      {/* Print button - tidak ikut tercetak */}
      <PrintButton namaSiswa={siswa.nama} />

      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          .no-print { display: none !important; }
          body { margin: 0; }
          @page { size: A4; margin: 15mm; }
        }
        body { font-family: 'Georgia', serif; background: white; }
      `}} />

      {/* Halaman Sertifikat */}
      <div className="max-w-[794px] mx-auto bg-white min-h-screen p-8">

        {/* Header */}
        <div className="text-center border-b-4 pb-6 mb-6" style={{ borderColor: '#1b2a4a' }}>
          <div className="flex items-center justify-center gap-4 mb-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="Logo" className="w-16 h-16 object-cover rounded-full" />
            <div className="text-left">
              <h1 className="text-xl font-bold" style={{ color: '#1b2a4a' }}>
                {namaSekolah}
              </h1>
              {alamatSekolah && <p className="text-sm text-gray-600">{alamatSekolah}</p>}
              {kopTambahan && <p className="text-xs text-gray-500">{kopTambahan}</p>}
            </div>
          </div>
          <div className="mt-3 py-2 rounded-lg" style={{ backgroundColor: '#fdf018' }}>
            <h2 className="text-2xl font-bold tracking-widest" style={{ color: '#1b2a4a' }}>
              LAPORAN HAFALAN AL-QURAN
            </h2>
          </div>
        </div>

        {/* Identitas Siswa */}
        <div className="mb-6 p-4 rounded-xl border-2" style={{ borderColor: '#1b2a4a', backgroundColor: '#f8f9fa' }}>
          <h3 className="font-bold text-lg mb-3" style={{ color: '#1b2a4a' }}>Data Siswa</h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            {[
              ['Nama Lengkap', siswa.nama],
              ['Kelompok', namaKelompok || '-'],
              ['Kelas', kelas?.nama_kelas ?? '-'],
              ['Tanggal Cetak', formatDate(new Date())],
            ].map(([label, value]) => (
              <div key={label} className="flex gap-2">
                <span className="text-gray-500 w-32 flex-shrink-0">{label}</span>
                <span className="font-semibold text-gray-900">: {value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Ringkasan Hafalan */}
        <div className="mb-6">
          <h3 className="font-bold text-lg mb-3" style={{ color: '#1b2a4a' }}>Ringkasan Hafalan</h3>
          <div className="grid grid-cols-4 gap-3">
            {[
              { label: 'Juz Selesai', value: `${uniqueJuz}`, sub: `dari ${target?.target_juz ?? 30} juz` },
              { label: 'Total Setoran', value: `${hafalan.length}`, sub: 'kali setoran' },
              { label: 'Nilai Rata-rata', value: avgScore, sub: 'dari 5.0' },
              { label: 'Total Poin', value: `${totalPoin}`, sub: 'poin earned' },
            ].map(item => (
              <div key={item.label} className="text-center p-3 rounded-xl border-2" style={{ borderColor: '#fdf018', backgroundColor: '#fefdb0' }}>
                <p className="text-2xl font-bold" style={{ color: '#1b2a4a' }}>{item.value}</p>
                <p className="text-xs font-semibold text-gray-700 mt-0.5">{item.label}</p>
                <p className="text-xs text-gray-500">{item.sub}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between text-sm mb-1">
            <span className="font-semibold" style={{ color: '#1b2a4a' }}>Progress Hafalan</span>
            <span className="font-bold" style={{ color: '#1b2a4a' }}>{progressPct}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-5 border border-gray-300">
            <div
              className="h-5 rounded-full flex items-center justify-end pr-2"
              style={{ width: `${progressPct}%`, backgroundColor: '#fdf018', minWidth: '2rem' }}
            >
              <span className="text-xs font-bold" style={{ color: '#1b2a4a' }}>{uniqueJuz}/{target?.target_juz ?? 30}</span>
            </div>
          </div>
        </div>

        {/* Statistik Setoran */}
        <div className="mb-6 grid grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border" style={{ borderColor: '#fdf018', backgroundColor: '#fefdb0' }}>
            <p className="text-sm text-gray-600">Ziyadah (Hafalan Baru)</p>
            <p className="text-3xl font-bold mt-1" style={{ color: '#1b2a4a' }}>{ziyadahCount}</p>
            <p className="text-xs text-gray-500">setoran</p>
          </div>
          <div className="p-4 rounded-xl border border-blue-200 bg-blue-50">
            <p className="text-sm text-gray-600">Murajaah (Pengulangan)</p>
            <p className="text-3xl font-bold text-blue-700 mt-1">{murajaahCount}</p>
            <p className="text-xs text-gray-500">setoran</p>
          </div>
        </div>

        {/* Badge */}
        {badges.length > 0 && (
          <div className="mb-6">
            <h3 className="font-bold text-lg mb-3" style={{ color: '#1b2a4a' }}>Pencapaian & Badge</h3>
            <div className="flex flex-wrap gap-2">
              {badges.map(b => (
                <span key={b.id} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border-2"
                  style={{ borderColor: '#fdf018', backgroundColor: '#fefdb0', color: '#1b2a4a' }}>
                  {b.icon} {b.nama}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Riwayat 10 setoran terakhir */}
        <div className="mb-6">
          <h3 className="font-bold text-lg mb-3" style={{ color: '#1b2a4a' }}>
            Riwayat Setoran Terbaru (10 Terakhir)
          </h3>
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr style={{ backgroundColor: '#1b2a4a', color: '#fdf018' }}>
                <th className="py-2 px-3 text-left rounded-tl-lg">Tanggal</th>
                <th className="py-2 px-3 text-left">Surah</th>
                <th className="py-2 px-3 text-left">Ayat</th>
                <th className="py-2 px-3 text-left">Juz</th>
                <th className="py-2 px-3 text-left">Jenis</th>
                <th className="py-2 px-3 text-left rounded-tr-lg">Nilai</th>
              </tr>
            </thead>
            <tbody>
              {hafalan.slice(0, 10).map((h, i) => {
                const raw = h.penilaian;
                const p = Array.isArray(raw) ? (raw as any[])[0] : raw as any;
                const avg = p?.tajwid != null
                  ? ((p.tajwid + p.makhraj + p.kelancaran + p.adab) / 4).toFixed(1)
                  : '-';
                return (
                  <tr key={h.id} style={{ backgroundColor: i % 2 === 0 ? '#fafafa' : 'white' }}>
                    <td className="py-2 px-3 border-b border-gray-100">{formatDate(h.tanggal)}</td>
                    <td className="py-2 px-3 border-b border-gray-100 font-medium">{h.surah}</td>
                    <td className="py-2 px-3 border-b border-gray-100">{h.ayat_start}–{h.ayat_end}</td>
                    <td className="py-2 px-3 border-b border-gray-100">Juz {h.juz}</td>
                    <td className="py-2 px-3 border-b border-gray-100">
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium"
                        style={h.status === 'ziyadah'
                          ? { backgroundColor: '#fdf018', color: '#1b2a4a' }
                          : { backgroundColor: '#1b2a4a', color: '#fdf018' }}>
                        {h.status === 'ziyadah' ? 'Ziyadah' : 'Murajaah'}
                      </span>
                    </td>
                    <td className="py-2 px-3 border-b border-gray-100 font-semibold"
                      style={{ color: avg !== '-' ? '#1b2a4a' : '#9CA3AF' }}>
                      {avg}
                    </td>
                  </tr>
                );
              })}
              {hafalan.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-4 text-center text-gray-400">Belum ada setoran</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer / Tanda Tangan */}
        <div className="mt-8 pt-6 border-t-2" style={{ borderColor: '#1b2a4a' }}>
          <div className="grid grid-cols-2 gap-8">
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-16">Mengetahui,</p>
              <div className="border-b border-gray-400 mb-1" />
              <p className="text-sm font-semibold text-gray-800">
                {namaKepala || '( _________________________ )'}
              </p>
              {nipKepala && <p className="text-xs text-gray-500">NIP: {nipKepala}</p>}
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-16">Guru Pembimbing,</p>
              <div className="border-b border-gray-400 mb-1" />
              <p className="text-sm font-semibold text-gray-800">{namaGuru}</p>
            </div>
          </div>
          <p className="text-center text-xs text-gray-400 mt-6">
            Dicetak pada {formatDate(new Date())} · TahfidzTrack — {sekolah}
          </p>
        </div>

      </div>
    </>
  );
}
