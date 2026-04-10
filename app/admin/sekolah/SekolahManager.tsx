'use client';

import { useState } from 'react';
import { Plus, School } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import { Card } from '@/components/ui/Card';
import { createSekolah } from '@/lib/actions/admin';
import type { Sekolah } from '@/lib/types';

interface SekolahManagerProps {
  initialSekolah: Sekolah[];
}

export default function SekolahManager({ initialSekolah }: SekolahManagerProps) {
  const [sekolahList, setSekolahList] = useState(initialSekolah);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ nama_sekolah: '', alamat: '' });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const result = await createSekolah(formData);
    if (!result.error && result.sekolah) {
      setSekolahList(prev => [...prev, result.sekolah as Sekolah]);
      setIsModalOpen(false);
      setFormData({ nama_sekolah: '', alamat: '' });
    }
    setLoading(false);
  }

  return (
    <>
      <Card>
        <div className="flex justify-end mb-6">
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="w-4 h-4" />
            Tambah Lembaga
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sekolahList.map(s => (
            <div key={s.id} className="border border-gray-200 rounded-xl p-5 flex items-start gap-4">
              <div className="p-3 rounded-xl" style={{ backgroundColor: '#E0F7FA' }}>
                <School className="w-6 h-6" style={{ color: '#0D47A1' }} />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">{s.nama_sekolah}</h3>
                {s.alamat && <p className="text-sm text-gray-500 mt-1">{s.alamat}</p>}
              </div>
            </div>
          ))}
          {sekolahList.length === 0 && (
            <div className="col-span-2 py-8 text-center text-gray-500">Belum ada sekolah terdaftar</div>
          )}
        </div>
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Tambah Lembaga">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Nama Lembaga / TPQ / Rumah Tahfidz"
            id="nama_sekolah"
            value={formData.nama_sekolah}
            onChange={e => setFormData(p => ({ ...p, nama_sekolah: e.target.value }))}
            required
          />
          <Input
            label="Alamat"
            id="alamat"
            value={formData.alamat}
            onChange={e => setFormData(p => ({ ...p, alamat: e.target.value }))}
            placeholder="Alamat lengkap"
          />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)} className="flex-1">Batal</Button>
            <Button type="submit" loading={loading} className="flex-1">Tambah</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
