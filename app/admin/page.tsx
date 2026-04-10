import { getDashboardStats } from '@/lib/actions/admin';
import StatCard from '@/components/ui/StatCard';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Users, BookOpen, TrendingUp, Activity } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { createClient } from '@/lib/supabase/server';

export default async function AdminDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from('users').select('role').eq('id', user!.id).single();
  const isSuperAdmin = profile?.role === 'superadmin';

  const stats = await getDashboardStats();
  const today = new Date().toISOString().split('T')[0];
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

  // Filter login log — admin biasa tidak lihat data superadmin
  const logFilter = isSuperAdmin
    ? supabase.from('login_log').select('*').order('logged_in_at', { ascending: false }).limit(10)
    : supabase.from('login_log').select('*').neq('role', 'superadmin').order('logged_in_at', { ascending: false }).limit(10);

  const [setoranRes, loginTodayRes, loginWeekRes, loginLogsRes, loginByRoleRes] = await Promise.all([
    supabase.from('hafalan').select('*, siswa(nama), penilaian(tajwid,makhraj,kelancaran,adab)')
      .eq('tanggal', today).order('created_at', { ascending: false }).limit(5),

    // Login hari ini — admin tidak hitung superadmin
    isSuperAdmin
      ? supabase.from('login_log').select('id', { count: 'exact', head: true }).gte('logged_in_at', today)
      : supabase.from('login_log').select('id', { count: 'exact', head: true }).gte('logged_in_at', today).neq('role', 'superadmin'),

    isSuperAdmin
      ? supabase.from('login_log').select('id', { count: 'exact', head: true }).gte('logged_in_at', sevenDaysAgo)
      : supabase.from('login_log').select('id', { count: 'exact', head: true }).gte('logged_in_at', sevenDaysAgo).neq('role', 'superadmin'),

    logFilter,

    // Login per role hari ini
    isSuperAdmin
      ? supabase.from('login_log').select('role').gte('logged_in_at', today)
      : supabase.from('login_log').select('role').gte('logged_in_at', today).neq('role', 'superadmin'),
  ]);

  const recentHafalan = setoranRes.data ?? [];
  const loginToday = loginTodayRes.count ?? 0;
  const loginWeek = loginWeekRes.count ?? 0;
  const loginLogs = loginLogsRes.data ?? [];

  // Hitung per role — exclude superadmin untuk admin biasa
  const roleCount = (loginByRoleRes.data ?? []).reduce((acc: Record<string, number>, l) => {
    if (!isSuperAdmin && l.role === 'superadmin') return acc;
    acc[l.role] = (acc[l.role] ?? 0) + 1;
    return acc;
  }, {});

  function formatTime(dt: string) {
    return new Intl.DateTimeFormat('id-ID', {
      hour: '2-digit', minute: '2-digit', day: '2-digit', month: 'short',
    }).format(new Date(dt));
  }

  function getRoleBadge(role: string) {
    const map: Record<string, { label: string; bg: string; color: string }> = {
      superadmin: { label: 'Super Admin', bg: '#7c3aed', color: '#ffffff' },
      admin:      { label: 'Admin',       bg: '#0D47A1', color: '#ffffff' },
      guru:       { label: 'Ustadz/Ustadzah', bg: '#00BCD4', color: '#0D47A1' },
      siswa:      { label: 'Santri',      bg: '#E0F7FA', color: '#0D47A1' },
      orangtua:   { label: 'Ortu',        bg: '#dcfce7', color: '#166534' },
    };
    const s = map[role] ?? { label: role, bg: '#f3f4f6', color: '#374151' };
    return (
      <span className="text-xs px-2 py-0.5 rounded-full font-medium"
        style={{ backgroundColor: s.bg, color: s.color }}>
        {s.label}
      </span>
    );
  }

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="page-title">Dashboard {isSuperAdmin ? 'Super Admin' : 'Admin'}</h1>
        <p className="page-subtitle">Selamat datang di Rutaba Shohibul Qur&apos;an — {formatDate(new Date())}</p>
      </div>

      {/* Stats utama */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard title="Total Santri" value={stats.total_siswa} icon={Users} color="yellow" subtitle="Terdaftar aktif" />
        <StatCard title="Total Ustadz/Ustadzah" value={stats.total_guru} icon={Users} color="navy" subtitle="Pengajar aktif" />
        <StatCard title="Setoran Hari Ini" value={stats.total_setoran_hari_ini} icon={BookOpen} color="yellow" subtitle="Ziyadah & Murajaah" />
        <StatCard title="Setoran Minggu Ini" value={stats.total_setoran_minggu_ini} icon={TrendingUp} color="blue" subtitle="7 hari terakhir" />
      </div>

      {/* Stats kunjungan */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard title="Login Hari Ini" value={loginToday} icon={Activity} color="yellow" subtitle="Semua role" />
        <StatCard title="Login Minggu Ini" value={loginWeek} icon={Activity} color="navy" subtitle="7 hari terakhir" />
        {Object.entries(roleCount).map(([role, count]) => (
          <div key={role} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 text-center">
            <p className="text-2xl font-bold" style={{ color: '#0D47A1' }}>{count}</p>
            <p className="text-xs text-gray-500 mt-1 capitalize">Login {role} hari ini</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Setoran hari ini */}
        <Card>
          <CardHeader><CardTitle>Setoran Hari Ini</CardTitle></CardHeader>
          {recentHafalan.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left py-2 px-3 font-medium text-gray-600">Siswa</th>
                    <th className="text-left py-2 px-3 font-medium text-gray-600">Surah</th>
                    <th className="text-left py-2 px-3 font-medium text-gray-600">Jenis</th>
                  </tr>
                </thead>
                <tbody>
                  {recentHafalan.map((h: any) => (
                    <tr key={h.id} className="border-b border-gray-50">
                      <td className="py-2 px-3 font-medium">{h.siswa?.nama}</td>
                      <td className="py-2 px-3">{h.surah}</td>
                      <td className="py-2 px-3">
                        <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                          style={h.status === 'ziyadah'
                            ? { backgroundColor: '#00BCD4', color: '#0D47A1' }
                            : h.status === 'tasmi'
                            ? { backgroundColor: '#7c3aed', color: 'white' }
                            : { backgroundColor: '#0D47A1', color: '#E0F7FA' }}>
                          {h.status === 'ziyadah' ? 'Ziyadah' : h.status === 'tasmi' ? "Tasmi'" : 'Murajaah'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-400 text-sm text-center py-6">Belum ada setoran hari ini</p>
          )}
        </Card>

        {/* Kunjungan terbaru */}
        <Card>
          <CardHeader>
            <CardTitle>Kunjungan Terbaru</CardTitle>
            <span className="text-xs text-gray-400">{loginToday} login hari ini</span>
          </CardHeader>
          {loginLogs.length > 0 ? (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {loginLogs.map((log: any) => (
                <div key={log.id} className="flex items-center justify-between py-2 border-b border-gray-50">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                      style={{ backgroundColor: '#00BCD4', color: '#0D47A1' }}>
                      {(log.name || log.email || '?').charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{log.name || log.email}</p>
                      <p className="text-xs text-gray-400">{formatTime(log.logged_in_at)}</p>
                    </div>
                  </div>
                  <div className="flex-shrink-0 ml-2">{getRoleBadge(log.role)}</div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-sm text-center py-6">Belum ada data kunjungan</p>
          )}
        </Card>
      </div>
    </div>
  );
}
