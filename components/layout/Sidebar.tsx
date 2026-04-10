'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/lib/types';
import {
  LayoutDashboard, BookOpen, Users, School, BarChart3,
  LogOut, BookMarked, Target, Star, Trophy, Search, X, UsersRound, Settings, UserCircle
} from 'lucide-react';
import { logout } from '@/lib/actions/auth';

interface NavItem {
  href: string;
  label: string;
  icon: React.ElementType;
  exact?: boolean;
}

const navByRole: Record<UserRole, NavItem[]> = {
  superadmin: [
    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
    { href: '/admin/superadmin', label: 'Super Admin', icon: Settings },
    { href: '/admin/leaderboard', label: 'Leaderboard', icon: Trophy },
    { href: '/admin/sekolah', label: 'Lembaga', icon: School },
    { href: '/admin/kelas', label: 'Kelas / Halaqah', icon: BookMarked },
    { href: '/admin/kelompok', label: 'Kelompok Tahfidz', icon: UsersRound },
    { href: '/admin/siswa', label: 'Santri', icon: Users },
    { href: '/admin/guru', label: 'Ustadz/Ustadzah', icon: Users },
    { href: '/admin/laporan', label: 'Laporan', icon: BarChart3 },
    { href: '/admin/pengaturan', label: 'Pengaturan', icon: Settings },
    { href: '/admin/profil', label: 'Profil & Password', icon: UserCircle },
  ],
  admin: [
    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
    { href: '/admin/leaderboard', label: 'Leaderboard', icon: Trophy },
    { href: '/admin/kelas', label: 'Kelas / Halaqah', icon: BookMarked },
    { href: '/admin/kelompok', label: 'Kelompok Tahfidz', icon: UsersRound },
    { href: '/admin/siswa', label: 'Santri', icon: Users },
    { href: '/admin/guru', label: 'Ustadz/Ustadzah', icon: Users },
    { href: '/admin/laporan', label: 'Laporan', icon: BarChart3 },
    { href: '/admin/pengaturan', label: 'Pengaturan', icon: Settings },
    { href: '/admin/profil', label: 'Profil & Password', icon: UserCircle },
  ],
  guru: [
    { href: '/guru', label: 'Dashboard', icon: LayoutDashboard, exact: true },
    { href: '/guru/leaderboard', label: 'Leaderboard', icon: Trophy },
    { href: '/guru/setoran', label: 'Input Setoran', icon: BookOpen },
    { href: '/guru/siswa', label: 'Daftar Santri', icon: Users },
    { href: '/guru/laporan', label: 'Laporan', icon: BarChart3 },
    { href: '/guru/profil', label: 'Profil & Password', icon: UserCircle },
  ],
  siswa: [
    { href: '/siswa', label: 'Dashboard', icon: LayoutDashboard, exact: true },
    { href: '/siswa/leaderboard', label: 'Leaderboard', icon: Trophy },
    { href: '/siswa/hafalan', label: 'Hafalan Saya', icon: BookOpen },
    { href: '/siswa/progress', label: 'Progress', icon: Target },
    { href: '/siswa/badge', label: 'Badge & Poin', icon: Star },
    { href: '/siswa/profil', label: 'Profil & Password', icon: UserCircle },
  ],
  orangtua: [
    { href: '/orangtua', label: 'Leaderboard', icon: Trophy, exact: true },
    { href: '/orangtua/cari-siswa', label: 'Cari Santri', icon: Search },
    { href: '/orangtua/laporan', label: 'Laporan', icon: BarChart3 },
  ],
};

const ROLE_LABELS: Record<string, string> = {
  superadmin: 'Super Admin',
  admin: 'Admin',
  guru: 'Ustadz/Ustadzah',
  siswa: 'Santri',
  orangtua: 'Orang Tua',
};

interface SidebarProps {
  role: UserRole;
  userName: string;
  onClose?: () => void;
}

export default function Sidebar({ role, userName, onClose }: SidebarProps) {
  const pathname = usePathname();
  const navItems = navByRole[role] ?? [];

  function isActive(item: NavItem) {
    if (item.exact) return pathname === item.href;
    return pathname === item.href || pathname.startsWith(item.href + '/');
  }

  return (
    <aside className="w-64 flex flex-col h-full" style={{ backgroundColor: '#0D47A1' }}>
      {/* Logo */}
      <div className="p-5 border-b border-[#1565C0] flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 border-2 border-[#00BCD4]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="Logo Rutaba" className="w-full h-full object-cover" />
          </div>
          <div className="min-w-0">
            <h1 className="font-bold text-xs leading-tight" style={{ color: '#00BCD4' }}>
              RUTABA SHOHIBUL QUR&apos;AN
            </h1>
            <p className="text-xs mt-0.5" style={{ color: '#B3E5FC' }}>Rumah Tahfidz Balita</p>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="lg:hidden p-1 rounded-lg hover:bg-[#1565C0] transition-colors flex-shrink-0 ml-2"
            aria-label="Tutup menu"
          >
            <X className="w-4 h-4 text-gray-400" />
          </button>
        )}
      </div>

      {/* Role badge */}
      <div className="px-5 py-3">
        <span className="text-xs px-2 py-1 rounded-full font-medium" style={{ backgroundColor: '#00BCD4', color: '#0D47A1' }}>
          {ROLE_LABELS[role] ?? role}
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 pb-4 space-y-1 overflow-y-auto">
        {navItems.map(item => {
          const active = isActive(item);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                active
                  ? 'text-[#0D47A1]'
                  : 'text-[#B3E5FC] hover:text-white hover:bg-[#1565C0]'
              )}
              style={active ? { backgroundColor: '#00BCD4' } : {}}
            >
              <item.icon className="w-4 h-4 flex-shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* User & Logout */}
      <div className="p-4 border-t border-[#1565C0]">
        <div className="flex items-center gap-3 px-3 py-2 mb-2">
          <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: '#00BCD4' }}>
            <span className="text-xs font-bold" style={{ color: '#0D47A1' }}>
              {userName.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate text-white">{userName}</p>
          </div>
        </div>
        <form action={logout}>
          <button
            type="submit"
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors hover:bg-red-900/30"
            style={{ color: '#B3E5FC' }}
          >
            <LogOut className="w-4 h-4" />
            Keluar
          </button>
        </form>
      </div>
    </aside>
  );
}
