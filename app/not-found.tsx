import Link from 'next/link';
import { BookOpen } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-[#fefdb0] rounded-2xl mb-4">
          <BookOpen className="w-8 h-8 text-[#1b2a4a]" />
        </div>
        <h1 className="text-4xl font-bold text-gray-900">404</h1>
        <p className="text-gray-500 mt-2">Halaman tidak ditemukan</p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center px-4 py-2 bg-[#fdf018] text-white rounded-lg hover:bg-[#d4c800] transition-colors text-sm"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}
