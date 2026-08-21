import React, { useState } from 'react';
import {
  User as UserIcon,
  Mail,
  Lock,
  ArrowRight,
  AlertCircle,
  Loader2,
  Clock,
  CheckCircle2,
  CreditCard,
  Phone,
  MapPin,
  FileText,
  ShieldCheck,
  Check,
  X
} from 'lucide-react';

export const RegisterForm: React.FC = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [documentType, setDocumentType] = useState('CC');
  const [documentNumber, setDocumentNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [paymentReference, setPaymentReference] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [registeredSuccess, setRegisteredSuccess] = useState<boolean>(false);

  // Validación de coincidencia de contraseñas en vivo
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;
  const passwordsMismatch = confirmPassword.length > 0 && password !== confirmPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Client-side validations
    if (!fullName.trim()) {
      setErrorMessage('Por favor ingresa tu nombre completo.');
      return;
    }
    if (!email.includes('@')) {
      setErrorMessage('Ingresa un correo electrónico válido.');
      return;
    }
    if (!documentNumber.trim()) {
      setErrorMessage('Por favor ingresa tu número de identificación.');
      return;
    }
    if (!phone.trim()) {
      setErrorMessage('Por favor ingresa tu número de teléfono o WhatsApp.');
      return;
    }
    if (!address.trim()) {
      setErrorMessage('Por favor ingresa tu dirección.');
      return;
    }
    if (!paymentReference.trim()) {
      setErrorMessage('Por favor ingresa el número o código de comprobante de pago.');
      return;
    }
    if (password.length < 8) {
      setErrorMessage('La contraseña debe contener al menos 8 caracteres.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Las contraseñas no coinciden. Por favor verifícalas.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          documentType,
          documentNumber,
          phone,
          address,
          paymentReference,
          password,
          confirmPassword,
        }),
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
      <div className="w-full max-w-lg p-6 sm:p-10 glass-panel rounded-3xl glass-glow border border-amber-500/30 shadow-2xl animate-fade-in text-center mx-auto">
        <div className="w-16 h-16 bg-amber-500/10 text-amber-400 border border-amber-500/30 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Clock className="w-8 h-8 animate-pulse" />
        </div>
        <h2 className="text-2xl font-extrabold text-white mb-2">¡Registro y Pago Recibidos!</h2>
        <span className="inline-block px-3.5 py-1 bg-amber-500/20 text-amber-300 text-xs font-bold rounded-full mb-4 border border-amber-500/30">
          ESTADO: PENDIENTE DE APROBACIÓN
        </span>
        <p className="text-slate-300 text-sm leading-relaxed mb-6">
          Hola <strong className="text-white">{fullName}</strong>. Hemos recibido tu solicitud y la referencia de comprobante <strong className="text-amber-300 font-mono">#{paymentReference}</strong>. Tu cuenta está en proceso de validación por parte del equipo administrativo.
        </p>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 text-left text-xs text-slate-400 space-y-2.5 mb-6">
          <div className="flex items-center gap-2 text-slate-200 font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Datos personales y de identificación guardados</span>
          </div>
          <div className="flex items-center gap-2 text-slate-200 font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Comprobante de pago vinculado a tu cuenta</span>
          </div>
          <div className="flex items-center gap-2 text-amber-300 font-medium">
            <Clock className="w-4 h-4 text-amber-400 shrink-0" />
            <span>En espera de activación manual por el Director Académico</span>
          </div>
        </div>

        <a
          href="/login"
          className="inline-flex items-center justify-center w-full py-3 px-4 rounded-xl font-bold text-white bg-slate-800 hover:bg-slate-700 transition-colors border border-slate-700 text-sm shadow-md"
        >
          Ir a Iniciar Sesión
        </a>
      </div>
    );
  }

  return (
    <div className="w-full max-w-xl p-6 sm:p-8 glass-panel rounded-3xl glass-glow border border-slate-800 shadow-2xl mx-auto">
      <div className="mb-6 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-300 text-xs font-semibold mb-3">
          <ShieldCheck className="w-4 h-4" />
          <span>Matrícula y Registro Estudiantil</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Crear Cuenta</h2>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Completa tus datos para solicitar el acceso a la academia
        </p>
      </div>

      {errorMessage && (
        <div className="mb-5 p-4 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-start gap-3 text-red-400 text-xs sm:text-sm animate-fade-in">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* 1. Nombre Completo */}
        <div>
          <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
            Nombre Completo *
          </label>
          <div className="relative">
            <UserIcon className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Ej. Carlos Andrés Mendoza"
              className="w-full pl-10 pr-4 py-2.5 bg-slate-900/80 border border-slate-700/80 rounded-xl text-white placeholder-slate-500 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all"
            />
          </div>
        </div>

        {/* 2. Correo Electrónico */}
        <div>
          <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
            Correo Electrónico *
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="carlos@ejemplo.com"
              className="w-full pl-10 pr-4 py-2.5 bg-slate-900/80 border border-slate-700/80 rounded-xl text-white placeholder-slate-500 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all"
            />
          </div>
        </div>

        {/* 3. Identificación: Tipo y Número (2 Columnas) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Tipo Doc. *
            </label>
            <select
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-900/80 border border-slate-700/80 rounded-xl text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all"
            >
              <option value="CC">Cédula (CC)</option>
              <option value="CE">Extranjería (CE)</option>
              <option value="PASAPORTE">Pasaporte</option>
              <option value="NIT">NIT / RUT</option>
              <option value="TI">Tarjeta Id (TI)</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Número de Identificación *
            </label>
            <div className="relative">
              <FileText className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
              <input
                type="text"
                required
                value={documentNumber}
                onChange={(e) => setDocumentNumber(e.target.value)}
                placeholder="1098765432"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-900/80 border border-slate-700/80 rounded-xl text-white placeholder-slate-500 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all"
              />
            </div>
          </div>
        </div>

        {/* 4. Teléfono y Dirección (2 Columnas) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Teléfono / WhatsApp *
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+57 300 123 4567"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-900/80 border border-slate-700/80 rounded-xl text-white placeholder-slate-500 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Dirección de Residencia *
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Calle 100 # 15-20"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-900/80 border border-slate-700/80 rounded-xl text-white placeholder-slate-500 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all"
              />
            </div>
          </div>
        </div>

        {/* 5. Comprobante de Pago */}
        <div className="p-4 rounded-2xl bg-brand-950/40 border border-brand-500/20 space-y-2">
          <div className="flex items-center gap-2 text-brand-300 font-bold text-xs">
            <CreditCard className="w-4 h-4" />
            <span>Referencia del Comprobante de Pago *</span>
          </div>
          <input
            type="text"
            required
            value={paymentReference}
            onChange={(e) => setPaymentReference(e.target.value)}
            placeholder="Ej. TRANS-NEQUI-998822 / REF-BANCOLOMBIA"
            className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-mono"
          />
          <p className="text-[11px] text-slate-400">
            Ingresa el número de transacción o referencia de transferencia para que el Administrador active tu cuenta.
          </p>
        </div>

        {/* 6. Contraseñas con Verificación de Coincidencia (2 Columnas) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Contraseña *
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mín. 8 caracteres"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-900/80 border border-slate-700/80 rounded-xl text-white placeholder-slate-500 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                Confirmar Contraseña *
              </label>
              {passwordsMatch && (
                <span className="text-[11px] text-emerald-400 font-bold flex items-center gap-1">
                  <Check className="w-3 h-3" /> Coinciden
                </span>
              )}
              {passwordsMismatch && (
                <span className="text-[11px] text-rose-400 font-bold flex items-center gap-1">
                  <X className="w-3 h-3" /> No coinciden
                </span>
              )}
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repite tu contraseña"
                className={`w-full pl-10 pr-4 py-2.5 bg-slate-900/80 border rounded-xl text-white placeholder-slate-500 text-xs sm:text-sm focus:outline-none focus:ring-2 transition-all ${
                  passwordsMismatch
                    ? 'border-rose-500 focus:ring-rose-500'
                    : passwordsMatch
                    ? 'border-emerald-500/80 focus:ring-emerald-500'
                    : 'border-slate-700/80 focus:ring-brand-500'
                }`}
              />
            </div>
          </div>
        </div>

        <p className="text-[11px] text-slate-500">
          La contraseña debe incluir al menos 8 caracteres, 1 mayúscula, 1 minúscula y 1 número.
        </p>

        {/* Botón de Registro */}
        <button
          type="submit"
          disabled={loading || passwordsMismatch}
          className="w-full mt-3 py-3 px-4 rounded-xl font-bold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 focus:outline-none focus:ring-2 focus:ring-brand-400 transition-all shadow-lg shadow-brand-500/25 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed group cursor-pointer text-xs sm:text-sm"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Registrando y procesando solicitud...</span>
            </>
          ) : (
            <>
              <span>Registrarme y Solicitar Activación</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </button>
      </form>

      <div className="mt-6 pt-5 border-t border-slate-800 text-center">
        <p className="text-xs text-slate-400">
          ¿Ya tienes cuenta activa?{' '}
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
