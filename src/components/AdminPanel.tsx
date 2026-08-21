import React, { useState } from 'react';
import { AdminApprovalTable } from './AdminApprovalTable';
import { CourseManager } from './CourseManager';
import { BrandingSettingsForm } from './BrandingSettingsForm';
import { ShieldCheck, Users, BookOpen, Palette } from 'lucide-react';

export const AdminPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'approvals' | 'courses' | 'branding'>('approvals');

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8 space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden shadow-2xl">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" />
            <span>Consola de Administración y Gestión Global</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Panel de Control
          </h1>
          <p className="text-slate-400 text-sm max-w-2xl">
            Gestiona la activación de estudiantes, catálogo y edición integral de cursos, módulos, clases y personalización de marca.
          </p>
        </div>

        {/* Tab Selector */}
        <div className="flex p-1.5 bg-slate-900/90 rounded-2xl border border-slate-800 self-start md:self-auto shadow-inner flex-wrap gap-1">
          <button
            onClick={() => setActiveTab('approvals')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'approvals'
                ? 'bg-gradient-to-r from-brand-600 to-indigo-600 text-white shadow-lg shadow-brand-500/25'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Aprobación de Pagos</span>
          </button>

          <button
            onClick={() => setActiveTab('courses')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'courses'
                ? 'bg-gradient-to-r from-brand-600 to-indigo-600 text-white shadow-lg shadow-brand-500/25'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Gestor y Editor de Cursos</span>
          </button>

          <button
            onClick={() => setActiveTab('branding')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'branding'
                ? 'bg-gradient-to-r from-brand-600 to-indigo-600 text-white shadow-lg shadow-brand-500/25'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Palette className="w-4 h-4" />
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
