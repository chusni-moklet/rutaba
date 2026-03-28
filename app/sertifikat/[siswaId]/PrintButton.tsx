'use client';

interface Props {
  namaSiswa: string;
}

export default function PrintButton({ namaSiswa }: Props) {
  function handlePrint() {
    // Set judul dokumen agar nama file PDF sesuai
    const originalTitle = document.title;
    document.title = `Laporan Hafalan - ${namaSiswa}`;
    window.print();
    document.title = originalTitle;
  }

  return (
    <div className="no-print fixed top-4 right-4 z-50 flex gap-2">
      <button
        onClick={handlePrint}
        className="px-5 py-2 rounded-lg font-semibold text-sm shadow-lg"
        style={{ backgroundColor: '#fdf018', color: '#1b2a4a' }}
      >
        🖨️ Download / Print PDF
      </button>
      <button
        onClick={() => window.history.back()}
        className="px-4 py-2 rounded-lg text-sm bg-white border border-gray-300 text-gray-700 shadow"
      >
        ← Kembali
      </button>
    </div>
  );
}
