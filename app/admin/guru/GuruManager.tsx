'use client';

import { useState } from 'react';
import { Plus, Mail, Trash2 } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import { Card } from '@/components/ui/Card';
import { createUser } from '@/lib/actions/auth';
import { deleteUser } from '@/lib/actions/admin';
import type { User as UserType } from '@/lib/types';
import { formatDate } from '@/lib/utils';

interface GuruManagerProps {
  initialGuru: UserType[];
}

export default function GuruManager({ initialGuru }: GuruManagerProps) {
  const [guruList, setGuruList] = useState(initialGuru);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = await createUser({ ...formData, role: 'guru' });

    if (result.error) {
      setError(result.error);
    } else {
      setIsModalOpen(false);
      setFormData({ name: '', email: '', password: '' });
      // Tambah ke list lokal sementara
      if (result.user) {
        setGuruList(prev => [...prev, {
          id: result.user!.id,
          name: formData.name,
          email: formData.email,
          role: 'guru',
          created_at: new Date().toISOString(),
        }]);
      }
    }
    setLoading(false);
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Hapus guru "${name}"? Tindakan ini tidak dapat dibatalkan.`)) return;
    const result = await deleteUser(id);
    if (result.error) {
      alert(`Gagal hapus: ${result.error}`);
      return;
    }
    setGuruList(prev => prev.filter(g => g.id !== id));
  }

  return (
    <>
      <Card>
        <div className="flex justify-end mb-6">
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="w-4 h-4" />
            Tambah Ustadz/Ustadzah
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {guruList.map(guru => (
            <div key={guru.id} className="border border-gray-200 rounded-xl p-4 hover:border-[#00BCD4] transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: '#00BCD4' }}>
                    <span className="font-bold text-sm" style={{ color: '#0D47A1' }}>
                      {guru.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900 truncate">{guru.name}</p>
                    <p className="text-xs text-gray-500 flex items-center gap-1 truncate">
                      <Mail className="w-3 h-3 flex-shrink-0" />
                      {guru.email}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(guru.id, guru.name)}
                  className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 flex-shrink-0 ml-2 transition-colors"
                  aria-label="Hapus guru"
                  title="Hapus guru"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-3">
                Bergabung: {formatDate(guru.created_at)}
              </p>
            </div>
          ))}
          {guruList.length === 0 && (
            <div className="col-span-3 py-8 text-center text-gray-500">
              Belum ada guru terdaftar
            </div>
          )}
        </div>
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Tambah Ustadz/Ustadzah">
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>
          )}
          <Input
            label="Nama Lengkap"
            id="name"
            value={formData.name}
            onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
            required
          />
          <Input
            label="Email"
            id="email"
            type="email"
            value={formData.email}
            onChange={e => setFormData(p => ({ ...p, email: e.target.value }))}
            required
          />
          <Input
            label="Password"
            id="password"
            type="password"
            value={formData.password}
            onChange={e => setFormData(p => ({ ...p, password: e.target.value }))}
            required
            placeholder="Min. 6 karakter"
          />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)} className="flex-1">
              Batal
            </Button>
            <Button type="submit" loading={loading} className="flex-1">
              Tambah Ustadz/Ustadzah
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
