import React, { useState } from 'react';
import { AdminApprovalTable } from './AdminApprovalTable';
import { CourseManager } from './CourseManager';
import { BrandingSettingsForm } from './BrandingSettingsForm';
import { ShieldCheck, Users, BookOpen, Palette } from 'lucide-react';

export const AdminPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'approvals' | 'courses' | 'branding'>('approvals');

  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="glass-panel p-5 sm:p-8 rounded-3xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-5 relative overflow-hidden shadow-2xl">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" />
            <span>Consola de Administración y Gestión Global</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Panel de Control
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm max-w-2xl leading-relaxed">
            Gestiona la activación de estudiantes, catálogo y edición integral de cursos, módulos, clases y personalización de marca.
          </p>
        </div>

        {/* Responsive Tab Selector */}
        <div className="grid grid-cols-1 sm:flex p-1.5 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-inner gap-1 w-full md:w-auto">
          <button
            onClick={() => setActiveTab('approvals')}
            className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'approvals'
                ? 'bg-gradient-to-r from-brand-600 to-indigo-600 text-white shadow-lg shadow-brand-500/25'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4 shrink-0" />
            <span>Aprobación de Pagos</span>
          </button>

          <button
            onClick={() => setActiveTab('courses')}
            className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'courses'
                ? 'bg-gradient-to-r from-brand-600 to-indigo-600 text-white shadow-lg shadow-brand-500/25'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>Gestor y Editor de Cursos</span>
          </button>

          <button
            onClick={() => setActiveTab('branding')}
            className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'branding'
                ? 'bg-gradient-to-r from-brand-600 to-indigo-600 text-white shadow-lg shadow-brand-500/25'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Palette className="w-4 h-4 shrink-0" />
            <span>Marca y Apariencia</span>
          </button>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'approvals' ? (
        <AdminApprovalTable />
      ) : activeTab === 'courses' ? (
        <CourseManager />
      ) : (
        <BrandingSettingsForm />
      )}
    </div>
  );
};
