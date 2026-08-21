import React, { useState } from 'react';
import { User as UserIcon, Mail, Lock, ArrowRight, AlertCircle, Loader2, Clock, CheckCircle2 } from 'lucide-react';

export const RegisterForm: React.FC = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [registeredSuccess, setRegisteredSuccess] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Client-side quick validations
    if (!fullName.trim()) {
      setErrorMessage('Por favor ingresa tu nombre completo.');
      return;
    }
    if (!email.includes('@')) {
      setErrorMessage('Ingresa un correo electrónico válido.');
      return;
    }
    if (password.length < 8) {
      setErrorMessage('La contraseña debe contener al menos 8 caracteres.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.details) {
          const firstErr = Object.values(data.details)[0];
          setErrorMessage(Array.isArray(firstErr) ? firstErr[0] : data.error);
        } else {
          setErrorMessage(data.error || 'Error al procesar el registro.');
        }
        setLoading(false);
        return;
      }

      setRegisteredSuccess(true);
      setLoading(false);
    } catch {
      setErrorMessage('Error de conexión con el servidor. Intenta nuevamente.');
      setLoading(false);
    }
  };

  if (registeredSuccess) {
    return (
      <div className="w-full max-w-md p-8 glass-panel rounded-2xl glass-glow border border-amber-500/30 shadow-2xl animate-fade-in text-center">
        <div className="w-16 h-16 bg-amber-500/10 text-amber-400 border border-amber-500/30 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Clock className="w-8 h-8 animate-pulse" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">¡Registro Exitoso!</h2>
        <span className="inline-block px-3 py-1 bg-amber-500/20 text-amber-300 text-xs font-semibold rounded-full mb-4 border border-amber-500/30">
          ESTADO: PENDING_APPROVAL
        </span>
        <p className="text-slate-300 text-sm leading-relaxed mb-6">
          Hemos enviado un correo a <strong className="text-white">{email}</strong> indicando los detalles de tu registro. Tu cuenta está en proceso de revisión de pago por parte de un Administrador.
        </p>

        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 text-left text-xs text-slate-400 space-y-2 mb-6">
          <div className="flex items-center gap-2 text-slate-200 font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Usuario guardado en base de datos</span>
          </div>
          <div className="flex items-center gap-2 text-slate-200 font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Notificación enviada por ESP (Email)</span>
          </div>
          <div className="flex items-center gap-2 text-amber-300 font-medium">
            <Clock className="w-4 h-4 text-amber-400" />
            <span>En espera de activación manual por Admin</span>
          </div>
        </div>

        <a
          href="/login"
          className="inline-flex items-center justify-center w-full py-3 px-4 rounded-xl font-semibold text-white bg-slate-800 hover:bg-slate-700 transition-colors border border-slate-700 text-sm"
        >
          Ir a Iniciar Sesión
        </a>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md p-8 glass-panel rounded-2xl glass-glow border border-slate-800 shadow-2xl">
      <div className="mb-6 text-center">
        <h2 className="text-2xl font-extrabold text-white tracking-tight">Crear Cuenta</h2>
        <p className="text-sm text-slate-400 mt-1">
          Regístrate para solicitar acceso a la plataforma exclusiva
        </p>
      </div>

      {errorMessage && (
        <div className="mb-5 p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start gap-3 text-red-400 text-sm animate-fade-in">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            Nombre Completo
          </label>
          <div className="relative">
            <UserIcon className="w-5 h-5 text-slate-500 absolute left-3.5 top-3" />
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Juan Pérez"
              className="w-full pl-11 pr-4 py-2.5 bg-slate-900/80 border border-slate-700/80 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            Correo Electrónico
          </label>
          <div className="relative">
            <Mail className="w-5 h-5 text-slate-500 absolute left-3.5 top-3" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="juan@empresa.com"
              className="w-full pl-11 pr-4 py-2.5 bg-slate-900/80 border border-slate-700/80 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            Contraseña Segura
          </label>
          <div className="relative">
            <Lock className="w-5 h-5 text-slate-500 absolute left-3.5 top-3" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 8 caracteres, mayúscula y número"
              className="w-full pl-11 pr-4 py-2.5 bg-slate-900/80 border border-slate-700/80 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all"
            />
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Debe incluir al menos 8 caracteres, 1 mayúscula y 1 número.
          </p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full mt-3 py-3 px-4 rounded-xl font-semibold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 focus:outline-none focus:ring-2 focus:ring-brand-400 transition-all shadow-lg shadow-brand-500/25 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed group cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Registrando y enviando notificación...</span>
            </>
          ) : (
            <>
              <span>Registrarme</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </button>
      </form>

      <div className="mt-6 pt-6 border-t border-slate-800 text-center">
        <p className="text-xs text-slate-400">
          ¿Ya tienes cuenta?{' '}
          <a
            href="/login"
            className="text-brand-400 hover:text-brand-300 font-semibold underline underline-offset-4"
          >
            Inicia sesión aquí
          </a>
        </p>
      </div>
    </div>
  );
};
