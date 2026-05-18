import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Database, 
  LogOut, 
  User as UserIcon,
  Menu,
  X,
  TrendingUp,
  FileSpreadsheet
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { cn } from '../../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface DashboardLayoutProps {
  children: React.ReactNode;
  activePath: string;
  onNavigate: (path: string) => void;
}

export default function DashboardLayout({ children, activePath, onNavigate }: DashboardLayoutProps) {
  const { profile, signOut } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: 'dashboard' },
    { name: 'Data Penerima', icon: Database, path: 'beneficiaries' },
    ...(profile?.role === 'Korcam' ? [{ name: 'Rekap Kecamatan', icon: TrendingUp, path: 'recap' }] : []),
    { name: 'Profil', icon: UserIcon, path: 'profile' },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden bg-white border-b border-slate-200 p-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
            <FileSpreadsheet className="text-white w-5 h-5" />
          </div>
          <span className="font-bold text-slate-800">SPPG Connect</span>
        </div>
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 text-slate-600"
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar (Desktop) */}
      <aside className="hidden md:flex flex-col w-64 bg-brand-navy text-white min-h-screen fixed left-0 top-0 shadow-xl">
        <div className="p-6 flex items-center gap-3 border-b border-white/10">
          <div className="w-10 h-10 bg-brand-gold rounded-xl flex items-center justify-center shadow-inner">
            <FileSpreadsheet className="text-brand-navy w-6 h-6" />
          </div>
          <div>
            <h1 className="font-bold text-xl tracking-tight">SPPG Connect</h1>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2 mt-2">
          {menuItems.map((item) => (
            <button
              key={item.path}
              onClick={() => onNavigate(item.path)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                activePath === item.path 
                  ? "bg-brand-gold text-brand-navy shadow-lg" 
                  : "text-white/70 hover:bg-white/5 hover:text-white"
              )}
            >
              <item.icon size={20} className={cn(
                "transition-opacity",
                activePath === item.path ? "opacity-100" : "opacity-60 group-hover:opacity-100"
              )} />
              <span className="font-medium text-sm">{item.name}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          <div className="bg-white/5 p-4 rounded-2xl mb-4 backdrop-blur-sm border border-white/10">
            <div className="flex items-center gap-3 mb-1">
              <div className="w-8 h-8 rounded-full bg-brand-gold flex items-center justify-center text-brand-navy font-bold text-xs">
                {profile?.nama?.charAt(0) || 'U'}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-bold text-white truncate">{profile?.nama}</p>
                <p className="text-[10px] text-white/50 uppercase tracking-widest">{profile?.role} {profile?.kecamatan}</p>
              </div>
            </div>
          </div>
          <button
            onClick={() => signOut()}
            className="w-full flex items-center gap-3 px-4 py-3 text-white/50 hover:text-brand-gold hover:bg-white/5 rounded-xl transition-colors"
          >
            <LogOut size={20} />
            <span className="font-medium text-sm">Keluar</span>
          </button>
        </div>
      </aside>

      {/* Mobile Nav Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: -100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            className="fixed inset-0 z-40 md:hidden bg-white"
          >
            <div className="p-4 flex flex-col h-full">
              <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
                    <FileSpreadsheet className="text-white w-5 h-5" />
                  </div>
                  <span className="font-bold text-slate-800">SPPG Sistem</span>
                </div>
                <button onClick={() => setIsMobileMenuOpen(false)} className="p-2">
                  <X />
                </button>
              </div>
              
              <div className="flex-1 space-y-2">
                {menuItems.map((item) => (
                  <button
                    key={item.path}
                    onClick={() => {
                      onNavigate(item.path);
                      setIsMobileMenuOpen(false);
                    }}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-4 rounded-xl",
                      activePath === item.path ? "bg-green-50 text-green-700" : "text-slate-600"
                    )}
                  >
                    <item.icon size={22} />
                    <span className="font-bold">{item.name}</span>
                  </button>
                ))}
              </div>

              <div className="mt-auto border-t pt-4">
                <button
                  onClick={() => signOut()}
                  className="w-full flex items-center gap-3 px-4 py-4 text-red-500"
                >
                  <LogOut size={22} />
                  <span className="font-bold">Keluar</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-4 md:p-8">
        <motion.div
          key={activePath}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
