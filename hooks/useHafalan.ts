'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Hafalan } from '@/lib/types';

export function useHafalan(siswa_id: string) {
  const [hafalan, setHafalan] = useState<Hafalan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!siswa_id) return;
    const supabase = createClient();

    async function fetch() {
      const { data } = await supabase
        .from('hafalan')
        .select(`*, penilaian(*)`)
        .eq('siswa_id', siswa_id)
        .order('tanggal', { ascending: false });

      setHafalan(data ?? []);
      setLoading(false);
    }

    fetch();

    // Realtime subscription
    const channel = supabase
      .channel(`hafalan:${siswa_id}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'hafalan',
        filter: `siswa_id=eq.${siswa_id}`,
      }, () => fetch())
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [siswa_id]);

  return { hafalan, loading };
}
