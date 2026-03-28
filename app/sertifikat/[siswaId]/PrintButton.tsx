'use client';

interface Props {
  namaSiswa: string;
}

export default function PrintButton({ namaSiswa }: Props) {
  function handlePrint() {
    const originalTitle = document.title;
    document.title = `Laporan Hafalan - ${namaSiswa}`;
    window.print();
    document.title = originalTitle;
  }

  return (
    <div className="no-print sticky top-0 z-50 flex items-center justify-between px-4 py-3 shadow-md"
      style={{ backgroundColor: '#1b2a4a' }}>
      <button
        onClick={() => window.history.back()}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium"
        style={{ backgroundColor: '#2C3E6B', color: '#fdf018' }}
      >
        ← Kembali
      </button>
      <span className="text-xs font-medium truncate mx-3" style={{ color: '#8FA3C8' }}>
        {namaSiswa}
      </span>
      <button
        onClick={handlePrint}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold"
        style={{ backgroundColor: '#fdf018', color: '#1b2a4a' }}
      >
        🖨️ <span className="hidden sm:inline">Download / </span>Print PDF
      </button>
    </div>
  );
}
