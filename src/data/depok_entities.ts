import { CSV_SCHOOLS_DATA } from './schools_csv_data';

export const DEPOK_ENTITIES = [
  // CSV Data provided by user
  ...CSV_SCHOOLS_DATA.map(s => ({ name: s.nama, type: 'Sekolah' })),

  // Sekolah Dasar Negeri (Real Examples from Search)
  "SD Negeri 1 Depok", "SD Negeri 2 Depok", "SD Negeri 3 Depok", "SD Negeri 4 Depok", "SD Negeri 5 Depok",
  "SD Negeri Depok Baru 1", "SD Negeri Depok Baru 2", "SD Negeri Depok Baru 3",
  "SD Negeri Beji 1", "SD Negeri Beji 2", "SD Negeri Beji 3", "SD Negeri Beji 4",
  "SD Negeri Pondok Cina 1", "SD Negeri Pondok Cina 2", "SD Negeri Pondok Cina 3",
  "SD Negeri Sukmajaya 1", "SD Negeri Sukmajaya 2", "SD Negeri Sukmajaya 3",
  "SD Negeri Pancoran Mas 1", "SD Negeri Pancoran Mas 2", "SD Negeri Pancoran Mas 3",
  "SD Negeri Rangkapan Jaya", "SD Negeri Sawangan 1", "SD Negeri Limo 1",
  
  // SMP Negeri (Real Examples)
  "SMP Negeri 1 Depok", "SMP Negeri 2 Depok", "SMP Negeri 3 Depok", "SMP Negeri 4 Depok", "SMP Negeri 5 Depok",
  "SMP Negeri 6 Depok", "SMP Negeri 7 Depok", "SMP Negeri 8 Depok", "SMP Negeri 9 Depok", "SMP Negeri 10 Depok",
  "SMP Negeri 11 Depok", "SMP Negeri 12 Depok", "SMP Negeri 13 Depok", "SMP Negeri 14 Depok",
  
  // SMA & SMK Negeri (Real Examples)
  "SMA Negeri 1 Depok", "SMA Negeri 2 Depok", "SMA Negeri 3 Depok", "SMA Negeri 4 Depok", "SMA Negeri 5 Depok",
  "SMA Negeri 6 Depok", "SMA Negeri 7 Depok", "SMA Negeri 8 Depok", "SMA Negeri 9 Depok",
  "SMK Negeri 1 Depok", "SMK Negeri 2 Depok", "SMK Negeri 3 Depok", "SMK Negeri 4 Depok",

  // Sekolah Swasta Populer
  { name: "SDIT Nurul Fikri", type: 'Sekolah Swasta' },
  { name: "SMPIT Nurul Fikri", type: 'Sekolah Swasta' },
  { name: "SMAIT Nurul Fikri", type: 'Sekolah Swasta' },
  { name: "SD Lazuardi Al-Falah", type: 'Sekolah Swasta' },
  { name: "Global Islamic School 2 Depok", type: 'Sekolah Swasta' },
  { name: "Sekolah Alam Depok", type: 'Sekolah Swasta' },
  { name: "SD Katolik Mardi Yuana", type: 'Sekolah Swasta' },
  { name: "SMP Katolik Mardi Yuana", type: 'Sekolah Swasta' },
  { name: "Sekolah Pribadi Depok", type: 'Sekolah Swasta' },
  
  // Posyandu (Contoh pola penamaan)
  ...Array.from({ length: 20 }, (_, i) => ({ name: `Posyandu Teratai ${i + 1}`, type: 'Posyandu' })),
  ...Array.from({ length: 20 }, (_, i) => ({ name: `Posyandu Mawar ${i + 1}`, type: 'Posyandu' })),
  ...Array.from({ length: 20 }, (_, i) => ({ name: `Posyandu Melati ${i + 1}`, type: 'Posyandu' })),
  ...Array.from({ length: 20 }, (_, i) => ({ name: `Posyandu Anggrek ${i + 1}`, type: 'Posyandu' })),
].map(item => typeof item === 'string' ? { name: item, type: 'Lainnya' } : item);

export const ALL_INSTANSI = DEPOK_ENTITIES.map(e => e.name).sort();
