export type UserRole = 'SPPG' | 'Korcam';

export interface AppUser {
  id: string;
  nama: string;
  email: string;
  role: UserRole;
  kecamatan: string;
  sppg_name?: string;
}

export interface BeneficiaryRecord {
  id: string;
  kecamatan: string;
  sppg_name: string;
  jenis_penerima: string;
  instansi: string;
  jumlah_penerima: number;
  created_by: string;
  created_at: any;
  updated_at: any;
}

export const BENEFICIARY_TYPES = [
  "Posyandu Balita",
  "Posyandu Busui",
  "Posyandu Bumil",
  "SD/MI 1-3",
  "SD/MI 4-6",
  "SMP/MTs",
  "SMA/SMK"
];

export const KECAMATAN_LIST = [
  "Beji", "Bojongsari", "Cilodong", "Cimanggis", "Cinere", "Cipayung", "Limo", "Pancoran Mas", "Sawangan", "Sukmajaya", "Tapos"
];
