'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Card } from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { Eye, EyeOff, CheckCircle, AlertCircle } from 'lucide-react';

interface Props {
  name: string;
  email: string;
  role: string;
}

const roleLabel: Record<string, string> = {
  admin: 'Admin', superadmin: 'Super Admin',
  guru: 'Ustadz/Ustadzah', siswa: 'Santri', orangtua: 'Orang Tua',
};

export default function GantiPasswordForm({ name, email, role }: Props) {
  const [show, setShow] = useState({ old: false, new: false, confirm: false });
  const [form, setForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const strength = form.newPassword.length === 0 ? 0
    : form.newPassword.length < 6 ? 1
    : form.newPassword.length < 8 ? 2 : 3;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);

    if (form.newPassword.length < 6) {
      setMessage({ type: 'error', text: 'Password baru minimal 6 karakter' });
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setMessage({ type: 'error', text: 'Konfirmasi password tidak cocok' });
      return;
    }

    setLoading(true);
    const supabase = createClient();

    // Verifikasi password lama
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password: form.oldPassword });
    if (signInError) {
      setMessage({ type: 'error', text: 'Password lama salah' });
      setLoading(false);
      return;
    }

    // Update password
    const { error } = await supabase.auth.updateUser({ password: form.newPassword });
    if (error) {
      setMessage({ type: 'error', text: error.message });
    } else {
      setMessage({ type: 'success', text: 'Password berhasil diubah!' });
      setForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    }
    setLoading(false);
  }

  return (
    <div className="max-w-lg space-y-6">
      {/* Info Akun */}
      <Card>
        <h3 className="font-semibold text-gray-900 mb-4">Informasi Akun</h3>
        <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50">
          <div className="w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold flex-shrink-0"
            style={{ backgroundColor: '#00BCD4', color: '#0D47A1' }}>
            {name.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-gray-900">{name}</p>
            <p className="text-sm text-gray-500">{email}</p>
            <span className="text-xs px-2 py-0.5 rounded-full font-medium mt-1 inline-block"
              style={{ backgroundColor: '#0D47A1', color: 'white' }}>
              {roleLabel[role] ?? role}
            </span>
          </div>
        </div>
      </Card>

      {/* Ganti Password */}
      <Card>
        <h3 className="font-semibold text-gray-900 mb-1">Ganti Password</h3>
        <p className="text-xs text-gray-500 mb-4">Password minimal 6 karakter</p>

        {message && (
          <div className={`flex items-center gap-2 p-3 rounded-lg text-sm mb-4 ${
            message.type === 'success' ? 'bg-[#E0F7FA] text-[#0D47A1]' : 'bg-red-50 text-red-700'
          }`}>
            {message.type === 'success'
              ? <CheckCircle className="w-4 h-4 flex-shrink-0" />
              : <AlertCircle className="w-4 h-4 flex-shrink-0" />}
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Input label="Password Lama" id="old" type={show.old ? 'text' : 'password'}
              value={form.oldPassword} onChange={e => setForm(p => ({ ...p, oldPassword: e.target.value }))}
              placeholder="Password saat ini" required />
            <button type="button" onClick={() => setShow(s => ({ ...s, old: !s.old }))}
              className="absolute right-3 top-8 text-gray-400 hover:text-gray-600">
              {show.old ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          <div className="relative">
            <Input label="Password Baru" id="new" type={show.new ? 'text' : 'password'}
              value={form.newPassword} onChange={e => setForm(p => ({ ...p, newPassword: e.target.value }))}
              placeholder="Minimal 6 karakter" required />
            <button type="button" onClick={() => setShow(s => ({ ...s, new: !s.new }))}
              className="absolute right-3 top-8 text-gray-400 hover:text-gray-600">
              {show.new ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
            {form.newPassword && (
              <div className="mt-1.5 flex items-center gap-1">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-1.5 flex-1 rounded-full transition-colors"
                    style={{ backgroundColor: strength >= i ? (strength === 3 ? '#0D47A1' : '#00BCD4') : '#e5e7eb' }} />
                ))}
                <span className="text-xs text-gray-400 ml-1 w-16">
                  {strength === 1 ? 'Lemah' : strength === 2 ? 'Cukup' : 'Kuat'}
                </span>
              </div>
            )}
          </div>

          <div className="relative">
            <Input label="Konfirmasi Password Baru" id="confirm" type={show.confirm ? 'text' : 'password'}
              value={form.confirmPassword} onChange={e => setForm(p => ({ ...p, confirmPassword: e.target.value }))}
              placeholder="Ulangi password baru" required
              error={form.confirmPassword && form.confirmPassword !== form.newPassword ? 'Tidak cocok' : undefined} />
            <button type="button" onClick={() => setShow(s => ({ ...s, confirm: !s.confirm }))}
              className="absolute right-3 top-8 text-gray-400 hover:text-gray-600">
              {show.confirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          <Button type="submit" loading={loading} className="w-full" size="lg">
            Simpan Password Baru
          </Button>
        </form>
      </Card>
    </div>
  );
}
