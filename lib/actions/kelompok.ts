'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

export async function getKelompokList() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('kelompok_tahfidz')
    .select(`
      *,
      guru:users!kelompok_tahfidz_guru_id_fkey(name),
      kelompok_siswa(
        siswa:siswa(id, nama, nis, kelas:kelas(nama_kelas))
      )
    `)
    .order('nama_kelompok');

  if (error) return { error: error.message };
  return { data };
}

export async function createKelompok(data: {
  nama_kelompok: string;
  guru_id?: string;
  deskripsi?: string;
}) {
  const supabase = await createClient();
  const { data: kelompok, error } = await supabase
    .from('kelompok_tahfidz')
    .insert(data)
    .select()
    .single();

  if (error) return { error: error.message };
  revalidatePath('/admin/kelompok');
  return { success: true, kelompok };
}

export async function updateKelompok(id: string, data: {
  nama_kelompok?: string;
  guru_id?: string;
  deskripsi?: string;
}) {
  const supabase = await createClient();
  const { error } = await supabase
    .from('kelompok_tahfidz')
    .update(data)
    .eq('id', id);

  if (error) return { error: error.message };
  revalidatePath('/admin/kelompok');
  return { success: true };
}

export async function deleteKelompok(id: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from('kelompok_tahfidz')
    .delete()
    .eq('id', id);

  if (error) return { error: error.message };
  revalidatePath('/admin/kelompok');
  return { success: true };
}

export async function addSiswaToKelompok(kelompok_id: string, siswa_id: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from('kelompok_siswa')
    .insert({ kelompok_id, siswa_id });

  if (error) return { error: error.message };
  revalidatePath('/admin/kelompok');
  return { success: true };
}

export async function removeSiswaFromKelompok(kelompok_id: string, siswa_id: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from('kelompok_siswa')
    .delete()
    .eq('kelompok_id', kelompok_id)
    .eq('siswa_id', siswa_id);

  if (error) return { error: error.message };
  revalidatePath('/admin/kelompok');
  return { success: true };
}
