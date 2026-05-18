import React, { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { TrendingUp, Mail, Lock, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="min-h-screen bg-brand-navy flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white/95 backdrop-blur-md rounded-[2.5rem] shadow-2xl w-full max-w-lg overflow-hidden flex flex-col md:flex-row"
      >
        <div className="p-8 md:p-12 w-full">
          <div className="flex items-center gap-3 mb-10 justify-center">
            <div className="w-12 h-12 bg-brand-gold rounded-2xl flex items-center justify-center shadow-lg shadow-black/20">
              <TrendingUp className="text-brand-navy w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-brand-navy tracking-tight">
                SPPG Depok
              </h1>
              <p className="text-[10px] text-slate-400 font-bold tracking-widest uppercase">System Synchronization</p>
            </div>
          </div>

          <h2 className="text-xl font-black text-slate-800 mb-8 text-center tracking-tight">
            Selamat Datang Kembali
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Mail className="absolute left-4 top-3.5 text-slate-400 w-5 h-5" />
              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-brand-gold outline-none transition-all font-medium"
                required
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-4 top-3.5 text-slate-400 w-5 h-5" />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-brand-gold outline-none transition-all font-medium"
                required
              />
            </div>

            {error && <p className="text-red-500 text-[10px] font-black uppercase tracking-wider px-1">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand-gold hover:bg-[#c4a45a] text-brand-navy font-black py-4 rounded-2xl shadow-lg shadow-black/10 transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="animate-spin" size={20} />}
              Masuk Sekarang
            </button>
          </form>

          <div className="mt-10 text-center space-y-6">
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">
              Hubungi Administrator untuk Akses Akun
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
