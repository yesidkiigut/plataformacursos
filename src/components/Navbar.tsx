import React, { useState } from 'react';
import {
  ShieldCheck,
  LogOut,
  LayoutDashboard,
  Shield,
  User as UserIcon,
  BookOpen,
  Menu,
  X
} from 'lucide-react';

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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
    <header className="sticky top-0 z-50 glass-panel border-b border-slate-800/90 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Dynamic Logo & Platform Name */}
        <a href="/" className="flex items-center gap-2.5 group min-w-0">
          <div
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-105 overflow-hidden shrink-0"
            style={{
              background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
            }}
          >
            {logoUrl ? (
              <img src={logoUrl} alt={platformName} className="w-full h-full object-cover" />
            ) : (
              <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            )}
          </div>
          <span className="text-lg sm:text-xl font-extrabold bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent truncate max-w-[170px] sm:max-w-none">
            {platformName}
          </span>
        </a>

        {/* Desktop Navigation (>= 768px) */}
        <nav className="hidden md:flex items-center gap-4">
          <a
            href="/courses"
            className="text-xs font-semibold text-slate-300 hover:text-white px-3 py-1.5 rounded-lg hover:bg-slate-800/60 transition-colors"
          >
            Cursos
          </a>

          {currentUser ? (
            <div className="flex items-center gap-3">
              {currentUser.role === 'ADMIN' ? (
                <a
                  href="/admin"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 hover:bg-amber-500/20 transition-colors"
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>Panel Admin</span>
                </a>
              ) : (
                <a
                  href="/dashboard"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 text-slate-200 border border-slate-700 hover:bg-slate-700 transition-colors"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span>Mi Dashboard</span>
                </a>
              )}

              {/* Status Badge */}
              <span
                className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold border ${
                  currentUser.status === 'ACTIVE'
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                    : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                }`}
              >
                {currentUser.status}
              </span>

              {/* User Email */}
              <div className="hidden lg:flex items-center gap-1.5 text-xs text-slate-400 bg-slate-900/60 px-3 py-1.5 rounded-lg border border-slate-800 max-w-[200px] truncate">
                <UserIcon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{currentUser.email}</span>
              </div>

              {/* Logout Button */}
              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all border border-transparent hover:border-red-500/20 cursor-pointer"
                title="Cerrar sesión"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{loggingOut ? 'Saliendo...' : 'Cerrar Sesión'}</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <a
                href="/login"
                className="px-3.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800/60 transition-colors"
              >
                Iniciar Sesión
              </a>
              <a
                href="/registro"
                className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-white shadow-md transition-all"
                style={{
                  background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
                }}
              >
                Crear Cuenta
              </a>
            </div>
          )}
        </nav>

        {/* Mobile Hamburger Button (< 768px) */}
        <div className="flex items-center md:hidden gap-2">
          {currentUser && (
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
                currentUser.status === 'ACTIVE'
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                  : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
              }`}
            >
              {currentUser.status}
            </span>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Abrir menú de navegación"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer (< 768px) */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-800 bg-slate-950/95 backdrop-blur-2xl px-4 py-5 space-y-4 animate-fade-in shadow-2xl">
          {/* User Profile Card if logged in */}
          {currentUser && (
            <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-300 flex items-center justify-center font-bold text-xs shrink-0">
                  <UserIcon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white truncate">{currentUser.email}</div>
                  <div className="text-[10px] text-slate-400 font-medium capitalize">{currentUser.role}</div>
                </div>
              </div>
            </div>
          )}

          {/* Nav Links */}
          <div className="space-y-1.5">
            <a
              href="/courses"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-200 hover:bg-slate-900 transition-colors"
            >
              <BookOpen className="w-4 h-4 text-brand-400" />
              <span>Catálogo de Cursos</span>
            </a>

            {currentUser ? (
              <>
                {currentUser.role === 'ADMIN' ? (
                  <a
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-amber-300 bg-amber-500/10 border border-amber-500/20 transition-colors"
                  >
                    <Shield className="w-4 h-4 text-amber-400" />
                    <span>Panel de Administración</span>
                  </a>
                ) : (
                  <a
                    href="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-200 hover:bg-slate-900 transition-colors"
                  >
                    <LayoutDashboard className="w-4 h-4 text-indigo-400" />
                    <span>Mi Dashboard de Estudiante</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-red-400 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 transition-colors cursor-pointer mt-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span>{loggingOut ? 'Cerrando sesión...' : 'Cerrar Sesión'}</span>
                </button>
              </>
            ) : (
              <div className="pt-2 grid grid-cols-2 gap-2">
                <a
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 text-center rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-200"
                >
                  Iniciar Sesión
                </a>
                <a
                  href="/registro"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 text-center rounded-xl text-xs font-bold text-white shadow-md"
                  style={{
                    background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
                  }}
                >
                  Crear Cuenta
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
