import React, { useEffect, useState, useRef } from 'react';
import { X, Save, AlertCircle, Search, ChevronDown, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { BENEFICIARY_TYPES } from '../../types';
import { DEPOK_ENTITIES } from '../../data/depok_entities';
import { CSV_SCHOOLS_DATA } from '../../data/schools_csv_data';
import { cn } from '../../lib/utils';
import { searchSchools, SchoolData } from '../../services/apiService';

interface BeneficiaryFormProps {
  initialData?: any;
  onClose: () => void;
  onSave: (data: any) => Promise<void>;
}

export default function BeneficiaryForm({ initialData, onClose, onSave }: BeneficiaryFormProps) {
  const [instansi, setInstansi] = useState(initialData?.instansi || '');
  const [jenis, setJenis] = useState(initialData?.jenis_penerima || BENEFICIARY_TYPES[0]);
  const [jumlah, setJumlah] = useState(initialData?.jumlah_penerima || '');
  const [loading, setLoading] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [apiResults, setApiResults] = useState<SchoolData[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Combine local and API results, deduplicate
  const combinedResults: SchoolData[] = [
    ...CSV_SCHOOLS_DATA.filter(s => s.nama.toLowerCase().includes(searchTerm.toLowerCase())),
    ...apiResults
  ].filter((v, i, a) => a.findIndex(t => (t.npsn === v.npsn && t.npsn !== '') || (t.nama === v.nama)) === i).slice(0, 50);

  // Fallback for names in DEPOK_ENTITIES that are not in CSV (like Posyandu)
  const legacyEntities = DEPOK_ENTITIES
    .filter(e => e.name.toLowerCase().includes(searchTerm.toLowerCase()))
    .filter(e => !combinedResults.find(r => r.nama === e.name))
    .map(e => ({ nama: e.name, npsn: '', alamat: '', kab_kota: 'KOTA DEPOK', propinsi: 'JAWA BARAT' }));

  const allResults = [...combinedResults, ...legacyEntities].slice(0, 50);

  const showManualOption = searchTerm.length > 0 && !allResults.find(r => r.nama.toLowerCase() === searchTerm.toLowerCase());

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!searchTerm || searchTerm.length < 3) {
      setApiResults([]);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setIsSearching(true);
      try {
        const schools = await searchSchools(searchTerm);
        // Filter for Depok if the API provides kab_kota.
        const depokSchools = schools
          .filter(s => !s.kab_kota || s.kab_kota.toUpperCase().includes('DEPOK'));
        setApiResults(depokSchools);
      } catch (err) {
        console.error('Search failed:', err);
      } finally {
        setIsSearching(false);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await onSave({
      instansi,
      jenis_penerima: jenis,
      jumlah_penerima: Number(jumlah)
    });
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
      />
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden"
      >
        <div className="p-6 border-b border-slate-50 flex items-center justify-between bg-white">
          <h2 className="text-xl font-black text-slate-800 tracking-tight">
            {initialData ? 'Edit Data' : 'Tambah Baru'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="space-y-2 relative" ref={dropdownRef}>
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Nama Instansi / Sekolah / Posyandu</label>
            <div className="relative">
              <input 
                type="text" 
                required
                placeholder="Cari atau pilih instansi..."
                value={isDropdownOpen ? searchTerm : instansi}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  if (!isDropdownOpen) setIsDropdownOpen(true);
                }}
                onFocus={() => {
                  setIsDropdownOpen(true);
                  if (!isDropdownOpen) setSearchTerm('');
                }}
                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-brand-gold transition-all font-bold text-slate-700 pr-12"
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
                {isSearching && <Loader2 size={16} className="animate-spin text-brand-gold" />}
                <ChevronDown size={20} className={cn("transition-transform text-slate-400", isDropdownOpen && "rotate-180")} />
              </div>
            </div>

            <AnimatePresence>
              {isDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute left-0 right-0 top-full mt-2 bg-white border border-slate-100 rounded-2xl shadow-xl z-10 max-h-60 overflow-y-auto overflow-x-hidden py-2"
                >
                  {showManualOption && (
                    <button
                      type="button"
                      onClick={() => {
                        setInstansi(searchTerm);
                        setIsDropdownOpen(false);
                      }}
                      className="w-full text-left px-5 py-3 hover:bg-slate-50 transition-colors text-sm font-bold border-b border-slate-50 text-brand-gold bg-brand-gold/5 flex items-center gap-2"
                    >
                      <Save size={14} />
                      Gunakan "{searchTerm}" (Input Manual)
                    </button>
                  )}
                  {allResults.length > 0 ? (
                    allResults.map((s) => (
                      <button
                        key={`${s.npsn}-${s.nama}`}
                        type="button"
                        onClick={() => {
                          setInstansi(s.nama);
                          setSearchTerm(s.nama);
                          setIsDropdownOpen(false);
                        }}
                        className={cn(
                          "w-full text-left px-5 py-3 hover:bg-slate-50 transition-colors border-b border-slate-50 last:border-0",
                          instansi === s.nama ? "bg-brand-gold/5" : ""
                        )}
                      >
                        <div className={cn("text-sm font-bold", instansi === s.nama ? "text-brand-gold" : "text-slate-700")}>
                          {s.nama}
                        </div>
                        {s.alamat && (
                          <div className="text-[10px] text-slate-400 font-medium line-clamp-1 mt-0.5">
                            {s.alamat}
                          </div>
                        )}
                        {s.npsn && (
                          <div className="text-[9px] text-slate-300 font-bold uppercase tracking-tighter">
                            NPSN: {s.npsn}
                          </div>
                        )}
                      </button>
                    ))
                  ) : !showManualOption && (
                    <div className="px-5 py-3 text-xs font-bold text-slate-400 uppercase tracking-widest text-center">
                      Data tidak ditemukan
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Kategori Penerima</label>
            <select 
              value={jenis}
              onChange={(e) => setJenis(e.target.value)}
              className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-brand-gold appearance-none font-bold text-slate-600"
            >
              {BENEFICIARY_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Jumlah Pack / Penerima</label>
            <input 
              type="number" 
              required
              min="1"
              placeholder="0"
              value={jumlah}
              onChange={(e) => setJumlah(e.target.value)}
              className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-brand-gold transition-all font-black text-2xl text-brand-navy"
            />
          </div>

          <div className="bg-brand-gold/10 p-4 rounded-2xl flex gap-3 items-start border border-brand-gold/20">
            <AlertCircle className="text-brand-gold shrink-0 mt-0.5" size={18} />
            <p className="text-[10px] text-brand-navy font-bold leading-relaxed uppercase tracking-wide">
              Pastikan data akurat dengan laporan fisik untuk sinkronisasi.
            </p>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-4 bg-brand-navy hover:bg-slate-900 text-white font-black rounded-2xl shadow-lg shadow-black/10 flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50 uppercase tracking-widest text-sm"
          >
            <Save size={18} />
            {loading ? 'Processing...' : 'Konfirmasi & Simpan'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
