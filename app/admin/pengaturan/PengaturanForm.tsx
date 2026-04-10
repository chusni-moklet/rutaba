'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Card } from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { CheckCircle } from 'lucide-react';

interface Props {
  initialSettings: any;
}

export default function PengaturanForm({ initialSettings }: Props) {
  const [form, setForm] = useState({
    nama_sekolah: initialSettings?.nama_sekolah ?? 'RUTABA SHOHIBUL QUR\'AN',
    alamat_sekolah: initialSettings?.alamat_sekolah ?? '',
    nama_kepala_sekolah: initialSettings?.nama_kepala_sekolah ?? '',
    nip_kepala_sekolah: initialSettings?.nip_kepala_sekolah ?? '',
    kop_tambahan: initialSettings?.kop_tambahan ?? '',
  });
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setSaved(false);

    const supabase = createClient();
    await supabase.from('settings').upsert({ id: 'default', ...form, updated_at: new Date().toISOString() });

    setLoading(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-2xl">
      <Card>
        <h3 className="font-semibold text-gray-900 mb-4">Kop Surat</h3>
        <div className="space-y-4">
          <Input
            label="Nama Sekolah / Lembaga"
            id="nama_sekolah"
            value={form.nama_sekolah}
            onChange={e => setForm(p => ({ ...p, nama_sekolah: e.target.value }))}
            placeholder="RUTABA SHOHIBUL QUR'AN"
          />
          <Input
            label="Alamat Sekolah"
            id="alamat_sekolah"
            value={form.alamat_sekolah}
            onChange={e => setForm(p => ({ ...p, alamat_sekolah: e.target.value }))}
            placeholder="Jl. Bandung No. 7, Malang"
          />
          <div>
            <label className="text-sm font-medium text-gray-700">Keterangan Tambahan (opsional)</label>
            <textarea
              rows={2}
              value={form.kop_tambahan}
              onChange={e => setForm(p => ({ ...p, kop_tambahan: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00BCD4]"
              placeholder="Contoh: Terakreditasi A · NSM: 121235730001"
            />
          </div>
        </div>
      </Card>

      <Card>
        <h3 className="font-semibold text-gray-900 mb-4">Tanda Tangan Kepala Sekolah</h3>
        <div className="space-y-4">
          <Input
            label="Nama Kepala Sekolah"
            id="nama_kepala_sekolah"
            value={form.nama_kepala_sekolah}
            onChange={e => setForm(p => ({ ...p, nama_kepala_sekolah: e.target.value }))}
            placeholder="Nama lengkap kepala sekolah"
          />
          <Input
            label="NIP / NBM (opsional)"
            id="nip_kepala_sekolah"
            value={form.nip_kepala_sekolah}
            onChange={e => setForm(p => ({ ...p, nip_kepala_sekolah: e.target.value }))}
            placeholder="NIP atau NBM"
          />
        </div>
      </Card>

      {/* Preview */}
      <Card>
        <h3 className="font-semibold text-gray-900 mb-4">Preview Kop Surat</h3>
        <div className="border-b-4 pb-4 text-center" style={{ borderColor: '#0D47A1' }}>
          <div className="flex items-center justify-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="Logo" className="w-14 h-14 object-cover rounded-full border-2 border-[#00BCD4]" />
            <div className="text-left">
              <p className="text-lg font-bold" style={{ color: '#0D47A1' }}>{form.nama_sekolah}</p>
              {form.alamat_sekolah && <p className="text-sm text-gray-600">{form.alamat_sekolah}</p>}
              {form.kop_tambahan && <p className="text-xs text-gray-500">{form.kop_tambahan}</p>}
            </div>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-8 text-center text-sm">
          <div>
            <p className="text-gray-500">Mengetahui, Kepala Sekolah</p>
            <div className="border-b border-gray-400 mt-8 mb-1" />
            <p className="font-semibold">{form.nama_kepala_sekolah || '( _________________ )'}</p>
            {form.nip_kepala_sekolah && <p className="text-xs text-gray-500">NIP: {form.nip_kepala_sekolah}</p>}
          </div>
          <div>
            <p className="text-gray-500">Ustadz/Ustadzah Pembimbing</p>
            <div className="border-b border-gray-400 mt-8 mb-1" />
            <p className="font-semibold text-gray-400">( Sesuai kelompok siswa )</p>
          </div>
        </div>
      </Card>

      <div className="flex items-center gap-3">
        <Button type="submit" loading={loading} size="lg">
          Simpan Pengaturan
        </Button>
        {saved && (
          <span className="flex items-center gap-1 text-sm font-medium" style={{ color: '#0D47A1' }}>
            <CheckCircle className="w-4 h-4" /> Tersimpan!
          </span>
        )}
      </div>
    </form>
  );
}
