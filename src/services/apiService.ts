import { CSV_SCHOOLS_DATA } from '../data/schools_csv_data';

export interface SchoolData {
  npsn: string;
  nama: string;
  alamat: string;
  kab_kota: string;
  propinsi: string;
  bentuk?: string;
}

export async function fetchSchoolsInDepok(): Promise<SchoolData[]> {
  try {
    const response = await fetch('/api/schools/search?kab_kota=KOTA%20DEPOK');
    if (!response.ok) throw new Error('API request failed');
    const data = await response.json();
    const apiSchools = Array.isArray(data) ? data : (data.data || []);
    
    // Combine with local data
    const combined = [...CSV_SCHOOLS_DATA, ...apiSchools];
    // Deduplicate by NPSN if available
    const seen = new Set();
    return combined.filter(s => {
      const id = s.npsn || s.nama;
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    });
  } catch (error) {
    console.error('Error fetching schools:', error);
    return CSV_SCHOOLS_DATA; // Return local data if API fails
  }
}

export async function searchSchools(query: string): Promise<SchoolData[]> {
  const searchQuery = query.toLowerCase();
  const localResults = CSV_SCHOOLS_DATA.filter(s => 
    s.nama.toLowerCase().includes(searchQuery) || 
    s.npsn.toLowerCase().includes(searchQuery) ||
    s.alamat.toLowerCase().includes(searchQuery)
  );

  try {
    const response = await fetch(`/api/schools/search?nama=${encodeURIComponent(query)}`);
    if (!response.ok) throw new Error('API request failed');
    const data = await response.json();
    const apiSchools = Array.isArray(data) ? data : (data.data || []);
    
    const combined = [...localResults, ...apiSchools];
    const seen = new Set();
    return combined.filter(s => {
      const id = s.npsn || s.nama;
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    });
  } catch (error) {
    console.error('Error searching schools:', error);
    return localResults;
  }
}
