import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Rutaba — Rumah Tahfidz Balita Shohibul Qur\'an',
  description: 'Platform monitoring hafalan Al-Quran Rumah Tahfidz Balita Rutaba Shohibul Qur\'an',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
