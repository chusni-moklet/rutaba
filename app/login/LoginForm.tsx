'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { Eye, EyeOff } from 'lucide-react';

export default function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    // Login langsung dari client — cookie otomatis tersimpan di browser
    const supabase = createClient();
    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      const msg = authError.message;
      if (msg.includes('Invalid login credentials')) {
        setError('Email atau password salah');
      } else if (msg.includes('Email not confirmed')) {
        setError('Email belum dikonfirmasi');
      } else {
        setError(msg);
      }
      setLoading(false);
      return;
    }

    if (!data.user) {
      setError('Login gagal, coba lagi');
      setLoading(false);
      return;
    }

    // Ambil role dari tabel users
    const { data: profile } = await supabase
      .from('users')
      .select('role, name')
      .eq('id', data.user.id)
      .single();

    // Catat log login
    await supabase.from('login_log').insert({
      user_id: data.user.id,
      email: data.user.email,
      role: profile?.role ?? 'siswa',
      name: profile?.name ?? '',
    });

    const roleRedirects: Record<string, string> = {
      superadmin: '/admin',
      admin: '/admin',
      guru: '/guru',
      siswa: '/siswa',
      orangtua: '/orangtua',
    };

    const redirectTo = roleRedirects[profile?.role ?? 'siswa'] ?? '/siswa';
    
    // Hard redirect agar middleware bisa baca session dari cookie
    window.location.href = redirectTo;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          <p className="font-semibold">Login gagal</p>
          <p className="mt-0.5 text-xs opacity-80">{error}</p>
        </div>
      )}

      <Input
        label="Email"
        id="email"
        name="email"
        type="email"
        placeholder="nama@email.com"
        required
        autoComplete="email"
      />

      <div className="relative">
        <Input
          label="Password"
          id="password"
          name="password"
          type={showPassword ? 'text' : 'password'}
          placeholder="••••••••"
          required
          autoComplete="current-password"
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-8 text-gray-400 hover:text-gray-600"
          aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
        >
          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>

      <Button type="submit" loading={loading} className="w-full" size="lg">
        Masuk
      </Button>

      <div className="mt-4 p-3 bg-gray-50 rounded-lg text-xs text-gray-500 space-y-1">
        <p className="font-medium" style={{ color: '#1b2a4a' }}>Demo Akun:</p>
        
        <p>Orang Tua: orangtua@tahfidztrack.com</p>
        <p>Password: password123</p>
      </div>
    </form>
  );
}
