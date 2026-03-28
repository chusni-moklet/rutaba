export type UserRole = 'superadmin' | 'admin' | 'guru' | 'siswa' | 'orangtua';
export type HafalanStatus = 'ziyadah' | 'murajaah' | 'tasmi';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar_url?: string;
  created_at: string;
}

export interface Sekolah {
  id: string;
  nama_sekolah: string;
  alamat?: string;
  created_at: string;
}

export interface Kelas {
  id: string;
  nama_kelas: string;
  sekolah_id: string;
  guru_id?: string;
  created_at: string;
  sekolah?: Sekolah;
  guru?: User;
}

export interface Siswa {
  id: string;
  user_id: string;
  kelas_id?: string;
  nama: string;
  nis?: string;
  orangtua_id?: string;
  tanggal_lahir?: string;
  created_at: string;
  kelas?: Kelas;
  user?: User;
  orangtua?: User;
}

export interface Hafalan {
  id: string;
  siswa_id: string;
  juz: number;
  surah: string;
  surah_number?: number;
  ayat_start: number;
  ayat_end: number;
  status: HafalanStatus;
  tanggal: string;
  created_at: string;
  siswa?: Siswa;
  penilaian?: Penilaian;
}

export interface Penilaian {
  id: string;
  hafalan_id: string;
  tajwid: number;
  makhraj: number;
  kelancaran: number;
  adab: number;
  catatan?: string;
  guru_id: string;
  created_at: string;
  guru?: User;
  hafalan?: Hafalan;
}

export interface Target {
  id: string;
  siswa_id: string;
  target_juz: number;
  target_per_minggu: number;
  created_at: string;
}

export interface MurajaahLog {
  id: string;
  siswa_id: string;
  hafalan_id?: string;
  tanggal: string;
  created_at: string;
}

export interface Badge {
  id: string;
  siswa_id: string;
  nama: string;
  deskripsi?: string;
  icon?: string;
  earned_at: string;
}

export interface Poin {
  id: string;
  siswa_id: string;
  jumlah: number;
  keterangan?: string;
  created_at: string;
}

// Dashboard stats types
export interface SiswaProgress {
  siswa: Siswa;
  total_hafalan: number;
  total_ayat: number;
  total_juz_selesai: number;
  poin_total: number;
  badges: Badge[];
  target?: Target;
  last_setoran?: Hafalan;
}

export interface DashboardStats {
  total_siswa: number;
  total_guru: number;
  total_setoran_hari_ini: number;
  total_setoran_minggu_ini: number;
}
