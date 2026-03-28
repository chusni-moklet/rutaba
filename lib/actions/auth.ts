'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { UserRole } from '@/lib/types';

export async function login(formData: FormData) {
  const supabase = await createClient();
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { error: 'Email dan password wajib diisi' };
  }

  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (authError) {
    // Terjemahkan error Supabase ke bahasa Indonesia
    const msg = authError.message;
    if (msg.includes('Invalid login credentials')) {
      return { error: 'Email atau password salah' };
    }
    if (msg.includes('Email not confirmed')) {
      return { error: 'Email belum dikonfirmasi. Cek inbox atau aktifkan Auto Confirm di Supabase.' };
    }
    if (msg.includes('Too many requests')) {
      return { error: 'Terlalu banyak percobaan. Tunggu beberapa menit.' };
    }
    return { error: msg };
  }

  if (!authData.user) {
    return { error: 'Login gagal, coba lagi' };
  }

  // Ambil profile — jika belum ada, buat dulu
  let { data: profile } = await supabase
    .from('users')
    .select('role')
    .eq('id', authData.user.id)
    .single();

  if (!profile) {
    // Trigger mungkin belum jalan, insert manual
    await supabase.from('users').upsert({
      id: authData.user.id,
      name: authData.user.email?.split('@')[0] ?? 'User',
      email: authData.user.email ?? '',
      role: 'siswa',
    });
    profile = { role: 'siswa' };
  }

  const roleRedirects: Record<string, string> = {
    superadmin: '/admin',
    admin: '/admin',
    guru: '/guru',
    siswa: '/siswa',
    orangtua: '/orangtua',
  };

  revalidatePath('/', 'layout');
  redirect(roleRedirects[profile?.role ?? 'siswa'] ?? '/siswa');
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath('/', 'layout');
  redirect('/login');
}

export async function getCurrentUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single();

  return profile;
}

export async function createUser(data: {
  email: string;
  password: string;
  name: string;
  role: UserRole;
}) {
  const supabase = await createClient();

  const { data: authData, error } = await supabase.auth.signUp({
    email: data.email,
    password: data.password,
    options: {
      data: { name: data.name, role: data.role },
    },
  });

  if (error) return { error: error.message };

  if (authData.user) {
    await supabase.from('users').upsert({
      id: authData.user.id,
      role: data.role,
      name: data.name,
      email: data.email,
    });
  }

  revalidatePath('/admin');
  return { success: true, user: authData.user };
}
