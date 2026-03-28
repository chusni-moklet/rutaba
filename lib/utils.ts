import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date) {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric', month: 'long', year: 'numeric',
  }).format(new Date(date));
}

export function formatDateShort(date: string | Date) {
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit', month: '2-digit', year: 'numeric',
  }).format(new Date(date));
}

export function getAverageScore(tajwid: number, makhraj: number, kelancaran: number, adab: number) {
  return ((tajwid + makhraj + kelancaran + adab) / 4).toFixed(1);
}

export function getScoreColor(score: number) {
  if (score >= 4.5) return 'text-[#1b2a4a]';
  if (score >= 3.5) return 'text-blue-600';
  if (score >= 2.5) return 'text-yellow-600';
  return 'text-red-600';
}

export function getScoreLabel(score: number) {
  if (score >= 4.5) return 'Mumtaz';
  if (score >= 3.5) return 'Jayyid Jiddan';
  if (score >= 2.5) return 'Jayyid';
  if (score >= 1.5) return 'Maqbul';
  return 'Dhaif';
}

export function getProgressPercentage(totalAyat: number) {
  return Math.min((totalAyat / 6236) * 100, 100).toFixed(1);
}

export function getJuzProgress(juzCompleted: number) {
  return Math.min((juzCompleted / 30) * 100, 100).toFixed(1);
}

// Helper untuk label dan style status hafalan
export function getStatusLabel(status: string) {
  const map: Record<string, string> = {
    ziyadah: 'Ziyadah',
    murajaah: 'Murajaah',
    tasmi: "Tasmi'",
  };
  return map[status] ?? status;
}

export function getStatusStyle(status: string): React.CSSProperties {
  const map: Record<string, React.CSSProperties> = {
    ziyadah: { backgroundColor: '#fdf018', color: '#1b2a4a' },
    murajaah: { backgroundColor: '#1b2a4a', color: '#fdf018' },
    tasmi: { backgroundColor: '#7c3aed', color: '#ffffff' },
  };
  return map[status] ?? { backgroundColor: '#e5e7eb', color: '#374151' };
}
