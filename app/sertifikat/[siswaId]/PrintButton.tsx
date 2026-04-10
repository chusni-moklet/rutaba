'use client';

interface Props {
  namaSiswa: string;
  backUrl?: string;
}

export default function PrintButton({ namaSiswa, backUrl }: Props) {
  function handlePrint() {
    const originalTitle = document.title;
    document.title = `Laporan Hafalan - ${namaSiswa}`;
    window.print();
    document.title = originalTitle;
  }

  function handleBack() {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = backUrl ?? '/';
    }
  }

  return (
    <div className="no-print sticky top-0 z-50 flex items-center justify-between px-4 py-3 shadow-md"
      style={{ backgroundColor: '#0D47A1' }}>
      <button
        onClick={handleBack}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium"
        style={{ backgroundColor: '#1565C0', color: '#E0F7FA' }}
      >
        ← Kembali
      </button>
      <span className="text-xs font-medium truncate mx-3 max-w-[120px]" style={{ color: '#B3E5FC' }}>
        {namaSiswa}
      </span>
      <button
        onClick={handlePrint}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold"
        style={{ backgroundColor: '#00BCD4', color: '#0D47A1' }}
      >
        🖨️ <span className="hidden sm:inline">Download / </span>Print PDF
      </button>
    </div>
  );
}
