import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { User, Mail, Shield, MapPin, Building, Calendar, LogOut } from 'lucide-react';

export default function ProfilePage() {
  const { profile, signOut } = useAuth();

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="h-32 bg-brand-navy"></div>
        <div className="px-8 pb-8 relative">
          <div className="absolute -top-12 left-8 w-24 h-24 rounded-3xl bg-white p-1.5 shadow-xl">
            <div className="w-full h-full bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400">
              <User size={48} />
            </div>
          </div>
          <div className="pt-16 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">{profile?.nama}</h1>
              <p className="text-slate-500 font-medium">{profile?.email}</p>
            </div>
            <button 
              onClick={() => signOut()}
              className="flex items-center gap-2 px-6 py-2.5 bg-red-50 text-red-600 rounded-xl font-bold hover:bg-red-100 transition-colors"
            >
              <LogOut size={18} />
              <span>Keluar Sesi</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-6">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Shield className="text-brand-gold" size={20} />
            Informasi Akun
          </h3>
          <div className="space-y-4">
            <ProfileItem icon={Shield} label="Role Pengguna" value={profile?.role || '-'} />
            <ProfileItem icon={Mail} label="Alamat Email" value={profile?.email || '-'} />
            <ProfileItem icon={Calendar} label="Terdaftar Sejak" value="Mei 2026" />
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-6">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <MapPin className="text-brand-gold" size={20} />
            Wilayah Kerja
          </h3>
          <div className="space-y-4">
            <ProfileItem icon={MapPin} label="Kecamatan" value={profile?.kecamatan || '-'} />
            {profile?.role === 'SPPG' && (
              <ProfileItem icon={Building} label="Nama SPPG" value={profile?.sppg_name || '-'} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ProfileItem({ icon: Icon, label, value }: any) {
  return (
    <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl">
      <div className="p-2 bg-white rounded-xl shadow-sm text-slate-400">
        <Icon size={18} />
      </div>
      <div>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</p>
        <p className="text-slate-800 font-bold">{value}</p>
      </div>
    </div>
  );
}
