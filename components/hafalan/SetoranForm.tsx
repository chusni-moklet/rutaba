'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';
import { createHafalan } from '@/lib/actions/hafalan';
import { JUZ_LIST } from '@/lib/constants';
import { JUZ_DATA } from '@/lib/quran-data';
import type { Siswa } from '@/lib/types';

const schema = z.object({
  siswa_id: z.string().min(1, 'Pilih siswa'),
  juz: z.coerce.number().min(1).max(30),
  surah: z.string().min(1, 'Pilih surah'),
  surah_number: z.coerce.number().optional(),
  ayat_start: z.coerce.number().min(1),
  ayat_end: z.coerce.number().min(1),
  status: z.enum(['ziyadah', 'murajaah', 'tasmi']),
  tanggal: z.string().min(1),
  tajwid: z.coerce.number().min(1).max(5),
  makhraj: z.coerce.number().min(1).max(5),
  kelancaran: z.coerce.number().min(1).max(5),
  adab: z.coerce.number().min(1).max(5),
  catatan: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface SetoranFormProps {
  siswaList: Siswa[];
  onSuccess?: () => void;
}

export default function SetoranForm({ siswaList, onSuccess }: SetoranFormProps) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [selectedJuz, setSelectedJuz] = useState(1);
  const [selectedSurahIdx, setSelectedSurahIdx] = useState(0);

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      status: 'ziyadah',
      tanggal: new Date().toISOString().split('T')[0],
      tajwid: 3, makhraj: 3, kelancaran: 3, adab: 3,
      juz: 1,
    },
  });

  const watchedJuz = watch('juz');
  const watchedSurah = watch('surah');

  const surahDiJuz = JUZ_DATA[selectedJuz] ?? [];

  // Saat juz berubah → reset surah ke yang pertama
  useEffect(() => {
    const juzNum = Number(watchedJuz);
    setSelectedJuz(juzNum);
    setSelectedSurahIdx(0);
    const list = JUZ_DATA[juzNum] ?? [];
    if (list.length > 0) {
      const first = list[0];
      setValue('surah', first.surah_name);
      setValue('surah_number', first.surah_number);
      setValue('ayat_start', first.ayat_start);
      setValue('ayat_end', first.ayat_end);
    }
  }, [watchedJuz, setValue]);

  // Saat surah berubah → update ayat range
  useEffect(() => {
    const list = JUZ_DATA[selectedJuz] ?? [];
    const idx = list.findIndex(s => s.surah_name === watchedSurah);
    if (idx >= 0) {
      setSelectedSurahIdx(idx);
      setValue('surah_number', list[idx].surah_number);
      setValue('ayat_start', list[idx].ayat_start);
      setValue('ayat_end', list[idx].ayat_end);
    }
  }, [watchedSurah, selectedJuz, setValue]);

  const currentSurah = surahDiJuz[selectedSurahIdx];

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    setMessage(null);
    const result = await createHafalan(data);
    if (result.error) {
      setMessage({ type: 'error', text: result.error });
    } else {
      setMessage({ type: 'success', text: 'Setoran berhasil disimpan!' });
      reset();
      onSuccess?.();
    }
    setLoading(false);
  };

  const surahOptions = surahDiJuz.map(s => ({
    value: s.surah_name,
    label: `${s.surah_number}. ${s.surah_name} (ayat ${s.ayat_start}–${s.ayat_end})`,
  }));

  const scoreOptions = [1, 2, 3, 4, 5].map(n => ({
    value: n,
    label: `${n} — ${['Dhaif', 'Maqbul', 'Jayyid', 'Jayyid Jiddan', 'Mumtaz'][n - 1]}`,
  }));

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {message && (
        <div className={`p-3 rounded-lg text-sm ${message.type === 'success' ? 'bg-[#E0F7FA] text-[#0D47A1]' : 'bg-red-50 text-red-700'}`}>
          {message.text}
        </div>
      )}

      <Select
        label="Siswa"
        id="siswa_id"
        placeholder="Pilih siswa..."
        options={siswaList.map(s => ({ value: s.id, label: `${s.nama}${s.nis ? ` (${s.nis})` : ''}` }))}
        error={errors.siswa_id?.message}
        {...register('siswa_id')}
      />

      <div className="grid grid-cols-2 gap-4">
        <Select
          label="Juz"
          id="juz"
          options={JUZ_LIST.map(j => ({ value: j.number, label: j.name }))}
          error={errors.juz?.message}
          {...register('juz')}
        />
        <Select
          label="Jenis Setoran"
          id="status"
          options={[
            { value: 'ziyadah', label: 'Ziyadah (Hafalan Baru)' },
            { value: 'murajaah', label: 'Murajaah (Pengulangan)' },
            { value: 'tasmi', label: "Tasmi' (Ujian Hafalan)" },
          ]}
          {...register('status')}
        />
      </div>

      <Select
        label={`Surah dalam Juz ${selectedJuz}`}
        id="surah"
        options={surahOptions}
        error={errors.surah?.message}
        {...register('surah')}
      />

      {currentSurah && (
        <div className="p-3 rounded-lg text-xs" style={{ backgroundColor: '#E0F7FA', color: '#0D47A1' }}>
          <span className="font-semibold">{currentSurah.surah_name}</span>
          {' '}· Total {currentSurah.total_ayat} ayat
          · Dalam Juz {selectedJuz}: ayat {currentSurah.ayat_start}–{currentSurah.ayat_end}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Ayat Mulai"
          id="ayat_start"
          type="number"
          min={currentSurah?.ayat_start ?? 1}
          max={currentSurah?.ayat_end ?? 999}
          error={errors.ayat_start?.message}
          {...register('ayat_start')}
        />
        <Input
          label={`Ayat Selesai (max ${currentSurah?.ayat_end ?? ''})`}
          id="ayat_end"
          type="number"
          min={currentSurah?.ayat_start ?? 1}
          max={currentSurah?.ayat_end ?? 999}
          error={errors.ayat_end?.message}
          {...register('ayat_end')}
        />
      </div>

      <Input
        label="Tanggal"
        id="tanggal"
        type="date"
        error={errors.tanggal?.message}
        {...register('tanggal')}
      />

      <div className="border-t pt-4">
        <p className="text-sm font-medium text-gray-700 mb-3">Penilaian</p>
        <div className="grid grid-cols-2 gap-4">
          <Select label="Tajwid"     id="tajwid"     options={scoreOptions} {...register('tajwid')} />
          <Select label="Makhraj"    id="makhraj"    options={scoreOptions} {...register('makhraj')} />
          <Select label="Kelancaran" id="kelancaran" options={scoreOptions} {...register('kelancaran')} />
          <Select label="Adab"       id="adab"       options={scoreOptions} {...register('adab')} />
        </div>
      </div>

      <div>
        <label htmlFor="catatan" className="text-sm font-medium text-gray-700">Catatan (opsional)</label>
        <textarea
          id="catatan"
          rows={3}
          className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#00BCD4]"
          placeholder="Catatan untuk santri..."
          {...register('catatan')}
        />
      </div>

      <Button type="submit" loading={loading} className="w-full" size="lg">
        Simpan Setoran
      </Button>
    </form>
  );
}
