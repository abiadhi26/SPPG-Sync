import { useState } from 'react';
import { useAuth } from './contexts/AuthContext';
import LoginPage from './pages/LoginPage';
import DashboardLayout from './components/layout/DashboardLayout';
import DashboardPage from './pages/DashboardPage';
import BeneficiaryListPage from './pages/BeneficiaryListPage';
import RecapPage from './pages/RecapPage';
import ProfilePage from './pages/ProfilePage';
import { Loader2 } from 'lucide-react';

export default function App() {
  const { user, profile, loading } = useAuth();
  const [activePath, setActivePath] = useState('dashboard');

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="w-16 h-16 bg-green-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-green-200 mb-6 animate-bounce">
          <Loader2 className="text-white w-8 h-8 animate-spin" />
        </div>
        <p className="text-slate-400 font-bold uppercase tracking-widest text-xs animate-pulse">Menghubungkan ke SPPG Sistem...</p>
      </div>
    );
  }

  if (!user || !profile) {
    return <LoginPage />;
  }

  const renderContent = () => {
    switch (activePath) {
      case 'dashboard':
        return <DashboardPage />;
      case 'beneficiaries':
        return <BeneficiaryListPage />;
      case 'recap':
        return profile.role === 'Korcam' ? <RecapPage /> : <DashboardPage />;
      case 'profile':
        return <ProfilePage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <DashboardLayout activePath={activePath} onNavigate={setActivePath}>
      {renderContent()}
    </DashboardLayout>
  );
}
