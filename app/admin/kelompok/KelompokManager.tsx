'use client';

import { useState } from 'react';
import { Plus, Pencil, Trash2, Users, UserPlus, UserMinus, ChevronDown, ChevronUp } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Modal from '@/components/ui/Modal';
import { Card } from '@/components/ui/Card';
import {
  createKelompok, updateKelompok, deleteKelompok,
  addSiswaToKelompok, removeSiswaFromKelompok
} from '@/lib/actions/kelompok';
import type { User } from '@/lib/types';

interface KelompokManagerProps {
  initialKelompok: any[];
  siswaList: any[];
  guruList: User[];
}

export default function KelompokManager({ initialKelompok, siswaList, guruList }: KelompokManagerProps) {
  const [kelompokList, setKelompokList] = useState(initialKelompok);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [editingKelompok, setEditingKelompok] = useState<any>(null);
  const [activeKelompok, setActiveKelompok] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ nama_kelompok: '', guru_id: '', deskripsi: '' });
  const [selectedSiswaId, setSelectedSiswaId] = useState('');
  const [filterKelas, setFilterKelas] = useState('');

  function openCreate() {
    setEditingKelompok(null);
    setFormData({ nama_kelompok: '', guru_id: '', deskripsi: '' });
    setIsModalOpen(true);
  }

  function openEdit(k: any) {
    setEditingKelompok(k);
    setFormData({ nama_kelompok: k.nama_kelompok, guru_id: k.guru_id ?? '', deskripsi: k.deskripsi ?? '' });
    setIsModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const payload = {
      nama_kelompok: formData.nama_kelompok,
      guru_id: formData.guru_id || undefined,
      deskripsi: formData.deskripsi || undefined,
    };

    if (editingKelompok) {
      await updateKelompok(editingKelompok.id, payload);
      setKelompokList(prev => prev.map(k =>
        k.id === editingKelompok.id ? { ...k, ...payload, guru: guruList.find(g => g.id === formData.guru_id) } : k
      ));
    } else {
      const result = await createKelompok(payload);
      if (!result.error && result.kelompok) {
        setKelompokList(prev => [...prev, { ...result.kelompok, kelompok_siswa: [], guru: guruList.find(g => g.id === formData.guru_id) }]);
      }
    }
    setLoading(false);
    setIsModalOpen(false);
  }

  async function handleDelete(id: string) {
    if (!confirm('Hapus kelompok ini?')) return;
    await deleteKelompok(id);
    setKelompokList(prev => prev.filter(k => k.id !== id));
  }

  function openMemberModal(k: any) {
    setActiveKelompok(k);
    setSelectedSiswaId('');
    setFilterKelas('');
    setIsMemberModalOpen(true);
  }

  async function handleAddSiswa() {
    if (!selectedSiswaId || !activeKelompok) return;
    const result = await addSiswaToKelompok(activeKelompok.id, selectedSiswaId);
    if (!result.error) {
      const siswa = siswaList.find(s => s.id === selectedSiswaId);
      setKelompokList(prev => prev.map(k =>
        k.id === activeKelompok.id
          ? { ...k, kelompok_siswa: [...(k.kelompok_siswa ?? []), { siswa }] }
          : k
      ));
      setActiveKelompok((prev: any) => ({
        ...prev,
        kelompok_siswa: [...(prev.kelompok_siswa ?? []), { siswa }]
      }));
      setSelectedSiswaId('');
    }
  }

  async function handleRemoveSiswa(kelompok_id: string, siswa_id: string) {
    await removeSiswaFromKelompok(kelompok_id, siswa_id);
    setKelompokList(prev => prev.map(k =>
      k.id === kelompok_id
        ? { ...k, kelompok_siswa: k.kelompok_siswa.filter((ks: any) => ks.siswa?.id !== siswa_id) }
        : k
    ));
    setActiveKelompok((prev: any) => prev ? {
      ...prev,
      kelompok_siswa: prev.kelompok_siswa.filter((ks: any) => ks.siswa?.id !== siswa_id)
    } : prev);
  }

  // Kumpulkan semua siswa yang sudah ada di kelompok MANAPUN
  const allMemberIds = new Set(
    kelompokList.flatMap(k =>
      (k.kelompok_siswa ?? []).map((ks: any) => ks.siswa?.id)
    ).filter(Boolean)
  );

  // Siswa yang belum masuk kelompok manapun + filter kelas
  const availableSiswa = siswaList.filter(s =>
    !allMemberIds.has(s.id) &&
    (filterKelas === '' || (s.kelas as any)?.nama_kelas === filterKelas)
  );

  // Daftar kelas unik untuk filter — diurutkan natural
  const kelasOptions = Array.from(new Set(siswaList.map((s: any) => s.kelas?.nama_kelas).filter(Boolean)))
    .sort((a: any, b: any) => a.localeCompare(b, 'id', { numeric: true }));

  return (
    <>
      <div className="flex justify-end mb-4">
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4" />
          Buat Kelompok
        </Button>
      </div>

      {kelompokList.length === 0 ? (
        <Card className="text-center py-12 text-gray-400">
          <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>Belum ada kelompok tahfidz</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {kelompokList.map(k => {
            const members = k.kelompok_siswa ?? [];
            const isExpanded = expandedId === k.id;
            return (
              <Card key={k.id} className="p-0 overflow-hidden">
                {/* Header kelompok */}
                <div className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: '#fdf018' }}>
                      <Users className="w-5 h-5" style={{ color: '#1b2a4a' }} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-gray-900">{k.nama_kelompok}</h3>
                      <p className="text-xs text-gray-500">
                        Guru: {k.guru?.name ?? 'Belum ditentukan'} ·{' '}
                        <span className="font-medium" style={{ color: '#1b2a4a' }}>
                          {members.length} siswa
                        </span>
                      </p>
                      {k.deskripsi && <p className="text-xs text-gray-400 mt-0.5">{k.deskripsi}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button
                      onClick={() => openMemberModal(k)}
                      className="p-1.5 rounded-lg hover:bg-yellow-50 transition-colors text-xs flex items-center gap-1 font-medium"
                      style={{ color: '#1b2a4a' }}
                      title="Kelola anggota"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span className="hidden sm:inline">Anggota</span>
                    </button>
                    <button onClick={() => openEdit(k)} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600" title="Edit">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(k.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500" title="Hapus">
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setExpandedId(isExpanded ? null : k.id)}
                      className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Daftar anggota (expandable) */}
                {isExpanded && (
                  <div className="border-t border-gray-100 px-4 pb-4 pt-3">
                    {members.length === 0 ? (
                      <p className="text-sm text-gray-400 text-center py-3">Belum ada anggota</p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                        {members.map((ks: any, i: number) => (
                          <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-gray-50">
                            <div className="flex items-center gap-2 min-w-0">
                              <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                                style={{ backgroundColor: '#1b2a4a', color: '#fdf018' }}>
                                {ks.siswa?.nama?.charAt(0) ?? '?'}
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-gray-900 truncate">{ks.siswa?.nama}</p>
                                <p className="text-xs text-gray-400">{ks.siswa?.kelas?.nama_kelas ?? '-'}</p>
                              </div>
                            </div>
                            <button
                              onClick={() => handleRemoveSiswa(k.id, ks.siswa?.id)}
                              className="p-1 rounded hover:bg-red-100 text-red-400 flex-shrink-0 ml-1"
                              title="Keluarkan dari kelompok"
                            >
                              <UserMinus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Modal buat/edit kelompok */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}
        title={editingKelompok ? 'Edit Kelompok' : 'Buat Kelompok Tahfidz'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Nama Kelompok"
            id="nama_kelompok"
            value={formData.nama_kelompok}
            onChange={e => setFormData(p => ({ ...p, nama_kelompok: e.target.value }))}
            placeholder="Contoh: Kelompok Tahfidz A"
            required
          />
          <Select
            label="Guru Pembimbing"
            id="guru_id"
            value={formData.guru_id}
            onChange={e => setFormData(p => ({ ...p, guru_id: e.target.value }))}
            placeholder="Pilih guru..."
            options={guruList.map(g => ({ value: g.id, label: g.name }))}
          />
          <div>
            <label className="text-sm font-medium text-gray-700">Deskripsi (opsional)</label>
            <textarea
              rows={2}
              value={formData.deskripsi}
              onChange={e => setFormData(p => ({ ...p, deskripsi: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#fdf018]"
              placeholder="Keterangan kelompok..."
            />
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)} className="flex-1">Batal</Button>
            <Button type="submit" loading={loading} className="flex-1">
              {editingKelompok ? 'Simpan' : 'Buat Kelompok'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal kelola anggota */}
      <Modal
        isOpen={isMemberModalOpen}
        onClose={() => setIsMemberModalOpen(false)}
        title={`Anggota: ${activeKelompok?.nama_kelompok ?? ''}`}
        size="lg"
      >
        <div className="space-y-4">
          {/* Tambah siswa */}
          <div className="p-3 rounded-xl border-2" style={{ borderColor: '#fdf018', backgroundColor: '#fefdb0' }}>
            <p className="text-sm font-semibold mb-3" style={{ color: '#1b2a4a' }}>Tambah Siswa ke Kelompok</p>
            <div className="flex gap-2 mb-2">
              <select
                value={filterKelas}
                onChange={e => setFilterKelas(e.target.value)}
                className="flex-1 text-sm border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#fdf018]"
              >
                <option value="">Semua Kelas</option>
                {kelasOptions.map(k => <option key={k} value={k}>{k}</option>)}
              </select>
            </div>
            <div className="flex gap-2">
              <select
                value={selectedSiswaId}
                onChange={e => setSelectedSiswaId(e.target.value)}
                className="flex-1 text-sm border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#fdf018]"
              >
                <option value="">Pilih siswa...</option>
                {availableSiswa.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.nama} — {(s.kelas as any)?.nama_kelas ?? 'Tanpa kelas'} {s.nis ? `(${s.nis})` : ''}
                  </option>
                ))}
              </select>
              <Button onClick={handleAddSiswa} disabled={!selectedSiswaId} size="sm">
                <UserPlus className="w-4 h-4" />
                Tambah
              </Button>
            </div>
            {availableSiswa.length === 0 && (
              <p className="text-xs text-gray-500 mt-2">Semua siswa sudah masuk kelompok ini</p>
            )}
          </div>

          {/* Daftar anggota saat ini */}
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-2">
              Anggota Saat Ini ({(activeKelompok?.kelompok_siswa ?? []).length} siswa)
            </p>
            {(activeKelompok?.kelompok_siswa ?? []).length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-6">Belum ada anggota</p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {(activeKelompok?.kelompok_siswa ?? []).map((ks: any, i: number) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-gray-100">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
                        style={{ backgroundColor: '#1b2a4a', color: '#fdf018' }}>
                        {ks.siswa?.nama?.charAt(0) ?? '?'}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{ks.siswa?.nama}</p>
                        <p className="text-xs text-gray-500">
                          {ks.siswa?.kelas?.nama_kelas ?? '-'} · NIS: {ks.siswa?.nis ?? '-'}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemoveSiswa(activeKelompok.id, ks.siswa?.id)}
                      className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs text-red-500 hover:bg-red-50 transition-colors"
                    >
                      <UserMinus className="w-3.5 h-3.5" />
                      Keluarkan
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Button variant="secondary" onClick={() => setIsMemberModalOpen(false)} className="w-full">
            Selesai
          </Button>
        </div>
      </Modal>
    </>
  );
}
