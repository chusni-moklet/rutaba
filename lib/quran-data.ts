// Data lengkap pembagian Juz, Surah, dan Ayat Al-Quran
// Setiap entry = surah yang ada dalam juz tersebut beserta range ayatnya

export interface SurahInJuz {
  surah_number: number;
  surah_name: string;
  total_ayat: number; // total ayat surah
  ayat_start: number; // ayat mulai di juz ini
  ayat_end: number;   // ayat selesai di juz ini
}

export const JUZ_DATA: Record<number, SurahInJuz[]> = {
  1: [
    { surah_number: 1,  surah_name: 'Al-Fatihah',  total_ayat: 7,   ayat_start: 1,   ayat_end: 7 },
    { surah_number: 2,  surah_name: 'Al-Baqarah',  total_ayat: 286, ayat_start: 1,   ayat_end: 141 },
  ],
  2: [
    { surah_number: 2,  surah_name: 'Al-Baqarah',  total_ayat: 286, ayat_start: 142, ayat_end: 252 },
  ],
  3: [
    { surah_number: 2,  surah_name: 'Al-Baqarah',  total_ayat: 286, ayat_start: 253, ayat_end: 286 },
    { surah_number: 3,  surah_name: 'Ali Imran',   total_ayat: 200, ayat_start: 1,   ayat_end: 92 },
  ],
  4: [
    { surah_number: 3,  surah_name: 'Ali Imran',   total_ayat: 200, ayat_start: 93,  ayat_end: 200 },
    { surah_number: 4,  surah_name: 'An-Nisa',     total_ayat: 176, ayat_start: 1,   ayat_end: 23 },
  ],
  5: [
    { surah_number: 4,  surah_name: 'An-Nisa',     total_ayat: 176, ayat_start: 24,  ayat_end: 147 },
  ],
  6: [
    { surah_number: 4,  surah_name: 'An-Nisa',     total_ayat: 176, ayat_start: 148, ayat_end: 176 },
    { surah_number: 5,  surah_name: 'Al-Maidah',   total_ayat: 120, ayat_start: 1,   ayat_end: 81 },
  ],
  7: [
    { surah_number: 5,  surah_name: 'Al-Maidah',   total_ayat: 120, ayat_start: 82,  ayat_end: 120 },
    { surah_number: 6,  surah_name: 'Al-Anam',     total_ayat: 165, ayat_start: 1,   ayat_end: 110 },
  ],
  8: [
    { surah_number: 6,  surah_name: 'Al-Anam',     total_ayat: 165, ayat_start: 111, ayat_end: 165 },
    { surah_number: 7,  surah_name: 'Al-Araf',     total_ayat: 206, ayat_start: 1,   ayat_end: 87 },
  ],
  9: [
    { surah_number: 7,  surah_name: 'Al-Araf',     total_ayat: 206, ayat_start: 88,  ayat_end: 206 },
    { surah_number: 8,  surah_name: 'Al-Anfal',    total_ayat: 75,  ayat_start: 1,   ayat_end: 40 },
  ],
  10: [
    { surah_number: 8,  surah_name: 'Al-Anfal',    total_ayat: 75,  ayat_start: 41,  ayat_end: 75 },
    { surah_number: 9,  surah_name: 'At-Taubah',   total_ayat: 129, ayat_start: 1,   ayat_end: 92 },
  ],
  11: [
    { surah_number: 9,  surah_name: 'At-Taubah',   total_ayat: 129, ayat_start: 93,  ayat_end: 129 },
    { surah_number: 10, surah_name: 'Yunus',        total_ayat: 109, ayat_start: 1,   ayat_end: 109 },
    { surah_number: 11, surah_name: 'Hud',          total_ayat: 123, ayat_start: 1,   ayat_end: 5 },
  ],
  12: [
    { surah_number: 11, surah_name: 'Hud',          total_ayat: 123, ayat_start: 6,   ayat_end: 123 },
    { surah_number: 12, surah_name: 'Yusuf',        total_ayat: 111, ayat_start: 1,   ayat_end: 52 },
  ],
  13: [
    { surah_number: 12, surah_name: 'Yusuf',        total_ayat: 111, ayat_start: 53,  ayat_end: 111 },
    { surah_number: 13, surah_name: 'Ar-Rad',       total_ayat: 43,  ayat_start: 1,   ayat_end: 43 },
    { surah_number: 14, surah_name: 'Ibrahim',      total_ayat: 52,  ayat_start: 1,   ayat_end: 52 },
    { surah_number: 15, surah_name: 'Al-Hijr',      total_ayat: 99,  ayat_start: 1,   ayat_end: 1 },
  ],
  14: [
    { surah_number: 15, surah_name: 'Al-Hijr',      total_ayat: 99,  ayat_start: 2,   ayat_end: 99 },
    { surah_number: 16, surah_name: 'An-Nahl',      total_ayat: 128, ayat_start: 1,   ayat_end: 128 },
  ],
  15: [
    { surah_number: 17, surah_name: 'Al-Isra',      total_ayat: 111, ayat_start: 1,   ayat_end: 111 },
    { surah_number: 18, surah_name: 'Al-Kahf',      total_ayat: 110, ayat_start: 1,   ayat_end: 74 },
  ],
  16: [
    { surah_number: 18, surah_name: 'Al-Kahf',      total_ayat: 110, ayat_start: 75,  ayat_end: 110 },
    { surah_number: 19, surah_name: 'Maryam',       total_ayat: 98,  ayat_start: 1,   ayat_end: 98 },
    { surah_number: 20, surah_name: 'Ta-Ha',        total_ayat: 135, ayat_start: 1,   ayat_end: 135 },
  ],
  17: [
    { surah_number: 21, surah_name: 'Al-Anbiya',    total_ayat: 112, ayat_start: 1,   ayat_end: 112 },
    { surah_number: 22, surah_name: 'Al-Hajj',      total_ayat: 78,  ayat_start: 1,   ayat_end: 78 },
  ],
  18: [
    { surah_number: 23, surah_name: 'Al-Muminun',   total_ayat: 118, ayat_start: 1,   ayat_end: 118 },
    { surah_number: 24, surah_name: 'An-Nur',       total_ayat: 64,  ayat_start: 1,   ayat_end: 64 },
    { surah_number: 25, surah_name: 'Al-Furqan',    total_ayat: 77,  ayat_start: 1,   ayat_end: 20 },
  ],
  19: [
    { surah_number: 25, surah_name: 'Al-Furqan',    total_ayat: 77,  ayat_start: 21,  ayat_end: 77 },
    { surah_number: 26, surah_name: 'Asy-Syuara',   total_ayat: 227, ayat_start: 1,   ayat_end: 227 },
    { surah_number: 27, surah_name: 'An-Naml',      total_ayat: 93,  ayat_start: 1,   ayat_end: 55 },
  ],
  20: [
    { surah_number: 27, surah_name: 'An-Naml',      total_ayat: 93,  ayat_start: 56,  ayat_end: 93 },
    { surah_number: 28, surah_name: 'Al-Qasas',     total_ayat: 88,  ayat_start: 1,   ayat_end: 88 },
    { surah_number: 29, surah_name: 'Al-Ankabut',   total_ayat: 69,  ayat_start: 1,   ayat_end: 45 },
  ],
  21: [
    { surah_number: 29, surah_name: 'Al-Ankabut',   total_ayat: 69,  ayat_start: 46,  ayat_end: 69 },
    { surah_number: 30, surah_name: 'Ar-Rum',       total_ayat: 60,  ayat_start: 1,   ayat_end: 60 },
    { surah_number: 31, surah_name: 'Luqman',       total_ayat: 34,  ayat_start: 1,   ayat_end: 34 },
    { surah_number: 32, surah_name: 'As-Sajdah',    total_ayat: 30,  ayat_start: 1,   ayat_end: 30 },
    { surah_number: 33, surah_name: 'Al-Ahzab',     total_ayat: 73,  ayat_start: 1,   ayat_end: 30 },
  ],
  22: [
    { surah_number: 33, surah_name: 'Al-Ahzab',     total_ayat: 73,  ayat_start: 31,  ayat_end: 73 },
    { surah_number: 34, surah_name: 'Saba',         total_ayat: 54,  ayat_start: 1,   ayat_end: 54 },
    { surah_number: 35, surah_name: 'Fatir',        total_ayat: 45,  ayat_start: 1,   ayat_end: 45 },
    { surah_number: 36, surah_name: 'Yasin',        total_ayat: 83,  ayat_start: 1,   ayat_end: 27 },
  ],
  23: [
    { surah_number: 36, surah_name: 'Yasin',        total_ayat: 83,  ayat_start: 28,  ayat_end: 83 },
    { surah_number: 37, surah_name: 'As-Saffat',    total_ayat: 182, ayat_start: 1,   ayat_end: 182 },
    { surah_number: 38, surah_name: 'Sad',          total_ayat: 88,  ayat_start: 1,   ayat_end: 88 },
    { surah_number: 39, surah_name: 'Az-Zumar',     total_ayat: 75,  ayat_start: 1,   ayat_end: 31 },
  ],
  24: [
    { surah_number: 39, surah_name: 'Az-Zumar',     total_ayat: 75,  ayat_start: 32,  ayat_end: 75 },
    { surah_number: 40, surah_name: 'Ghafir',       total_ayat: 85,  ayat_start: 1,   ayat_end: 85 },
    { surah_number: 41, surah_name: 'Fussilat',     total_ayat: 54,  ayat_start: 1,   ayat_end: 46 },
  ],
  25: [
    { surah_number: 41, surah_name: 'Fussilat',     total_ayat: 54,  ayat_start: 47,  ayat_end: 54 },
    { surah_number: 42, surah_name: 'Asy-Syura',    total_ayat: 53,  ayat_start: 1,   ayat_end: 53 },
    { surah_number: 43, surah_name: 'Az-Zukhruf',   total_ayat: 89,  ayat_start: 1,   ayat_end: 89 },
    { surah_number: 44, surah_name: 'Ad-Dukhan',    total_ayat: 59,  ayat_start: 1,   ayat_end: 59 },
    { surah_number: 45, surah_name: 'Al-Jasiyah',   total_ayat: 37,  ayat_start: 1,   ayat_end: 37 },
  ],
  26: [
    { surah_number: 46, surah_name: 'Al-Ahqaf',     total_ayat: 35,  ayat_start: 1,   ayat_end: 35 },
    { surah_number: 47, surah_name: 'Muhammad',     total_ayat: 38,  ayat_start: 1,   ayat_end: 38 },
    { surah_number: 48, surah_name: 'Al-Fath',      total_ayat: 29,  ayat_start: 1,   ayat_end: 29 },
    { surah_number: 49, surah_name: 'Al-Hujurat',   total_ayat: 18,  ayat_start: 1,   ayat_end: 18 },
    { surah_number: 50, surah_name: 'Qaf',          total_ayat: 45,  ayat_start: 1,   ayat_end: 45 },
    { surah_number: 51, surah_name: 'Az-Zariyat',   total_ayat: 60,  ayat_start: 1,   ayat_end: 30 },
  ],
  27: [
    { surah_number: 51, surah_name: 'Az-Zariyat',   total_ayat: 60,  ayat_start: 31,  ayat_end: 60 },
    { surah_number: 52, surah_name: 'At-Tur',       total_ayat: 49,  ayat_start: 1,   ayat_end: 49 },
    { surah_number: 53, surah_name: 'An-Najm',      total_ayat: 62,  ayat_start: 1,   ayat_end: 62 },
    { surah_number: 54, surah_name: 'Al-Qamar',     total_ayat: 55,  ayat_start: 1,   ayat_end: 55 },
    { surah_number: 55, surah_name: 'Ar-Rahman',    total_ayat: 78,  ayat_start: 1,   ayat_end: 78 },
    { surah_number: 56, surah_name: 'Al-Waqiah',    total_ayat: 96,  ayat_start: 1,   ayat_end: 96 },
    { surah_number: 57, surah_name: 'Al-Hadid',     total_ayat: 29,  ayat_start: 1,   ayat_end: 29 },
  ],
  28: [
    { surah_number: 58, surah_name: 'Al-Mujadilah', total_ayat: 22,  ayat_start: 1,   ayat_end: 22 },
    { surah_number: 59, surah_name: 'Al-Hasyr',     total_ayat: 24,  ayat_start: 1,   ayat_end: 24 },
    { surah_number: 60, surah_name: 'Al-Mumtahanah',total_ayat: 13,  ayat_start: 1,   ayat_end: 13 },
    { surah_number: 61, surah_name: 'As-Saf',       total_ayat: 14,  ayat_start: 1,   ayat_end: 14 },
    { surah_number: 62, surah_name: 'Al-Jumuah',    total_ayat: 11,  ayat_start: 1,   ayat_end: 11 },
    { surah_number: 63, surah_name: 'Al-Munafiqun', total_ayat: 11,  ayat_start: 1,   ayat_end: 11 },
    { surah_number: 64, surah_name: 'At-Tagabun',   total_ayat: 18,  ayat_start: 1,   ayat_end: 18 },
    { surah_number: 65, surah_name: 'At-Talaq',     total_ayat: 12,  ayat_start: 1,   ayat_end: 12 },
    { surah_number: 66, surah_name: 'At-Tahrim',    total_ayat: 12,  ayat_start: 1,   ayat_end: 12 },
  ],
  29: [
    { surah_number: 67, surah_name: 'Al-Mulk',      total_ayat: 30,  ayat_start: 1,   ayat_end: 30 },
    { surah_number: 68, surah_name: 'Al-Qalam',     total_ayat: 52,  ayat_start: 1,   ayat_end: 52 },
    { surah_number: 69, surah_name: 'Al-Haqqah',    total_ayat: 52,  ayat_start: 1,   ayat_end: 52 },
    { surah_number: 70, surah_name: 'Al-Maarij',    total_ayat: 44,  ayat_start: 1,   ayat_end: 44 },
    { surah_number: 71, surah_name: 'Nuh',          total_ayat: 28,  ayat_start: 1,   ayat_end: 28 },
    { surah_number: 72, surah_name: 'Al-Jinn',      total_ayat: 28,  ayat_start: 1,   ayat_end: 28 },
    { surah_number: 73, surah_name: 'Al-Muzzammil', total_ayat: 20,  ayat_start: 1,   ayat_end: 20 },
    { surah_number: 74, surah_name: 'Al-Muddassir', total_ayat: 56,  ayat_start: 1,   ayat_end: 56 },
    { surah_number: 75, surah_name: 'Al-Qiyamah',   total_ayat: 40,  ayat_start: 1,   ayat_end: 40 },
    { surah_number: 76, surah_name: 'Al-Insan',     total_ayat: 31,  ayat_start: 1,   ayat_end: 31 },
    { surah_number: 77, surah_name: 'Al-Mursalat',  total_ayat: 50,  ayat_start: 1,   ayat_end: 50 },
  ],
  30: [
    { surah_number: 78,  surah_name: 'An-Naba',     total_ayat: 40,  ayat_start: 1,   ayat_end: 40 },
    { surah_number: 79,  surah_name: 'An-Naziat',   total_ayat: 46,  ayat_start: 1,   ayat_end: 46 },
    { surah_number: 80,  surah_name: 'Abasa',       total_ayat: 42,  ayat_start: 1,   ayat_end: 42 },
    { surah_number: 81,  surah_name: 'At-Takwir',   total_ayat: 29,  ayat_start: 1,   ayat_end: 29 },
    { surah_number: 82,  surah_name: 'Al-Infitar',  total_ayat: 19,  ayat_start: 1,   ayat_end: 19 },
    { surah_number: 83,  surah_name: 'Al-Mutaffifin',total_ayat: 36, ayat_start: 1,   ayat_end: 36 },
    { surah_number: 84,  surah_name: 'Al-Inshiqaq', total_ayat: 25,  ayat_start: 1,   ayat_end: 25 },
    { surah_number: 85,  surah_name: 'Al-Buruj',    total_ayat: 22,  ayat_start: 1,   ayat_end: 22 },
    { surah_number: 86,  surah_name: 'At-Tariq',    total_ayat: 17,  ayat_start: 1,   ayat_end: 17 },
    { surah_number: 87,  surah_name: 'Al-Ala',      total_ayat: 19,  ayat_start: 1,   ayat_end: 19 },
    { surah_number: 88,  surah_name: 'Al-Ghasyiyah',total_ayat: 26,  ayat_start: 1,   ayat_end: 26 },
    { surah_number: 89,  surah_name: 'Al-Fajr',     total_ayat: 30,  ayat_start: 1,   ayat_end: 30 },
    { surah_number: 90,  surah_name: 'Al-Balad',    total_ayat: 20,  ayat_start: 1,   ayat_end: 20 },
    { surah_number: 91,  surah_name: 'Asy-Syams',   total_ayat: 15,  ayat_start: 1,   ayat_end: 15 },
    { surah_number: 92,  surah_name: 'Al-Lail',     total_ayat: 21,  ayat_start: 1,   ayat_end: 21 },
    { surah_number: 93,  surah_name: 'Ad-Duha',     total_ayat: 11,  ayat_start: 1,   ayat_end: 11 },
    { surah_number: 94,  surah_name: 'Al-Insyirah', total_ayat: 8,   ayat_start: 1,   ayat_end: 8 },
    { surah_number: 95,  surah_name: 'At-Tin',      total_ayat: 8,   ayat_start: 1,   ayat_end: 8 },
    { surah_number: 96,  surah_name: 'Al-Alaq',     total_ayat: 19,  ayat_start: 1,   ayat_end: 19 },
    { surah_number: 97,  surah_name: 'Al-Qadr',     total_ayat: 5,   ayat_start: 1,   ayat_end: 5 },
    { surah_number: 98,  surah_name: 'Al-Bayyinah', total_ayat: 8,   ayat_start: 1,   ayat_end: 8 },
    { surah_number: 99,  surah_name: 'Az-Zalzalah', total_ayat: 8,   ayat_start: 1,   ayat_end: 8 },
    { surah_number: 100, surah_name: 'Al-Adiyat',   total_ayat: 11,  ayat_start: 1,   ayat_end: 11 },
    { surah_number: 101, surah_name: 'Al-Qariah',   total_ayat: 11,  ayat_start: 1,   ayat_end: 11 },
    { surah_number: 102, surah_name: 'At-Takasur',  total_ayat: 8,   ayat_start: 1,   ayat_end: 8 },
    { surah_number: 103, surah_name: 'Al-Asr',      total_ayat: 3,   ayat_start: 1,   ayat_end: 3 },
    { surah_number: 104, surah_name: 'Al-Humazah',  total_ayat: 9,   ayat_start: 1,   ayat_end: 9 },
    { surah_number: 105, surah_name: 'Al-Fil',      total_ayat: 5,   ayat_start: 1,   ayat_end: 5 },
    { surah_number: 106, surah_name: 'Quraisy',     total_ayat: 4,   ayat_start: 1,   ayat_end: 4 },
    { surah_number: 107, surah_name: 'Al-Maun',     total_ayat: 7,   ayat_start: 1,   ayat_end: 7 },
    { surah_number: 108, surah_name: 'Al-Kausar',   total_ayat: 3,   ayat_start: 1,   ayat_end: 3 },
    { surah_number: 109, surah_name: 'Al-Kafirun',  total_ayat: 6,   ayat_start: 1,   ayat_end: 6 },
    { surah_number: 110, surah_name: 'An-Nasr',     total_ayat: 3,   ayat_start: 1,   ayat_end: 3 },
    { surah_number: 111, surah_name: 'Al-Masad',    total_ayat: 5,   ayat_start: 1,   ayat_end: 5 },
    { surah_number: 112, surah_name: 'Al-Ikhlas',   total_ayat: 4,   ayat_start: 1,   ayat_end: 4 },
    { surah_number: 113, surah_name: 'Al-Falaq',    total_ayat: 5,   ayat_start: 1,   ayat_end: 5 },
    { surah_number: 114, surah_name: 'An-Nas',      total_ayat: 6,   ayat_start: 1,   ayat_end: 6 },
  ],
};
