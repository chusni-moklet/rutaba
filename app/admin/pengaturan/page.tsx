import { createClient } from '@/lib/supabase/server';
import PengaturanForm from './PengaturanForm';

export default async function PengaturanPage() {
  const supabase = await createClient();
  const { data: settings } = await supabase
    .from('settings')
    .select('*')
    .eq('id', 'default')
    .single();

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="page-title">Pengaturan Sertifikat</h1>
        <p className="page-subtitle">Konfigurasi kop surat dan tanda tangan sertifikat</p>
      </div>
      <PengaturanForm initialSettings={settings} />
    </div>
  );
}
