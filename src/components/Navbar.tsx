import React, { useState } from 'react';
import { ShieldCheck, LogOut, LayoutDashboard, Shield, User as UserIcon } from 'lucide-react';

interface NavbarProps {
  currentUser?: {
    email: string;
    role: string;
    status: string;
  } | null;
  branding?: {
    platformName?: string;
    logoUrl?: string;
    primaryColor?: string;
    secondaryColor?: string;
  };
}

export const Navbar: React.FC<NavbarProps> = ({ currentUser, branding }) => {
  const [loggingOut, setLoggingOut] = useState(false);

  const platformName = branding?.platformName || 'DevAcademy';
  const logoUrl = branding?.logoUrl;
  const primaryColor = branding?.primaryColor || '#3b82f6';
  const secondaryColor = branding?.secondaryColor || '#10b981';

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Cache-Control': 'no-cache' },
      });
    } catch (err) {
      console.error('Error al cerrar sesión:', err);
    } finally {
      window.location.replace('/login');
    }
  };

  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Dynamic Logo & Platform Name */}
        <a href="/" className="flex items-center gap-3 group">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-105 overflow-hidden"
            style={{
              background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
            }}
          >
            {logoUrl ? (
              <img src={logoUrl} alt={platformName} className="w-full h-full object-cover" />
            ) : (
              <ShieldCheck className="w-6 h-6 text-white" />
            )}
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
            {platformName}
          </span>
        </a>

        {/* Navigation & User Session */}
        <nav className="flex items-center gap-4">
          <a
            href="/courses"
            className="text-xs font-semibold text-slate-300 hover:text-white px-3 py-1.5 rounded-lg hover:bg-slate-800/60 transition-colors"
          >
            Cursos
          </a>

          {currentUser ? (
            <div className="flex items-center gap-4">
              {currentUser.role === 'ADMIN' ? (
                <a
                  href="/admin"
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 hover:bg-amber-500/20 transition-colors"
                >
                  <Shield className="w-3.5 h-3.5" />
                  Panel Admin
                </a>
              ) : (
                <a
                  href="/dashboard"
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 text-slate-200 border border-slate-700 hover:bg-slate-700 transition-colors"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  Mi Dashboard
                </a>
              )}

              {/* Status Badge */}
              <span
                className={`text-xs px-2.5 py-1 rounded-full font-medium border ${
                  currentUser.status === 'ACTIVE'
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                    : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                }`}
              >
                {currentUser.status}
              </span>

              {/* User Email */}
              <div className="hidden md:flex items-center gap-2 text-xs text-slate-400 bg-slate-900/60 px-3 py-1.5 rounded-lg border border-slate-800">
                <UserIcon className="w-3.5 h-3.5 text-slate-400" />
                <span>{currentUser.email}</span>
              </div>

              {/* Logout Button */}
              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all border border-transparent hover:border-red-500/20 cursor-pointer"
                title="Cerrar sesión"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">
                  {loggingOut ? 'Saliendo...' : 'Cerrar Sesión'}
                </span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <a
                href="/login"
                className="px-4 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/60 transition-colors"
              >
                Iniciar Sesión
              </a>
              <a
                href="/registro"
                className="px-4 py-2 rounded-lg text-sm font-semibold text-white shadow-md transition-all"
                style={{
                  background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
                }}
              >
                Crear Cuenta
              </a>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};
