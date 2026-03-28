import CariSiswaClient from './CariSiswaClient';

export default function CariSiswaPage() {
  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="page-title">Cari Progress Siswa</h1>
        <p className="page-subtitle">Ketik nama siswa untuk melihat progress hafalannya</p>
      </div>
      <CariSiswaClient />
    </div>
  );
}
