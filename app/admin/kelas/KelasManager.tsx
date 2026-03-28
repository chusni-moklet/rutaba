'use client';

import { useState } from 'react';
import { Plus, Pencil, Trash2, ChevronDown, ChevronUp, Users } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Modal from '@/components/ui/Modal';
import { Card } from '@/components/ui/Card';
import { createKelas, updateKelas, deleteKelas } from '@/lib/actions/admin';
import type { Kelas, Sekolah } from '@/lib/types';

interface KelasManagerProps {
  initialKelas: Kelas[];
  sekolahList: Sekolah[];
  guruList: any[];
  siswaList: any[];
}

export default function KelasManager({ initialKelas, sekolahList, siswaList }: KelasManagerProps) {
  const defaultSekolahId = sekolahList.length === 1 ? sekolahList[0].id : '';

  const [kelasList, setKelasList] = useState(
    [...initialKelas].sort((a, b) => a.nama_kelas.localeCompare(b.nama_kelas, 'id', { numeric: true }))
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingKelas, setEditingKelas] = useState<Kelas | null>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ nama_kelas: '', sekolah_id: defaultSekolahId });
  const [expandedId, setExpandedId] = useState<string | null>(null);

  function openCreate() {
    setEditingKelas(null);
    setFormData({ nama_kelas: '', sekolah_id: defaultSekolahId });
    setIsModalOpen(true);
  }

  function openEdit(kelas: Kelas) {
    setEditingKelas(kelas);
    setFormData({ nama_kelas: kelas.nama_kelas, sekolah_id: kelas.sekolah_id });
    setIsModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    if (editingKelas) {
      await updateKelas(editingKelas.id, formData);
      setKelasList(prev =>
        prev.map(k => k.id === editingKelas.id ? { ...k, ...formData } : k)
          .sort((a, b) => a.nama_kelas.localeCompare(b.nama_kelas, 'id', { numeric: true }))
      );
    } else {
      const result = await createKelas({ ...formData });
      if (!result.error && result.kelas) {
        setKelasList(prev =>
          [...prev, result.kelas as Kelas]
            .sort((a, b) => a.nama_kelas.localeCompare(b.nama_kelas, 'id', { numeric: true }))
        );
      }
    }

    setLoading(false);
    setIsModalOpen(false);
  }

  async function handleDelete(id: string) {
    if (!confirm('Hapus kelas ini? Siswa dalam kelas tidak akan terhapus.')) return;
    await deleteKelas(id);
    setKelasList(prev => prev.filter(k => k.id !== id));
  }

  // Siswa per kelas
  function getSiswaByKelas(kelasId: string) {
    return siswaList
      .filter(s => s.kelas_id === kelasId)
      .sort((a, b) => a.nama.localeCompare(b.nama));
  }

  return (
    <>
      <div className="flex justify-end mb-4">
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4" />
          Tambah Kelas
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {kelasList.map(kelas => {
          const siswaDiKelas = getSiswaByKelas(kelas.id);
          const isExpanded = expandedId === kelas.id;

          return (
            <div key={kelas.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:border-[#fdf018] transition-colors">
              {/* Header kelas */}
              <div className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900">{kelas.nama_kelas}</h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {(kelas.sekolah as any)?.nama_sekolah ?? '-'}
                    </p>
                    <div className="flex items-center gap-1 mt-2">
                      <Users className="w-3.5 h-3.5 text-gray-400" />
                      <span className="text-xs font-medium" style={{ color: '#1b2a4a' }}>
                        {siswaDiKelas.length} siswa
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-1 flex-shrink-0 ml-2">
                    <button onClick={() => openEdit(kelas)}
                      className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600"
                      aria-label="Edit kelas">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(kelas.id)}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-red-600"
                      aria-label="Hapus kelas">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Toggle daftar siswa */}
                {siswaDiKelas.length > 0 && (
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : kelas.id)}
                    className="mt-3 w-full flex items-center justify-center gap-1 text-xs py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors text-gray-500"
                  >
                    {isExpanded ? (
                      <><ChevronUp className="w-3.5 h-3.5" /> Sembunyikan</>
                    ) : (
                      <><ChevronDown className="w-3.5 h-3.5" /> Lihat {siswaDiKelas.length} siswa</>
                    )}
                  </button>
                )}
              </div>

              {/* Daftar siswa (expandable) */}
              {isExpanded && siswaDiKelas.length > 0 && (
                <div className="border-t border-gray-100 px-4 pb-3 pt-2 max-h-48 overflow-y-auto"
                  style={{ backgroundColor: '#fafafa' }}>
                  <ol className="space-y-1">
                    {siswaDiKelas.map((s, i) => (
                      <li key={s.id} className="flex items-center gap-2 text-sm py-1">
                        <span className="text-xs text-gray-400 w-5 text-right flex-shrink-0">{i + 1}.</span>
                        <span className="text-gray-800">{s.nama}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          );
        })}

        {kelasList.length === 0 && (
          <div className="col-span-3 py-8 text-center text-gray-500">Belum ada kelas</div>
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}
        title={editingKelas ? 'Edit Kelas' : 'Tambah Kelas'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Nama Kelas"
            id="nama_kelas"
            value={formData.nama_kelas}
            onChange={e => setFormData(p => ({ ...p, nama_kelas: e.target.value }))}
            placeholder="Contoh: Kelas 7A"
            required
          />
          {sekolahList.length > 1 ? (
            <Select
              label="Sekolah"
              id="sekolah_id"
              value={formData.sekolah_id}
              onChange={e => setFormData(p => ({ ...p, sekolah_id: e.target.value }))}
              placeholder="Pilih sekolah..."
              options={sekolahList.map(s => ({ value: s.id, label: s.nama_sekolah }))}
            />
          ) : (
            <div className="p-3 rounded-lg text-sm" style={{ backgroundColor: '#fefdb0', color: '#1b2a4a' }}>
              Sekolah: <span className="font-semibold">{sekolahList[0]?.nama_sekolah ?? '-'}</span>
            </div>
          )}
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)} className="flex-1">
              Batal
            </Button>
            <Button type="submit" loading={loading} className="flex-1">
              {editingKelas ? 'Simpan' : 'Tambah'}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
