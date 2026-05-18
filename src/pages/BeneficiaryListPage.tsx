import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  Download, 
  Plus, 
  MoreVertical, 
  Edit2, 
  Trash2, 
  ChevronLeft, 
  ChevronRight,
  FileSpreadsheet,
  FileText
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useBeneficiaries } from '../hooks/useBeneficiaries';
import { BENEFICIARY_TYPES } from '../types';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { motion, AnimatePresence } from 'motion/react';
import BeneficiaryForm from '../components/forms/BeneficiaryForm';

export default function BeneficiaryListPage() {
  const { profile } = useAuth();
  const { data, loading, deleteRecord, addRecord, updateRecord } = useBeneficiaries(profile);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<any>(null);

  const filteredData = useMemo(() => {
    return data.filter(item => {
      const matchesSearch = item.instansi.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           item.sppg_name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFilter = filterType === 'All' || item.jenis_penerima === filterType;
      return matchesSearch && matchesFilter;
    });
  }, [data, searchTerm, filterType]);

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(filteredData.map(item => ({
      Instansi: item.instansi,
      "Jenis Penerima": item.jenis_penerima,
      "Jumlah": item.jumlah_penerima,
      "SPPG": item.sppg_name,
      "Kecamatan": item.kecamatan
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Data");
    XLSX.writeFile(wb, `Data_Penerima_${profile?.kecamatan}.xlsx`);
  };

  const exportPDF = () => {
    const doc = new jsPDF() as any;
    doc.text(`Data Penerima Manfaat - ${profile?.kecamatan}`, 14, 15);
    doc.autoTable({
      startY: 20,
      head: [['Instansi', 'Kategori', 'Jumlah', 'SPPG']],
      body: filteredData.map(item => [item.instansi, item.jenis_penerima, item.jumlah_penerima, item.sppg_name]),
    });
    doc.save(`Data_Penerima_${profile?.kecamatan}.pdf`);
  };

  const handleEdit = (record: any) => {
    setEditingRecord(record);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Hapus data ini?')) {
      await deleteRecord(id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Data Penerima Manfaat</h1>
          <p className="text-slate-500">Kelola informasi penerima manfaat program SPPG</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center bg-white rounded-full shadow-sm border border-slate-200 p-1">
            <button 
              onClick={exportExcel}
              className="p-2 hover:bg-slate-50 text-brand-navy rounded-full transition-colors"
              title="Export Excel"
            >
              <FileSpreadsheet size={20} />
            </button>
            <button 
              onClick={exportPDF}
              className="p-2 hover:bg-slate-50 text-red-500 rounded-full transition-colors"
              title="Export PDF"
            >
              <FileText size={20} />
            </button>
          </div>
          {profile?.role === 'SPPG' && (
            <button 
              onClick={() => { setEditingRecord(null); setIsFormOpen(true); }}
              className="bg-brand-navy hover:bg-slate-900 text-white px-6 py-2.5 rounded-full font-bold shadow-lg shadow-black/10 flex items-center gap-2 transition-all active:scale-95 text-sm"
            >
              <Plus size={18} />
              <span>Tambah Data</span>
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {/* Table Filters */}
        <div className="p-4 px-6 border-b border-slate-50 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-4 top-2.5 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder="Cari data..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-2 bg-slate-100 border-none rounded-full text-sm focus:ring-2 focus:ring-brand-gold outline-none transition-all"
            />
          </div>
          <div className="flex items-center gap-3 w-full md:w-auto">
            <select 
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider outline-none w-full md:w-48 appearance-none"
            >
              <option value="All">Semua Kategori</option>
              {BENEFICIARY_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
            </select>
          </div>
        </div>

        {/* Table Container */}
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 font-bold uppercase tracking-wider text-[10px] text-slate-400">
                <th className="px-6 py-3">Instansi</th>
                <th className="px-6 py-3">Kategori</th>
                <th className="px-6 py-3 text-center">Jumlah</th>
                <th className="px-6 py-3">SPPG Penanggung Jawab</th>
                <th className="px-6 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-xs">
              {filteredData.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-6 py-4">
                    <p className="font-bold text-slate-800">{item.instansi}</p>
                    <p className="text-[10px] text-slate-400 font-medium tracking-tight uppercase">{item.kecamatan}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 bg-blue-50 text-blue-700 text-[10px] font-bold uppercase rounded-full">
                      {item.jenis_penerima}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="font-black text-slate-900 text-sm">{item.jumlah_penerima}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                       <div className="w-2 h-2 rounded-full bg-brand-gold"></div>
                       <p className="font-medium text-slate-600">{item.sppg_name}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {profile?.role === 'SPPG' && (
                        <>
                          <button 
                            onClick={() => handleEdit(item)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button 
                            onClick={() => handleDelete(item.id)}
                            className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filteredData.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-20 text-center">
                    <p className="text-slate-400 italic">Tidak ada data ditemukan</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Dummy */}
        <div className="p-4 px-6 border-t border-slate-50 flex items-center justify-between bg-slate-50/30">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tampil {filteredData.length} data</p>
          <div className="flex items-center gap-1">
            <button className="p-1.5 text-slate-400 hover:bg-white rounded border border-slate-200 disabled:opacity-30" disabled><ChevronLeft size={16} /></button>
            <button className="w-7 h-7 flex items-center justify-center bg-brand-navy text-white rounded font-bold text-[10px]">1</button>
            <button className="p-1.5 text-slate-400 hover:bg-white rounded border border-slate-200 disabled:opacity-30" disabled><ChevronRight size={16} /></button>
          </div>
        </div>
      </div>

      {/* Form Modal */}
      <AnimatePresence>
        {isFormOpen && (
          <BeneficiaryForm 
            initialData={editingRecord}
            onClose={() => setIsFormOpen(false)}
            onSave={async (val) => {
              if (editingRecord) {
                await updateRecord(editingRecord.id, val);
              } else {
                await addRecord({ ...val, kecamatan: profile!.kecamatan, sppg_name: profile!.sppg_name! });
              }
              setIsFormOpen(false);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
