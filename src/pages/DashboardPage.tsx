import React, { useMemo } from 'react';
import { 
  Users, 
  Database, 
  Building2, 
  CheckCircle2, 
  ArrowUpRight, 
  ArrowDownRight 
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  LineChart,
  Line
} from 'recharts';
import { useAuth } from '../contexts/AuthContext';
import { useBeneficiaries } from '../hooks/useBeneficiaries';
import { BENEFICIARY_TYPES } from '../types';
import { cn } from '../lib/utils';

const COLORS = ['#071E49', '#D1B06C', '#1e3a8a', '#c4a45a', '#334155'];

export default function DashboardPage() {
  const { profile } = useAuth();
  const { data, loading } = useBeneficiaries(profile);

  const stats = useMemo(() => {
    const totalPenerima = data.reduce((sum, item) => sum + item.jumlah_penerima, 0);
    const totalInstansi = new Set(data.map(item => item.instansi)).size;
    const totalSPPG = new Set(data.map(item => item.sppg_name)).size;
    
    const perCategory = BENEFICIARY_TYPES.map(type => ({
      name: type,
      value: data.filter(item => item.jenis_penerima === type).reduce((sum, item) => sum + item.jumlah_penerima, 0)
    })).filter(item => item.value > 0);

    return { totalPenerima, totalInstansi, totalSPPG, perCategory };
  }, [data]);

  if (loading) return (
    <div className="space-y-8 animate-pulse">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1,2,3,4].map(i => <div key={i} className="h-32 bg-white rounded-3xl shadow-sm"></div>)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="h-[400px] bg-white rounded-3xl shadow-sm"></div>
        <div className="h-[400px] bg-white rounded-3xl shadow-sm"></div>
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">Dashboard Rekapitulasi</h1>
          <div className="flex items-center gap-2 mt-1">
            <span className="px-2.5 py-0.5 rounded-full bg-brand-navy/10 text-brand-navy text-[10px] font-bold uppercase tracking-wider">
              {profile?.role} VIEW
            </span>
            <p className="text-sm font-medium text-slate-400">Kecamatan {profile?.kecamatan}, Depok</p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          label="Total Penerima" 
          value={stats.totalPenerima.toLocaleString()} 
          icon={Users} 
          color="navy" 
          trend="+12%" 
        />
        <StatCard 
          label="Sekolah / Instansi" 
          value={stats.totalInstansi.toLocaleString()} 
          icon={Building2} 
          color="gold" 
        />
        <StatCard 
          label="SPPG Aktif" 
          value={stats.totalSPPG.toString()} 
          icon={Database} 
          color="navy" 
        />
        <StatCard 
          label="Wilayah Kerja" 
          value={profile?.kecamatan} 
          icon={CheckCircle2} 
          color="gold" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar Chart */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Penerima per Kategori</h3>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.perCategory}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }}
                  interval={0}
                />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={40}>
                  {stats.perCategory.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center">
          <div className="w-full flex items-center justify-between mb-8">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest text-left">Distribusi SPPG</h3>
          </div>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.perCategory}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={8}
                  dataKey="value"
                >
                  {stats.perCategory.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-3 mt-6 w-full px-4">
            {stats.perCategory.map((item, i) => (
              <div key={item.name} className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: COLORS[i % COLORS.length] }}></div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider truncate">{item.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color, trend }: any) {
  const textColorMap: any = {
    navy: "text-brand-navy",
    gold: "text-brand-gold",
  };

  return (
    <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col">
      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{label}</span>
      <div className="flex items-end space-x-2">
        <span className={cn("text-3xl font-black tracking-tight", textColorMap[color])}>{value}</span>
        {trend && <span className="text-xs text-brand-navy font-bold pb-1">{trend}</span>}
      </div>
    </div>
  );
}
