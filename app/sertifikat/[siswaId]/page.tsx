import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import { formatDate } from '@/lib/utils';
import PrintButton from './PrintButton';

const CSS = [
  '@media print{.no-print{display:none!important}body{margin:0;background:white}@page{size:A4;margin:15mm}.cert-outer{padding:0!important;background:white!important;display:block!important}.cert-scale{transform:none!important;width:100%!important;margin:0!important}.cert-page{box-shadow:none!important;width:100%!important}}',
  'body{font-family:Georgia,serif}',
  '.cert-outer{background:#e5e7eb;min-height:100vh;padding:56px 16px 32px;display:flex;justify-content:center;align-items:flex-start}',
  '.cert-scale{width:794px;transform-origin:top center}',
  '.cert-page{width:794px;background:white;box-shadow:0 4px 24px rgba(0,0,0,.12);padding:40px}',
  '@media(max-width:860px){.cert-scale{transform:scale(.52);margin-bottom:-380px}}',
  '@media(max-width:500px){.cert-scale{transform:scale(.38);margin-bottom:-492px}}',
].join('');

export default async function SertifikatPage({ params }: { params: { siswaId: string } }) {
  const supabase = await createClient();

  const { data: siswa } = await supabase
    .from('siswa').select('*, kelas(nama_kelas)').eq('id', params.siswaId).single();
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
  const kelompok = kelompokRes.data?.kelompok as any;
  const namaGuru = kelompok?.guru?.name ?? 'Ustadz / Ustadzah';
  const namaKelompok = kelompok?.nama_kelompok ?? '';
  const uniqueJuz = new Set(hafalan.filter(h => h.status === 'ziyadah').map(h => h.juz)).size;
  const ziyadahCount = hafalan.filter(h => h.status === 'ziyadah').length;
  const murajaahCount = hafalan.filter(h => h.status === 'murajaah').length;
  const progressPct = Math.min((uniqueJuz / (target?.target_juz ?? 30)) * 100, 100).toFixed(1);
  const scores = hafalan.map(h => {
    const p = Array.isArray(h.penilaian) ? (h.penilaian as any[])[0] : h.penilaian as any;
    return p?.tajwid ? (p.tajwid + p.makhraj + p.kelancaran + p.adab) / 4 : null;
  }).filter((s): s is number => s !== null);
  const avgScore = scores.length > 0 ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : '-';
  const namaSekolah = settings?.nama_sekolah ?? 'RUTABA SHOHIBUL QUR\'AN';
  const alamatSekolah = settings?.alamat_sekolah ?? '';
  const kopTambahan = settings?.kop_tambahan ?? '';
  const namaKepala = settings?.nama_kepala_sekolah ?? '';
  const nipKepala = settings?.nip_kepala_sekolah ?? '';
  const kelas = (siswa.kelas as any);

  return (
    <>
      <PrintButton namaSiswa={siswa.nama} />
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="cert-outer">
        <div className="cert-scale">
          <div className="cert-page">

            {/* Header */}
            <div style={{ textAlign: 'center', borderBottom: '4px solid #0D47A1', paddingBottom: 24, marginBottom: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, marginBottom: 12 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logo.png" alt="Logo" style={{ width: 64, height: 64, borderRadius: '50%', objectFit: 'cover', border: '2px solid #00BCD4' }} />
                <div style={{ textAlign: 'left' }}>
                  <h1 style={{ fontSize: 20, fontWeight: 'bold', color: '#0D47A1', margin: 0 }}>{namaSekolah}</h1>
                  {alamatSekolah && <p style={{ fontSize: 14, color: '#4b5563', margin: '2px 0 0' }}>{alamatSekolah}</p>}
                  {kopTambahan && <p style={{ fontSize: 12, color: '#6b7280', margin: '2px 0 0' }}>{kopTambahan}</p>}
                </div>
              </div>
              <div style={{ backgroundColor: '#00BCD4', borderRadius: 8, padding: '8px 0' }}>
                <h2 style={{ fontSize: 22, fontWeight: 'bold', color: '#0D47A1', margin: 0, letterSpacing: 2 }}>
                  LAPORAN HAFALAN AL-QURAN
                </h2>
              </div>
            </div>

            {/* Data Siswa */}
            <div style={{ marginBottom: 24, padding: 16, borderRadius: 12, border: '2px solid #0D47A1', backgroundColor: '#f8f9fa' }}>
              <h3 style={{ fontWeight: 'bold', fontSize: 18, color: '#0D47A1', marginBottom: 12 }}>Data Santri</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 14 }}>
                {[['Nama Lengkap', siswa.nama], ['Kelompok', namaKelompok || '-'], ['Kelas', kelas?.nama_kelas ?? '-'], ['Tanggal Cetak', formatDate(new Date())]].map(([l, v]) => (
                  <div key={l} style={{ display: 'flex', gap: 8 }}>
                    <span style={{ color: '#6b7280', width: 120, flexShrink: 0 }}>{l}</span>
                    <span style={{ fontWeight: 600, color: '#111827' }}>: {v}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Ringkasan */}
            <div style={{ marginBottom: 24 }}>
              <h3 style={{ fontWeight: 'bold', fontSize: 18, color: '#0D47A1', marginBottom: 12 }}>Ringkasan Hafalan</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12 }}>
                {[
                  { l: 'Juz Selesai', v: String(uniqueJuz), s: `dari ${target?.target_juz ?? 30} juz` },
                  { l: 'Total Setoran', v: String(hafalan.length), s: 'kali setoran' },
                  { l: 'Nilai Rata-rata', v: avgScore, s: 'dari 5.0' },
                  { l: 'Total Poin', v: String(totalPoin), s: 'poin earned' },
                ].map(item => (
                  <div key={item.l} style={{ textAlign: 'center', padding: 12, borderRadius: 12, border: '2px solid #00BCD4', backgroundColor: '#E0F7FA' }}>
                    <p style={{ fontSize: 24, fontWeight: 'bold', color: '#0D47A1', margin: 0 }}>{item.v}</p>
                    <p style={{ fontSize: 11, fontWeight: 600, color: '#374151', margin: '2px 0 0' }}>{item.l}</p>
                    <p style={{ fontSize: 11, color: '#6b7280', margin: 0 }}>{item.s}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Progress */}
            <div style={{ marginBottom: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 4 }}>
                <span style={{ fontWeight: 600, color: '#0D47A1' }}>Progress Hafalan</span>
                <span style={{ fontWeight: 'bold', color: '#0D47A1' }}>{progressPct}%</span>
              </div>
              <div style={{ width: '100%', backgroundColor: '#e5e7eb', borderRadius: 9999, height: 20, border: '1px solid #d1d5db' }}>
                <div style={{ width: `${progressPct}%`, backgroundColor: '#00BCD4', height: 20, borderRadius: 9999, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 8, minWidth: 32 }}>
                  <span style={{ fontSize: 11, fontWeight: 'bold', color: '#0D47A1' }}>{uniqueJuz}/{target?.target_juz ?? 30}</span>
                </div>
              </div>
            </div>

            {/* Statistik */}
            <div style={{ marginBottom: 24, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div style={{ padding: 16, borderRadius: 12, border: '1px solid #00BCD4', backgroundColor: '#E0F7FA' }}>
                <p style={{ fontSize: 14, color: '#4b5563' }}>Ziyadah (Hafalan Baru)</p>
                <p style={{ fontSize: 30, fontWeight: 'bold', color: '#0D47A1', margin: '4px 0 0' }}>{ziyadahCount}</p>
                <p style={{ fontSize: 12, color: '#6b7280' }}>setoran</p>
              </div>
              <div style={{ padding: 16, borderRadius: 12, border: '1px solid #bfdbfe', backgroundColor: '#eff6ff' }}>
                <p style={{ fontSize: 14, color: '#4b5563' }}>Murajaah (Pengulangan)</p>
                <p style={{ fontSize: 30, fontWeight: 'bold', color: '#1d4ed8', margin: '4px 0 0' }}>{murajaahCount}</p>
                <p style={{ fontSize: 12, color: '#6b7280' }}>setoran</p>
              </div>
            </div>

            {/* Badge */}
            {badges.length > 0 && (
              <div style={{ marginBottom: 24 }}>
                <h3 style={{ fontWeight: 'bold', fontSize: 18, color: '#0D47A1', marginBottom: 12 }}>Pencapaian &amp; Badge</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {badges.map(b => (
                    <span key={b.id} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 9999, fontSize: 14, fontWeight: 500, border: '2px solid #00BCD4', backgroundColor: '#E0F7FA', color: '#0D47A1' }}>
                      {b.icon} {b.nama}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Riwayat */}
            <div style={{ marginBottom: 24 }}>
              <h3 style={{ fontWeight: 'bold', fontSize: 18, color: '#0D47A1', marginBottom: 12 }}>Riwayat Setoran Terbaru (10 Terakhir)</h3>
              <table style={{ width: '100%', fontSize: 13, borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: '#0D47A1', color: '#E0F7FA' }}>
                    {['Tanggal', 'Surah', 'Ayat', 'Juz', 'Jenis', 'Nilai'].map(h => (
                      <th key={h} style={{ padding: '8px 12px', textAlign: 'left' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {hafalan.slice(0, 10).map((h, i) => {
                    const raw = h.penilaian;
                    const p = Array.isArray(raw) ? (raw as any[])[0] : raw as any;
                    const avg = p?.tajwid != null ? ((p.tajwid + p.makhraj + p.kelancaran + p.adab) / 4).toFixed(1) : '-';
                    return (
                      <tr key={h.id} style={{ backgroundColor: i % 2 === 0 ? '#fafafa' : 'white' }}>
                        <td style={{ padding: '8px 12px', borderBottom: '1px solid #f3f4f6' }}>{formatDate(h.tanggal)}</td>
                        <td style={{ padding: '8px 12px', borderBottom: '1px solid #f3f4f6', fontWeight: 500 }}>{h.surah}</td>
                        <td style={{ padding: '8px 12px', borderBottom: '1px solid #f3f4f6' }}>{h.ayat_start}–{h.ayat_end}</td>
                        <td style={{ padding: '8px 12px', borderBottom: '1px solid #f3f4f6' }}>Juz {h.juz}</td>
                        <td style={{ padding: '8px 12px', borderBottom: '1px solid #f3f4f6' }}>
                          <span style={{ padding: '2px 8px', borderRadius: 9999, fontSize: 11, fontWeight: 500, ...(h.status === 'ziyadah' ? { backgroundColor: '#00BCD4', color: '#0D47A1' } : h.status === 'tasmi' ? { backgroundColor: '#7c3aed', color: 'white' } : { backgroundColor: '#0D47A1', color: '#E0F7FA' }) }}>
                            {h.status === 'ziyadah' ? 'Ziyadah' : h.status === 'tasmi' ? "Tasmi'" : 'Murajaah'}
                          </span>
                        </td>
                        <td style={{ padding: '8px 12px', borderBottom: '1px solid #f3f4f6', fontWeight: 600, color: avg !== '-' ? '#0D47A1' : '#9ca3af' }}>{avg}</td>
                      </tr>
                    );
                  })}
                  {hafalan.length === 0 && (
                    <tr><td colSpan={6} style={{ padding: 16, textAlign: 'center', color: '#9ca3af' }}>Belum ada setoran</td></tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Tanda Tangan */}
            <div style={{ marginTop: 32, paddingTop: 24, borderTop: '2px solid #0D47A1' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32 }}>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: 14, color: '#4b5563', marginBottom: 64 }}>Mengetahui,</p>
                  <div style={{ borderBottom: '1px solid #9ca3af', marginBottom: 4 }} />
                  <p style={{ fontSize: 14, fontWeight: 600, color: '#1f2937' }}>{namaKepala || '( _________________________ )'}</p>
                  {nipKepala && <p style={{ fontSize: 12, color: '#6b7280' }}>NIP: {nipKepala}</p>}
                </div>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: 14, color: '#4b5563', marginBottom: 64 }}>Ustadz/Ustadzah Pembimbing,</p>
                  <div style={{ borderBottom: '1px solid #9ca3af', marginBottom: 4 }} />
                  <p style={{ fontSize: 14, fontWeight: 600, color: '#1f2937' }}>{namaGuru}</p>
                </div>
              </div>
              <p style={{ textAlign: 'center', fontSize: 12, color: '#9ca3af', marginTop: 24 }}>
                Dicetak pada {formatDate(new Date())} · Rutaba Shohibul Qur&apos;an — {namaSekolah}
              </p>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}
