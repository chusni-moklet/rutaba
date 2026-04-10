'use client';

import { useState, useRef } from 'react';
import { Plus, Pencil, Trash2, Search, Upload, Download, CheckCircle, AlertCircle } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Modal from '@/components/ui/Modal';
import { Card } from '@/components/ui/Card';
import { createSiswa, updateSiswa, deleteSiswa } from '@/lib/actions/admin';
import type { Siswa, Kelas } from '@/lib/types';

interface SiswaManagerProps {
  initialSiswa: Siswa[];
  kelasList: Kelas[];
}

export default function SiswaManager({ initialSiswa, kelasList }: SiswaManagerProps) {
  const [siswaList, setSiswaList] = useState(initialSiswa);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSiswa, setEditingSiswa] = useState<Siswa | null>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ nama: '', kelas_id: '' });

  // CSV state
  const [isCsvModalOpen, setIsCsvModalOpen] = useState(false);
  const [csvKelasId, setCsvKelasId] = useState('');
  const [csvPreview, setCsvPreview] = useState<{ nama: string; status: 'ok' | 'error'; msg?: string }[]>([]);
  const [csvUploading, setCsvUploading] = useState(false);
  const [csvDone, setCsvDone] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filtered = siswaList.filter(s =>
    s.nama.toLowerCase().includes(search.toLowerCase())
  );

  function openCreate() {
    setEditingSiswa(null);
    setFormData({ nama: '', kelas_id: '' });
    setIsModalOpen(true);
  }

  function openEdit(siswa: Siswa) {
    setEditingSiswa(siswa);
    setFormData({ nama: siswa.nama, kelas_id: siswa.kelas_id ?? '' });
    setIsModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    if (editingSiswa) {
      const result = await updateSiswa(editingSiswa.id, formData);
      if (!result.error) {
        const kelas = kelasList.find(k => k.id === formData.kelas_id);
        setSiswaList(prev => prev.map(s =>
          s.id === editingSiswa.id ? { ...s, ...formData, kelas } : s
        ));
      }
    } else {
      const result = await createSiswa(formData);
      if (!result.error && result.siswa) {
        const kelas = kelasList.find(k => k.id === formData.kelas_id);
        setSiswaList(prev => [...prev, { ...result.siswa as Siswa, kelas }]);
      }
    }

    setLoading(false);
    setIsModalOpen(false);
  }

  async function handleDelete(id: string) {
    if (!confirm('Hapus siswa ini?')) return;
    const result = await deleteSiswa(id);
    if (!result.error) setSiswaList(prev => prev.filter(s => s.id !== id));
  }

  // Template CSV — hanya Nama Lengkap
  function downloadTemplate() {
    const csv = 'Nama Lengkap\nAhmad Fauzi\nSiti Aisyah\nMuhammad Rizki';
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'template_siswa.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleCsvFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
      const dataLines = lines[0]?.toLowerCase().includes('nama') ? lines.slice(1) : lines;

      const parsed = dataLines.map(line => {
        const nama = line.split(/[,;]/)[0].trim().replace(/^"|"$/g, '');
        if (!nama) return { nama, status: 'error' as const, msg: 'Nama kosong' };
        return { nama, status: 'ok' as const };
      });

      setCsvPreview(parsed);
      setCsvDone(false);
    };
    reader.readAsText(file);
  }

  async function handleCsvUpload() {
    if (!csvKelasId) { alert('Pilih kelas terlebih dahulu'); return; }
    const validRows = csvPreview.filter(r => r.status === 'ok');
    if (validRows.length === 0) return;

    setCsvUploading(true);
    const newList: Siswa[] = [];
    const kelas = kelasList.find(k => k.id === csvKelasId);

    for (const row of validRows) {
      const result = await createSiswa({ nama: row.nama, kelas_id: csvKelasId });
      if (!result.error && result.siswa) {
        newList.push({ ...result.siswa as Siswa, kelas });
      }
    }

    setSiswaList(prev => [...prev, ...newList]);
    setCsvUploading(false);
    setCsvDone(true);
  }

  function closeCsvModal() {
    setIsCsvModalOpen(false);
    setCsvPreview([]);
    setCsvKelasId('');
    setCsvDone(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  return (
    <>
      <Card>
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Cari santri..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00BCD4]"
            />
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={downloadTemplate} size="sm" title="Download template CSV">
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Template</span>
            </Button>
            <Button variant="secondary" onClick={() => setIsCsvModalOpen(true)} size="sm" title="Upload CSV">
              <Upload className="w-4 h-4" />
              <span className="hidden sm:inline">Upload CSV</span>
            </Button>
            <Button onClick={openCreate} size="sm">
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Tambah Santri</span>
            </Button>
          </div>
        </div>

        {/* Tabel */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left py-3 px-4 font-medium text-gray-600">Nama</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Kelas</th>
                <th className="text-right py-3 px-4 font-medium text-gray-600">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(siswa => (
                <tr key={siswa.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="py-3 px-4 font-medium text-gray-900">{siswa.nama}</td>
                  <td className="py-3 px-4 text-gray-500">
                    {(siswa.kelas as any)?.nama_kelas ?? '-'}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => openEdit(siswa)}
                        className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors"
                        aria-label="Edit">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(siswa.id)}
                        className="p-1.5 rounded-lg hover:bg-red-50 text-red-600 transition-colors"
                        aria-label="Hapus">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={3} className="py-8 text-center text-gray-500">
                    Tidak ada data santri
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Modal Tambah/Edit */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}
        title={editingSiswa ? 'Edit Santri' : 'Tambah Santri'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Nama Lengkap"
            id="nama"
            value={formData.nama}
            onChange={e => setFormData(p => ({ ...p, nama: e.target.value }))}
            placeholder="Nama siswa"
            required
          />
          <Select
            label="Kelas"
            id="kelas_id"
            value={formData.kelas_id}
            onChange={e => setFormData(p => ({ ...p, kelas_id: e.target.value }))}
            placeholder="Pilih kelas..."
            options={kelasList.map(k => ({ value: k.id, label: k.nama_kelas }))}
          />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)} className="flex-1">
              Batal
            </Button>
            <Button type="submit" loading={loading} className="flex-1">
              {editingSiswa ? 'Simpan' : 'Tambah'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Upload CSV */}
      <Modal isOpen={isCsvModalOpen} onClose={closeCsvModal} title="Upload Siswa via CSV" size="lg">
        <div className="space-y-4">
          <div className="p-3 rounded-lg text-sm" style={{ backgroundColor: '#E0F7FA', color: '#0D47A1' }}>
            <p className="font-semibold mb-1">Format CSV — hanya Nama Lengkap:</p>
            <code className="text-xs block">Nama Lengkap</code>
            <code className="text-xs block">Ahmad Fauzi</code>
            <code className="text-xs block">Siti Aisyah</code>
            <p className="text-xs mt-2 text-gray-600">Satu nama per baris. Kelas dipilih di bawah.</p>
          </div>

          <Select
            label="Kelas untuk semua siswa dalam file ini"
            id="csv_kelas"
            value={csvKelasId}
            onChange={e => setCsvKelasId(e.target.value)}
            placeholder="Pilih kelas..."
            options={kelasList.map(k => ({ value: k.id, label: k.nama_kelas }))}
          />

          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">File CSV</label>
            <div
              className="border-2 border-dashed rounded-xl p-6 text-center cursor-pointer hover:border-[#00BCD4] transition-colors"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
              <p className="text-sm text-gray-600">Klik untuk pilih file CSV</p>
              <input ref={fileInputRef} type="file" accept=".csv,.txt" className="hidden" onChange={handleCsvFile} />
            </div>
          </div>

          {csvPreview.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-gray-700">
                  {csvPreview.filter(r => r.status === 'ok').length} siswa siap diupload
                </p>
                {csvDone && (
                  <span className="flex items-center gap-1 text-xs font-medium" style={{ color: '#0D47A1' }}>
                    <CheckCircle className="w-4 h-4" /> Selesai!
                  </span>
                )}
              </div>
              <div className="max-h-48 overflow-y-auto border rounded-lg">
                <table className="w-full text-xs">
                  <thead className="sticky top-0 bg-gray-50">
                    <tr className="border-b">
                      <th className="text-left py-2 px-3 font-medium text-gray-600">Nama</th>
                      <th className="text-left py-2 px-3 font-medium text-gray-600">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {csvPreview.map((row, i) => (
                      <tr key={i} className={`border-b ${row.status !== 'ok' ? 'bg-red-50' : ''}`}>
                        <td className="py-2 px-3">{row.nama || <span className="text-red-400">-</span>}</td>
                        <td className="py-2 px-3">
                          {row.status === 'ok'
                            ? <span className="flex items-center gap-1 text-[#0D47A1]"><CheckCircle className="w-3 h-3" /> Siap</span>
                            : <span className="flex items-center gap-1 text-red-500"><AlertCircle className="w-3 h-3" /> {row.msg}</span>
                          }
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={closeCsvModal} className="flex-1">
              {csvDone ? 'Tutup' : 'Batal'}
            </Button>
            {!csvDone && (
              <Button onClick={handleCsvUpload} loading={csvUploading}
                disabled={csvPreview.filter(r => r.status === 'ok').length === 0} className="flex-1">
                <Upload className="w-4 h-4" />
                Upload {csvPreview.filter(r => r.status === 'ok').length} Siswa
              </Button>
            )}
          </div>
        </div>
      </Modal>
    </>
  );
}
