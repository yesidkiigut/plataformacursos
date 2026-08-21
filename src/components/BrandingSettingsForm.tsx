import React, { useState, useEffect } from 'react';
import {
  Palette,
  Sparkles,
  CheckCircle,
  AlertCircle,
  Loader2,
  Image as ImageIcon,
  Type,
  LayoutTemplate,
  Globe,
  Save
} from 'lucide-react';

const COLOR_PRESETS = [
  { name: 'Azul Eléctrico', primary: '#3b82f6', secondary: '#10b981' },
  { name: 'Esmeralda Tech', primary: '#10b981', secondary: '#06b6d4' },
  { name: 'Índigo Moderno', primary: '#6366f1', secondary: '#ec4899' },
  { name: 'Púrpura Cyberpunk', primary: '#8b5cf6', secondary: '#f43f5e' },
  { name: 'Ámbar Solar', primary: '#f59e0b', secondary: '#ef4444' },
  { name: 'Rosa Neón', primary: '#ec4899', secondary: '#8b5cf6' },
  { name: 'Cyan Futurista', primary: '#06b6d4', secondary: '#3b82f6' },
];

export const BrandingSettingsForm: React.FC = () => {
  const [platformName, setPlatformName] = useState('DevAcademy');
  const [tagline, setTagline] = useState('Plataforma de Desarrollo y Arquitectura de Software');
  const [logoUrl, setLogoUrl] = useState('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop&q=80');
  const [bannerUrl, setBannerUrl] = useState('https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&auto=format&fit=crop&q=80');
  const [primaryColor, setPrimaryColor] = useState('#3b82f6');
  const [secondaryColor, setSecondaryColor] = useState('#10b981');

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    fetch('/api/settings')
      .then((res) => {
        if (res.status === 401) {
          window.location.href = '/login?expired=1';
          return;
        }
        return res.json();
      })
      .then((data) => {
        if (data && data.data) {
          setPlatformName(data.data.platformName || 'DevAcademy');
          setTagline(data.data.tagline || '');
          setLogoUrl(data.data.logoUrl || '');
          setBannerUrl(data.data.bannerUrl || '');
          setPrimaryColor(data.data.primaryColor || '#3b82f6');
          setSecondaryColor(data.data.secondaryColor || '#10b981');
        }
      })
      .catch((err) => console.error('Error al cargar ajustes de marca:', err))
      .finally(() => setFetching(false));
  }, []);

  const handleApplyPreset = (preset: typeof COLOR_PRESETS[0]) => {
    setPrimaryColor(preset.primary);
    setSecondaryColor(preset.secondary);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platformName,
          tagline,
          logoUrl,
          bannerUrl,
          primaryColor,
          secondaryColor,
        }),
      });

      if (res.status === 401) {
        window.location.href = '/login?expired=1';
        return;
      }

      const data = await res.json();
      if (res.ok) {
        setFeedback({
          type: 'success',
          message: '¡Identidad visual, nombre y colores actualizados con éxito en toda la plataforma!',
        });
        // Apply CSS variable immediately to document
        document.documentElement.style.setProperty('--color-brand-primary', primaryColor);
        document.documentElement.style.setProperty('--color-brand-secondary', secondaryColor);
      } else {
        setFeedback({
          type: 'error',
          message: data.error || 'Error al guardar los ajustes.',
        });
      }
    } catch {
      setFeedback({
        type: 'error',
        message: 'No se pudo conectar con el servidor para guardar los cambios.',
      });
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="p-16 text-center text-slate-400 glass-panel rounded-3xl border border-slate-800">
        <Loader2 className="w-8 h-8 animate-spin mx-auto text-brand-500 mb-3" />
        <p className="text-sm font-medium">Cargando personalización de marca...</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Toast Feedback */}
      {feedback && (
        <div
          className={`p-4 rounded-xl flex items-start gap-3 text-sm animate-fade-in border shadow-lg ${
            feedback.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
              : 'bg-red-500/10 border-red-500/30 text-red-400'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle className="w-5 h-5 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          )}
          <span className="font-medium">{feedback.message}</span>
        </div>
      )}

      {/* Grid: Settings & Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Col: Controls */}
        <div className="lg:col-span-7 space-y-6">
          {/* Card 1: Nombre y Textos */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-5 shadow-xl">
            <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <Type className="w-5 h-5 text-brand-400" />
              <span>Nombre y Marca de la Plataforma</span>
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Nombre de la Plataforma *
                </label>
                <input
                  type="text"
                  required
                  value={platformName}
                  onChange={(e) => setPlatformName(e.target.value)}
                  placeholder="Ej. Mi Academia Tech, DevAcademy..."
                  className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700/80 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Eslogan / Subtítulo Principal
                </label>
                <input
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="Ej. Aprende Arquitectura de Software y Código Limpio"
                  className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700/80 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>
          </div>

          {/* Card 2: Colores y Paleta */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-5 shadow-xl">
            <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <Palette className="w-5 h-5 text-indigo-400" />
              <span>Paleta de Colores y Acentos de UI</span>
            </h3>

            {/* Presets Rápidos */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-400">
                Temas Predefinidos de un Clic:
              </label>
              <div className="flex flex-wrap gap-2">
                {COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => handleApplyPreset(preset)}
                    className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-xs font-medium text-slate-200 flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-white/20 shadow-sm"
                      style={{ backgroundColor: preset.primary }}
                    />
                    <span>{preset.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Pickers Personalizados */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-300">
                  Color Primario (Botones y Acentos)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="w-12 h-10 rounded-xl cursor-pointer bg-slate-900 border border-slate-700 p-1"
                  />
                  <input
                    type="text"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700/80 rounded-xl text-white font-mono text-xs"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-300">
                  Color Secundario (Gradientes y Badges)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={secondaryColor}
                    onChange={(e) => setSecondaryColor(e.target.value)}
                    className="w-12 h-10 rounded-xl cursor-pointer bg-slate-900 border border-slate-700 p-1"
                  />
                  <input
                    type="text"
                    value={secondaryColor}
                    onChange={(e) => setSecondaryColor(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700/80 rounded-xl text-white font-mono text-xs"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: Imágenes, Logo y Portada */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-5 shadow-xl">
            <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <ImageIcon className="w-5 h-5 text-emerald-400" />
              <span>Imágenes, Logo y Portada</span>
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  URL del Logo / Ícono de la Marca *
                </label>
                <input
                  type="url"
                  required
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700/80 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  URL del Banner de Cabecera (Hero Banner) *
                </label>
                <input
                  type="url"
                  required
                  value={bannerUrl}
                  onChange={(e) => setBannerUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700/80 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Live Preview */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
          <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-slate-800 space-y-5 shadow-2xl">
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Vista Previa en Vivo</span>
            </h3>

            {/* Simulated Navbar */}
            <div className="p-3.5 rounded-2xl bg-slate-950/90 border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center text-white font-extrabold text-sm shadow-md overflow-hidden"
                  style={{
                    background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
                  }}
                >
                  {logoUrl ? (
                    <img src={logoUrl} alt="Logo" className="w-full h-full object-cover" />
                  ) : (
                    <span>{platformName.charAt(0)}</span>
                  )}
                </div>
                <span className="font-extrabold text-sm text-white tracking-tight">
                  {platformName}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-400">Cursos</span>
                <button
                  type="button"
                  className="px-3 py-1 rounded-lg text-[11px] font-bold text-white shadow-md"
                  style={{
                    background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
                  }}
                >
                  Acceso VIP
                </button>
              </div>
            </div>

            {/* Simulated Hero Banner */}
            <div className="rounded-2xl overflow-hidden border border-slate-800 aspect-video relative flex flex-col justify-end p-5 bg-slate-900">
              {bannerUrl && (
                <img
                  src={bannerUrl}
                  alt="Banner Preview"
                  className="absolute inset-0 w-full h-full object-cover opacity-60"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />
              <div className="relative z-10 space-y-1.5">
                <span
                  className="px-2.5 py-0.5 rounded-md text-white text-[10px] font-bold inline-block shadow-sm"
                  style={{ backgroundColor: primaryColor }}
                >
                  MEMBRESÍA ACTIVA
                </span>
                <h4 className="text-base font-extrabold text-white line-clamp-1">
                  Bienvenido a {platformName}
                </h4>
                <p className="text-[11px] text-slate-300 line-clamp-2">
                  {tagline}
                </p>
              </div>
            </div>

            {/* Simulated Buttons & UI Badges */}
            <div className="space-y-3 pt-2">
              <button
                type="button"
                className="w-full py-2.5 rounded-xl text-xs font-bold text-white shadow-lg flex items-center justify-center gap-2"
                style={{
                  background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
                }}
              >
                <span>Botón Principal de Acción</span>
              </button>

              <div className="flex items-center justify-between text-xs text-slate-400 px-1">
                <span>Acento Secundario:</span>
                <span
                  className="px-2.5 py-1 rounded-lg font-bold text-xs"
                  style={{
                    backgroundColor: `${secondaryColor}25`,
                    color: secondaryColor,
                    borderColor: `${secondaryColor}40`,
                    borderWidth: '1px',
                  }}
                >
                  Badge Dinámico
                </span>
              </div>
            </div>
          </div>

          {/* Submit Action */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-2xl font-bold text-white shadow-2xl flex items-center justify-center gap-2 text-sm transition-all disabled:opacity-50 cursor-pointer"
            style={{
              background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
            }}
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Guardando Cambios de Marca...</span>
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                <span>Guardar y Aplicar Identidad Visual</span>
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
};
