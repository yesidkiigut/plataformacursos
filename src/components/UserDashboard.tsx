import React, { useState, useEffect } from 'react';
import {
  Clock,
  Lock,
  Sparkles,
  BookOpen,
  ShieldCheck,
  CheckCircle2,
  Play,
  ArrowRight,
  Video,
  Layers
} from 'lucide-react';

interface ExclusiveCourseItem {
  id: string;
  title: string;
  slug: string;
  body: string;
  thumbnailUrl: string;
  modulesCount?: number;
  lessonsCount?: number;
  firstLessonSlug?: string;
  isPublished: boolean;
  createdAt: string;
}

interface UserDashboardProps {
  user: {
    userId: string;
    email: string;
    role: string;
    status: string;
  };
}

export const UserDashboard: React.FC<UserDashboardProps> = ({ user }) => {
  const [courseList, setCourseList] = useState<ExclusiveCourseItem[]>([]);
  const [loadingContent, setLoadingContent] = useState<boolean>(false);
  const [errorContent, setErrorContent] = useState<string | null>(null);

  const isUserActive = user.status === 'ACTIVE' || user.role === 'ADMIN';

  useEffect(() => {
    if (isUserActive) {
      setLoadingContent(true);
      fetch('/api/content')
        .then((res) => {
          if (res.status === 401) {
            window.location.href = '/login?expired=1';
            return;
          }
          if (!res.ok) throw new Error('No autorizado');
          return res.json();
        })
        .then((data) => {
          if (data && data.data) {
            setCourseList(data.data);
          }
        })
        .catch(() => {
          setErrorContent('No se pudo cargar el catálogo de cursos.');
        })
        .finally(() => {
          setLoadingContent(false);
        });
    }
  }, [isUserActive]);

  // SEGURIDAD CRÍTICA: Si el usuario es PENDING_APPROVAL, renderizamos SOLO el aviso de espera.
  if (!isUserActive) {
    return (
      <div className="w-full max-w-4xl mx-auto px-4 py-12 space-y-8 animate-fade-in">
        {/* Banner de Estado Pendiente */}
        <div className="glass-panel p-8 sm:p-10 rounded-3xl border border-amber-500/30 glass-glow text-center space-y-6">
          <div className="w-20 h-20 bg-amber-500/10 text-amber-400 border border-amber-500/30 rounded-3xl flex items-center justify-center mx-auto shadow-inner shadow-amber-500/20">
            <Clock className="w-10 h-10 animate-pulse" />
          </div>

          <div className="space-y-2">
            <span className="inline-block px-3.5 py-1 bg-amber-500/20 text-amber-300 text-xs font-bold rounded-full uppercase tracking-wider border border-amber-500/30">
              Estado Actual: Pendiente de Aprobación Manual
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              ¡Tu Registro Fue Recibido!
            </h1>
            <p className="text-slate-300 text-base max-w-xl mx-auto leading-relaxed">
              Hola <strong className="text-white">{user.email}</strong>. Tu cuenta se encuentra en proceso de validación manual de pago por nuestro equipo administrativo.
            </p>
          </div>

          {/* Pasos y Timeline */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto text-left pt-4">
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs">
                <CheckCircle2 className="w-4 h-4" />
                <span>Paso 1: Registro</span>
              </div>
              <p className="text-xs text-slate-400">
                Cuenta creada y comprobante de pago registrado.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2">
              <div className="flex items-center gap-2 text-amber-300 font-semibold text-xs">
                <Clock className="w-4 h-4 animate-spin text-amber-400" />
                <span>Paso 2: Validación</span>
              </div>
              <p className="text-xs text-slate-300">
                El Administrador está verificando la referencia de pago.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2 opacity-60">
              <div className="flex items-center gap-2 text-slate-400 font-semibold text-xs">
                <Lock className="w-4 h-4" />
                <span>Paso 3: Activación</span>
              </div>
              <p className="text-xs text-slate-500">
                Recibirás un correo y se desbloquearán las clases VIP.
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 text-xs text-slate-500">
            ¿Tienes dudas sobre tu pago? Consulta con tu ID de usuario:{' '}
            <code className="text-slate-400 font-mono">{user.userId}</code>
          </div>
        </div>
      </div>
    );
  }

  // Usuario ACTIVE -> Renderiza Cursos interactivos
  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8 space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="glass-panel p-8 rounded-3xl border border-emerald-500/30 relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>Membresía Activa & Verificada</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Mis Cursos y Rutas Profesionales
            </h1>
            <p className="text-slate-300 text-sm max-w-2xl">
              Selecciona un curso para entrar al aula virtual interactiva, reproducir las clases en video y registrar tu progreso.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto">
            <span className="px-4 py-2 rounded-xl bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30 flex items-center gap-2 shadow-lg shadow-emerald-500/10">
              <Sparkles className="w-4 h-4" />
              ACCESO VIP ILIMITADO
            </span>
          </div>
        </div>
      </div>

      {/* Grid de Cursos Desbloqueados */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-brand-400" />
            <span>Cursos Desbloqueados para Ti</span>
          </h2>
          <span className="text-xs text-slate-400">
            {courseList.length} cursos disponibles
          </span>
        </div>

        {loadingContent ? (
          <div className="p-16 text-center text-slate-400 glass-panel rounded-2xl">
            <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm">Cargando tus cursos...</p>
          </div>
        ) : errorContent ? (
          <div className="p-6 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
            {errorContent}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courseList.map((course) => {
              const lessonSlug = course.firstLessonSlug || 'introduccion-puertos-y-adaptadores';
              const courseUrl = `/courses/${course.slug}/lessons/${lessonSlug}`;

              return (
                <div
                  key={course.id}
                  className="glass-panel rounded-3xl border border-slate-800 hover:border-brand-500/40 transition-all duration-300 overflow-hidden flex flex-col group hover:shadow-2xl hover:shadow-brand-500/10"
                >
                  {/* Thumbnail 16:9 Aspect Ratio */}
                  <a href={courseUrl} className="relative aspect-video w-full overflow-hidden bg-slate-900 block">
                    <img
                      src={course.thumbnailUrl || 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=60'}
                      alt={course.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />

                    {/* Overlay Play Button on Hover */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/30 backdrop-blur-[2px]">
                      <div className="w-12 h-12 rounded-full bg-brand-500 text-white flex items-center justify-center shadow-xl shadow-brand-500/40 transform scale-90 group-hover:scale-100 transition-transform">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </div>
                    </div>

                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/90 backdrop-blur-md text-white shadow-md flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>DESBLOQUEADO</span>
                      </span>
                    </div>

                    {course.lessonsCount !== undefined && (
                      <div className="absolute bottom-3 right-3 px-2 py-1 rounded-lg bg-slate-950/80 backdrop-blur-md text-[11px] font-medium text-slate-300 border border-slate-800 flex items-center gap-1">
                        <Video className="w-3 h-3 text-brand-400" />
                        <span>{course.lessonsCount} Clases</span>
                      </div>
                    )}
                  </a>

                  {/* Content Body */}
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <a href={courseUrl}>
                        <h3 className="text-lg font-bold text-white group-hover:text-brand-300 transition-colors line-clamp-2 leading-snug">
                          {course.title}
                        </h3>
                      </a>
                      <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                        {course.body}
                      </p>
                    </div>

                    {/* Interactive Button */}
                    <div className="pt-4 border-t border-slate-800/80">
                      <a
                        href={courseUrl}
                        className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 transition-all flex items-center justify-center gap-2 shadow-md shadow-brand-500/20 group/btn"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Entrar al Aula Virtual</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
