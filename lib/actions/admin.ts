'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

export async function getSiswaList(kelas_id?: string) {
  const supabase = await createClient();
  let query = supabase
    .from('siswa')
    .select('*, kelas(nama_kelas)')
    .order('nama');

  if (kelas_id) query = query.eq('kelas_id', kelas_id);

  const { data, error } = await query;
  if (error) return { error: error.message };
  return { data };
}

export async function createSiswa(data: {
  nama: string;
  nis?: string;
  kelas_id?: string;
  user_id?: string;
  orangtua_id?: string;
  tanggal_lahir?: string;
}) {
  const supabase = await createClient();
  const { data: siswa, error } = await supabase
    .from('siswa')
    .insert(data)
    .select()
    .single();

  if (error) return { error: error.message };

  // Create default target
  await supabase.from('target').insert({
    siswa_id: siswa.id,
    target_juz: 30,
    target_per_minggu: 1,
  });

  revalidatePath('/admin');
  return { success: true, siswa };
}

export async function updateSiswa(id: string, data: Partial<{
  nama: string;
  nis: string;
  kelas_id: string;
  orangtua_id: string;
  tanggal_lahir: string;
}>) {
  const supabase = await createClient();
  const { error } = await supabase.from('siswa').update(data).eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/admin');
  return { success: true };
}

export async function deleteSiswa(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from('siswa').delete().eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/admin');
  return { success: true };
}

export async function getKelasList(sekolah_id?: string) {
  const supabase = await createClient();
  let query = supabase
    .from('kelas')
    .select(`*, sekolah(nama_sekolah), guru:users!kelas_guru_id_fkey(name)`)
    .order('nama_kelas');

  if (sekolah_id) query = query.eq('sekolah_id', sekolah_id);

  const { data, error } = await query;
  if (error) return { error: error.message };
  return { data };
}

export async function createKelas(data: {
  nama_kelas: string;
  sekolah_id: string;
  guru_id?: string;
}) {
  const supabase = await createClient();
  const { data: kelas, error } = await supabase
    .from('kelas')
    .insert(data)
    .select()
    .single();

  if (error) return { error: error.message };
  revalidatePath('/admin');
  return { success: true, kelas };
}

export async function updateKelas(id: string, data: Partial<{
  nama_kelas: string;
  sekolah_id: string;
  guru_id: string;
}>) {
  const supabase = await createClient();
  const { error } = await supabase.from('kelas').update(data).eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/admin');
  return { success: true };
}

export async function deleteKelas(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from('kelas').delete().eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/admin');
  return { success: true };
}

export async function getSekolahList() {
  const supabase = await createClient();
  const { data, error } = await supabase.from('sekolah').select('*').order('nama_sekolah');
  if (error) return { error: error.message };
  return { data };
}

export async function createSekolah(data: { nama_sekolah: string; alamat?: string }) {
  const supabase = await createClient();
  const { data: sekolah, error } = await supabase
    .from('sekolah')
    .insert(data)
    .select()
    .single();

  if (error) return { error: error.message };
  revalidatePath('/admin');
  return { success: true, sekolah };
}

export async function getUserList(role?: string) {
  const supabase = await createClient();
  let query = supabase.from('users').select('*').order('name');
  if (role) query = query.eq('role', role);
  const { data, error } = await query;
  if (error) return { error: error.message };
  return { data };
}

export async function getDashboardStats() {
  const supabase = await createClient();
  const today = new Date().toISOString().split('T')[0];
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const [siswaRes, guruRes, todayRes, weekRes] = await Promise.all([
    supabase.from('siswa').select('id', { count: 'exact', head: true }),
    supabase.from('users').select('id', { count: 'exact', head: true }).eq('role', 'guru'),
    supabase.from('hafalan').select('id', { count: 'exact', head: true }).eq('tanggal', today),
    supabase.from('hafalan').select('id', { count: 'exact', head: true }).gte('tanggal', weekAgo),
  ]);

  return {
    total_siswa: siswaRes.count ?? 0,
    total_guru: guruRes.count ?? 0,
    total_setoran_hari_ini: todayRes.count ?? 0,
    total_setoran_minggu_ini: weekRes.count ?? 0,
  };
}

export async function deleteUser(id: string) {
  const supabase = await createClient();

  // Panggil SQL function yang punya SECURITY DEFINER untuk hapus dari auth.users
  const { error } = await supabase.rpc('delete_user_by_id', { p_user_id: id });

  console.log('[deleteUser] id:', id, 'error:', error);

  if (error) return { error: error.message };

  revalidatePath('/admin/guru');
  return { success: true };
}

export async function updateTarget(siswa_id: string, data: {
  target_juz: number;
  target_per_minggu: number;
}) {
  const supabase = await createClient();
  const { error } = await supabase
    .from('target')
    .upsert({ siswa_id, ...data }, { onConflict: 'siswa_id' });

  if (error) return { error: error.message };
  revalidatePath('/guru');
  revalidatePath('/siswa');
  return { success: true };
}
