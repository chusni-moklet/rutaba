'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import type { HafalanStatus } from '@/lib/types';
import { POIN_PER_SETORAN, POIN_PER_MURAJAAH, BADGE_DEFINITIONS } from '@/lib/constants';

export async function createHafalan(data: {
  siswa_id: string;
  juz: number;
  surah: string;
  surah_number?: number;
  ayat_start: number;
  ayat_end: number;
  status: HafalanStatus;
  tanggal: string;
  // penilaian
  tajwid: number;
  makhraj: number;
  kelancaran: number;
  adab: number;
  catatan?: string;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Unauthorized' };

  // Insert hafalan
  const { data: hafalan, error: hafalanError } = await supabase
    .from('hafalan')
    .insert({
      siswa_id: data.siswa_id,
      juz: data.juz,
      surah: data.surah,
      surah_number: data.surah_number,
      ayat_start: data.ayat_start,
      ayat_end: data.ayat_end,
      status: data.status,
      tanggal: data.tanggal,
    })
    .select()
    .single();

  if (hafalanError) return { error: hafalanError.message };

  // Insert penilaian
  const { error: penilaianError } = await supabase
    .from('penilaian')
    .insert({
      hafalan_id: hafalan.id,
      tajwid: data.tajwid,
      makhraj: data.makhraj,
      kelancaran: data.kelancaran,
      adab: data.adab,
      catatan: data.catatan,
      guru_id: user.id,
    });

  if (penilaianError) return { error: penilaianError.message };

  // Add poin — tasmi dapat poin lebih besar
  const poin = data.status === 'ziyadah' ? POIN_PER_SETORAN
    : data.status === 'tasmi' ? POIN_PER_SETORAN * 2
    : POIN_PER_MURAJAAH;
  await supabase.from('poin').insert({
    siswa_id: data.siswa_id,
    jumlah: poin,
    keterangan: `Setoran ${data.status} - ${data.surah}`,
  });

  // Check and award badges
  await checkAndAwardBadges(data.siswa_id);

  revalidatePath('/guru');
  revalidatePath('/siswa');
  return { success: true, hafalan };
}

async function checkAndAwardBadges(siswa_id: string) {
  const supabase = await createClient();

  // Count unique juz completed
  const { data: hafalanData } = await supabase
    .from('hafalan')
    .select('juz')
    .eq('siswa_id', siswa_id)
    .eq('status', 'ziyadah');

  if (!hafalanData) return;

  const uniqueJuz = new Set(hafalanData.map(h => h.juz)).size;

  // Get existing badges
  const { data: existingBadges } = await supabase
    .from('badges')
    .select('nama')
    .eq('siswa_id', siswa_id);

  const existingNames = new Set(existingBadges?.map(b => b.nama) ?? []);

  for (const badge of BADGE_DEFINITIONS) {
    if (uniqueJuz >= badge.threshold_juz && !existingNames.has(badge.nama)) {
      await supabase.from('badges').insert({
        siswa_id,
        nama: badge.nama,
        deskripsi: badge.deskripsi,
        icon: badge.icon,
      });
    }
  }
}

export async function getHafalanBySiswa(siswa_id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('hafalan')
    .select(`*, penilaian(*)`)
    .eq('siswa_id', siswa_id)
    .order('tanggal', { ascending: false });

  if (error) return { error: error.message };
  return { data };
}

export async function getSetoranHariIni(guru_id?: string) {
  const supabase = await createClient();
  const today = new Date().toISOString().split('T')[0];

  let query = supabase
    .from('hafalan')
    .select(`*, siswa(nama, nis, kelas(nama_kelas)), penilaian(*)`)
    .eq('tanggal', today)
    .order('created_at', { ascending: false });

  if (guru_id) {
    query = query.eq('penilaian.guru_id', guru_id);
  }

  const { data, error } = await query;
  if (error) return { error: error.message };
  return { data };
}

export async function deleteHafalan(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from('hafalan').delete().eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/guru');
  return { success: true };
}
