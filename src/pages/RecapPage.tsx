import React, { useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useBeneficiaries } from '../hooks/useBeneficiaries';
import { BENEFICIARY_TYPES } from '../types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend 
} from 'recharts';

export default function RecapPage() {
  const { profile } = useAuth();
  const { data, loading } = useBeneficiaries(profile);

  const sppgRecap = useMemo(() => {
    const map = new Map();
    data.forEach(item => {
      if (!map.has(item.sppg_name)) {
        map.set(item.sppg_name, { name: item.sppg_name, total: 0, items: 0 });
      }
      const existing = map.get(item.sppg_name);
      existing.total += item.jumlah_penerima;
      existing.items += 1;
    });
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [data]);

  const typeRecap = useMemo(() => {
    return BENEFICIARY_TYPES.map(type => ({
      name: type,
      total: data.filter(item => item.jenis_penerima === type).reduce((sum, item) => sum + item.jumlah_penerima, 0)
    }));
  }, [data]);

  if (profile?.role !== 'Korcam') return <div>Access Denied</div>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Rekapitulasi Kecamatan {profile?.kecamatan}</h1>
        <p className="text-slate-500">Analisis perbandingan performa antar SPPG dalam wilayah kerja</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-bold text-slate-800 mb-6 font-mono tracking-tight uppercase text-slate-400 text-xs">Total Penerima Per SPPG</h3>
            <div className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sppgRecap} layout="vertical" margin={{ left: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                  <XAxis type="number" axisLine={false} tickLine={false} hide />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#475569', fontSize: 12, fontWeight: 'bold' }} 
                  />
                  <Tooltip 
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="total" fill="#071E49" radius={[0, 10, 10, 0]} barSize={30} label={{ position: 'right', fill: '#071E49', fontSize: 10, fontWeight: 'bold' }} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-50">
              <h3 className="font-bold text-slate-800">Tabel Perbandingan SPPG</h3>
            </div>
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50">
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Nama SPPG</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Jumlah Record</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Total Penerima</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sppgRecap.map(item => (
                  <tr key={item.name} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-700">{item.name}</td>
                    <td className="px-6 py-4 text-center text-slate-500 font-medium">{item.items}</td>
                    <td className="px-6 py-4 text-right">
                      <span className="font-mono font-bold text-brand-navy">{item.total.toLocaleString()}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-bold text-slate-800 mb-6 font-mono tracking-tight uppercase text-slate-400 text-xs">Total Per Kategori</h3>
            <div className="space-y-4">
              {typeRecap.map((item, i) => (
                <div key={item.name} className="space-y-1">
                  <div className="flex justify-between text-xs font-bold uppercase tracking-wider mb-2">
                    <span className="text-slate-500">{item.name}</span>
                    <span className="text-slate-900">{item.total.toLocaleString()}</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-brand-gold rounded-full transition-all duration-1000"
                      style={{ width: `${(item.total / (sppgRecap.reduce((sum, s) => sum + s.total, 0) || 1)) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-brand-navy p-8 rounded-3xl shadow-lg shadow-black/10 text-white">
            <h3 className="font-bold text-lg mb-2">Insights Kecamatan</h3>
            <p className="text-white/70 text-sm leading-relaxed mb-6">
              SPPG dengan jumlah penerima tertinggi bulan ini adalah <span className="font-bold text-brand-gold">{sppgRecap[0]?.name || '-'}</span>. 
              Pastikan distribusi sudah merata sesuai target RKA.
            </p>
            <div className="p-4 bg-white/10 rounded-2xl border border-white/10">
              <p className="text-[10px] font-bold uppercase tracking-widest text-brand-gold">Total Keseluruhan</p>
              <p className="text-3xl font-bold">{sppgRecap.reduce((sum, s) => sum + s.total, 0).toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
