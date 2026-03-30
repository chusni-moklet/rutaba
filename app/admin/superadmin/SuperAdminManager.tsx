'use client';

import { useState } from 'react';
import { Plus, Trash2, School, Users, Mail, Building2, Link2 } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Modal from '@/components/ui/Modal';
import { createSekolah } from '@/lib/actions/admin';
import { createUser } from '@/lib/actions/auth';
import { deleteUser } from '@/lib/actions/admin';
import { formatDate } from '@/lib/utils';
import { createClient } from '@/lib/supabase/client';
import type { Sekolah, User } from '@/lib/types';

interface Props {
  sekolahList: Sekolah[];
  adminList: (User & { sekolah_id?: string })[];
}

export default function SuperAdminManager({ sekolahList: initialSekolah, adminList: initialAdmin }: Props) {
  const [sekolahList, setSekolahList] = useState(initialSekolah);
  const [adminList, setAdminList] = useState(initialAdmin);

  // Modal sekolah
  const [isSekolahModal, setIsSekolahModal] = useState(false);
  const [sekolahForm, setSekolahForm] = useState({ nama_sekolah: '', alamat: '' });
  const [sekolahLoading, setSekolahLoading] = useState(false);
  const [sekolahError, setSekolahError] = useState('');

  // Modal admin
  const [isAdminModal, setIsAdminModal] = useState(false);
  const [adminForm, setAdminForm] = useState({ name: '', email: '', password: '', sekolah_id: '' });
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState('');

  // Modal assign sekolah
  const [isAssignModal, setIsAssignModal] = useState(false);
  const [assignAdmin, setAssignAdmin] = useState<(User & { sekolah_id?: string }) | null>(null);
  const [assignSekolahId, setAssignSekolahId] = useState('');
  const [assignLoading, setAssignLoading] = useState(false);

  async function handleAddSekolah(e: React.FormEvent) {
    e.preventDefault();
    setSekolahError('');

    // Validasi duplikat nama sekolah (client-side)
    const isDuplicate = sekolahList.some(
      s => s.nama_sekolah.toLowerCase().trim() === sekolahForm.nama_sekolah.toLowerCase().trim()
    );
    if (isDuplicate) {
      setSekolahError(`Sekolah "${sekolahForm.nama_sekolah}" sudah terdaftar`);
      return;
    }

    setSekolahLoading(true);
    const result = await createSekolah(sekolahForm);
    if (result.error) {
      setSekolahError(result.error.includes('unique') ? `Nama sekolah sudah digunakan` : result.error);
    } else if (result.sekolah) {
      setSekolahList(prev => [...prev, result.sekolah as Sekolah].sort((a, b) => a.nama_sekolah.localeCompare(b.nama_sekolah)));
      setIsSekolahModal(false);
      setSekolahForm({ nama_sekolah: '', alamat: '' });
    }
    setSekolahLoading(false);
  }

  async function handleAddAdmin(e: React.FormEvent) {
    e.preventDefault();
    setAdminLoading(true);
    setAdminError('');
    const result = await createUser({ name: adminForm.name, email: adminForm.email, password: adminForm.password, role: 'admin' });
    if (result.error) {
      setAdminError(result.error);
    } else {
      // Assign sekolah jika dipilih
      if (adminForm.sekolah_id && result.user) {
        const supabase = createClient();
        await supabase.from('users').update({ sekolah_id: adminForm.sekolah_id }).eq('id', result.user.id);
      }
      setIsAdminModal(false);
      setAdminForm({ name: '', email: '', password: '', sekolah_id: '' });
      if (result.user) {
        setAdminList(prev => [...prev, {
          id: result.user!.id,
          name: adminForm.name,
          email: adminForm.email,
          role: 'admin',
          sekolah_id: adminForm.sekolah_id || undefined,
          created_at: new Date().toISOString(),
        }]);
      }
    }
    setAdminLoading(false);
  }

  async function handleAssignSekolah(e: React.FormEvent) {
    e.preventDefault();
    if (!assignAdmin) return;
    setAssignLoading(true);
    const supabase = createClient();
    await supabase.from('users').update({ sekolah_id: assignSekolahId || null }).eq('id', assignAdmin.id);
    setAdminList(prev => prev.map(a => a.id === assignAdmin.id ? { ...a, sekolah_id: assignSekolahId || undefined } : a));
    setIsAssignModal(false);
    setAssignLoading(false);
  }

  async function handleDeleteAdmin(id: string, name: string) {
    if (!confirm(`Hapus admin "${name}"?`)) return;
    const result = await deleteUser(id);
    if (!result.error) setAdminList(prev => prev.filter(a => a.id !== id));
    else alert(`Gagal: ${result.error}`);
  }

  function getSekolahName(sekolah_id?: string) {
    if (!sekolah_id) return null;
    return sekolahList.find(s => s.id === sekolah_id)?.nama_sekolah ?? null;
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl" style={{ backgroundColor: '#fdf018' }}>
              <Building2 className="w-6 h-6" style={{ color: '#1b2a4a' }} />
            </div>
            <div>
              <p className="text-3xl font-bold" style={{ color: '#1b2a4a' }}>{sekolahList.length}</p>
              <p className="text-sm text-gray-500">Total Sekolah</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl" style={{ backgroundColor: '#1b2a4a' }}>
              <Users className="w-6 h-6" style={{ color: '#fdf018' }} />
            </div>
            <div>
              <p className="text-3xl font-bold" style={{ color: '#1b2a4a' }}>{adminList.length}</p>
              <p className="text-sm text-gray-500">Total Admin</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Daftar Sekolah */}
      <Card>
        <CardHeader>
          <CardTitle>Daftar Sekolah</CardTitle>
          <Button size="sm" onClick={() => { setSekolahError(''); setIsSekolahModal(true); }}>
            <Plus className="w-4 h-4" />
            Tambah Sekolah
          </Button>
        </CardHeader>
        <div className="space-y-2">
          {sekolahList.map(s => {
            const admins = adminList.filter(a => a.sekolah_id === s.id);
            return (
              <div key={s.id} className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:border-[#fdf018] transition-colors">
                <div className="p-2 rounded-lg flex-shrink-0" style={{ backgroundColor: '#fefdb0' }}>
                  <School className="w-5 h-5" style={{ color: '#1b2a4a' }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900">{s.nama_sekolah}</p>
                  {s.alamat && <p className="text-xs text-gray-500 truncate">{s.alamat}</p>}
                  {admins.length > 0 && (
                    <p className="text-xs mt-0.5" style={{ color: '#1b2a4a' }}>
                      Admin: {admins.map(a => a.name).join(', ')}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
          {sekolahList.length === 0 && (
            <p className="text-gray-400 text-sm text-center py-6">Belum ada sekolah</p>
          )}
        </div>
      </Card>

      {/* Akun Admin */}
      <Card>
        <CardHeader>
          <CardTitle>Akun Admin Sekolah</CardTitle>
          <Button size="sm" onClick={() => { setAdminError(''); setIsAdminModal(true); }}>
            <Plus className="w-4 h-4" />
            Tambah Admin
          </Button>
        </CardHeader>
        <div className="space-y-2">
          {adminList.map(admin => (
            <div key={admin.id} className="flex items-center justify-between p-3 rounded-xl border border-gray-100 hover:border-[#fdf018] transition-colors">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold flex-shrink-0"
                  style={{ backgroundColor: '#fdf018', color: '#1b2a4a' }}>
                  {admin.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900 truncate">{admin.name}</p>
                  <p className="text-xs text-gray-500 flex items-center gap-1 truncate">
                    <Mail className="w-3 h-3 flex-shrink-0" />{admin.email}
                  </p>
                  {getSekolahName(admin.sekolah_id) ? (
                    <p className="text-xs font-medium mt-0.5" style={{ color: '#1b2a4a' }}>
                      🏫 {getSekolahName(admin.sekolah_id)}
                    </p>
                  ) : (
                    <p className="text-xs text-gray-400 mt-0.5">Belum assign ke sekolah</p>
                  )}
                </div>
              </div>
              <div className="flex gap-1 flex-shrink-0 ml-2">
                <button
                  onClick={() => { setAssignAdmin(admin); setAssignSekolahId(admin.sekolah_id ?? ''); setIsAssignModal(true); }}
                  className="p-1.5 rounded-lg hover:bg-yellow-50 transition-colors"
                  style={{ color: '#1b2a4a' }}
                  title="Assign ke sekolah"
                >
                  <Link2 className="w-4 h-4" />
                </button>
                <button onClick={() => handleDeleteAdmin(admin.id, admin.name)}
                  className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"
                  aria-label="Hapus admin">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
          {adminList.length === 0 && (
            <p className="text-gray-400 text-sm text-center py-6">Belum ada admin terdaftar</p>
          )}
        </div>
      </Card>

      {/* Modal Tambah Sekolah */}
      <Modal isOpen={isSekolahModal} onClose={() => setIsSekolahModal(false)} title="Tambah Sekolah">
        <form onSubmit={handleAddSekolah} className="space-y-4">
          {sekolahError && <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm">{sekolahError}</div>}
          <Input label="Nama Sekolah / TPQ / Pesantren" id="nama_sekolah"
            value={sekolahForm.nama_sekolah}
            onChange={e => { setSekolahForm(p => ({ ...p, nama_sekolah: e.target.value })); setSekolahError(''); }}
            placeholder="MTs Muhammadiyah 1 Malang" required />
          <Input label="Alamat" id="alamat"
            value={sekolahForm.alamat}
            onChange={e => setSekolahForm(p => ({ ...p, alamat: e.target.value }))}
            placeholder="Jl. ..." />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setIsSekolahModal(false)} className="flex-1">Batal</Button>
            <Button type="submit" loading={sekolahLoading} className="flex-1">Tambah</Button>
          </div>
        </form>
      </Modal>

      {/* Modal Tambah Admin */}
      <Modal isOpen={isAdminModal} onClose={() => setIsAdminModal(false)} title="Tambah Admin Sekolah">
        <form onSubmit={handleAddAdmin} className="space-y-4">
          {adminError && <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm">{adminError}</div>}
          <Input label="Nama Lengkap" id="admin_name"
            value={adminForm.name}
            onChange={e => setAdminForm(p => ({ ...p, name: e.target.value }))} required />
          <Input label="Email" id="admin_email" type="email"
            value={adminForm.email}
            onChange={e => setAdminForm(p => ({ ...p, email: e.target.value }))} required />
          <Input label="Password" id="admin_password" type="password"
            value={adminForm.password}
            onChange={e => setAdminForm(p => ({ ...p, password: e.target.value }))}
            placeholder="Min. 6 karakter" required />
          <Select
            label="Assign ke Sekolah (opsional)"
            id="admin_sekolah"
            value={adminForm.sekolah_id}
            onChange={e => setAdminForm(p => ({ ...p, sekolah_id: e.target.value }))}
            placeholder="Pilih sekolah..."
            options={sekolahList.map(s => ({ value: s.id, label: s.nama_sekolah }))}
          />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setIsAdminModal(false)} className="flex-1">Batal</Button>
            <Button type="submit" loading={adminLoading} className="flex-1">Tambah Admin</Button>
          </div>
        </form>
      </Modal>

      {/* Modal Assign Sekolah */}
      <Modal isOpen={isAssignModal} onClose={() => setIsAssignModal(false)} title={`Assign Sekolah — ${assignAdmin?.name}`}>
        <form onSubmit={handleAssignSekolah} className="space-y-4">
          <p className="text-sm text-gray-600">
            Pilih sekolah yang akan dikelola oleh <span className="font-semibold">{assignAdmin?.name}</span>
          </p>
          <Select
            label="Sekolah"
            id="assign_sekolah"
            value={assignSekolahId}
            onChange={e => setAssignSekolahId(e.target.value)}
            placeholder="Tidak assign ke sekolah"
            options={sekolahList.map(s => ({ value: s.id, label: s.nama_sekolah }))}
          />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setIsAssignModal(false)} className="flex-1">Batal</Button>
            <Button type="submit" loading={assignLoading} className="flex-1">Simpan</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
