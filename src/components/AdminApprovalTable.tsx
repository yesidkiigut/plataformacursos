import React, { useState, useEffect } from 'react';
import {
  UserCheck,
  Clock,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Search,
  Mail,
  Calendar,
  CreditCard,
  DollarSign,
  Receipt,
  FileText,
  Phone,
  MapPin,
  IdCard
} from 'lucide-react';

interface PendingEntry {
  user: {
    id: string;
    email: string;
    fullName: string;
    documentType?: string | null;
    documentNumber?: string | null;
    phone?: string | null;
    address?: string | null;
    role: string;
    status: string;
    createdAt: string;
  };
  payment: {
    id: string;
    referenceNumber: string;
    amount: number;
    status: string;
    receiptUrl?: string | null;
    createdAt: string;
  } | null;
}

export const AdminApprovalTable: React.FC = () => {
  const [entries, setEntries] = useState<PendingEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedReceipt, setSelectedReceipt] = useState<string | null>(null);

  const fetchPendingData = async () => {
    setLoading(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/pending');
      if (res.status === 401) {
        window.location.href = '/login?expired=1';
        return;
      }
      const data = await res.json();
      if (res.ok && data.data) {
        setEntries(data.data);
      } else {
        setFeedback({ type: 'error', message: data.error || 'Error al cargar registros pendientes.' });
      }
    } catch {
      setFeedback({ type: 'error', message: 'Error de conexión con el servidor API.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingData();
  }, []);

  const handleApprove = async (userId: string, userFullName: string, paymentId?: string) => {
    setProcessingId(userId);
    setFeedback(null);

    try {
      const res = await fetch('/api/admin/approve-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetUserId: userId,
          paymentId: paymentId,
          reason: `Aprobación de suscripción y verificación de pago para ${userFullName}`,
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
          message: `¡Estudiante ${userFullName} aprobado! Se ha activado su acceso y se ha despachado el correo de bienvenida.`,
        });
        // Optimistic UI removal
        setEntries((prev) => prev.filter((item) => item.user.id !== userId));
      } else {
        setFeedback({
          type: 'error',
          message: data.error || 'Error al procesar la aprobación.',
        });
      }
    } catch {
      setFeedback({
        type: 'error',
        message: 'No se pudo comunicar con el servidor para procesar la aprobación.',
      });
    } finally {
      setProcessingId(null);
    }
  };

  const filteredEntries = entries.filter((item) => {
    const term = searchTerm.toLowerCase();
    return (
      item.user.fullName.toLowerCase().includes(term) ||
      item.user.email.toLowerCase().includes(term) ||
      (item.user.documentNumber?.toLowerCase().includes(term) ?? false) ||
      (item.user.phone?.toLowerCase().includes(term) ?? false) ||
      (item.payment?.referenceNumber.toLowerCase().includes(term) ?? false)
    );
  });

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {feedback && (
        <div
          className={`p-4 rounded-xl flex items-start gap-3 text-sm animate-fade-in border shadow-lg ${
            feedback.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
              : 'bg-red-500/10 border-red-500/30 text-red-400'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle className="w-5 h-5 shrink-0 mt-0.5 text-emerald-400" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-400" />
          )}
          <span className="font-medium">{feedback.message}</span>
        </div>
      )}

      {/* Control & Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Buscar por nombre, cédula, email, cel o pago..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-900/90 border border-slate-800 rounded-xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          <span className="text-xs text-slate-400">
            <strong className="text-white">{filteredEntries.length}</strong> solicitudes pendientes
          </span>
          <button
            onClick={fetchPendingData}
            disabled={loading}
            className="flex items-center gap-2 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-brand-400' : ''}`} />
            <span>Refrescar</span>
          </button>
        </div>
      </div>

      {/* Table Card */}
      <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden shadow-2xl">
        {loading ? (
          <div className="p-16 text-center text-slate-400 space-y-3">
            <RefreshCw className="w-8 h-8 animate-spin text-brand-500 mx-auto" />
            <p className="text-sm font-medium">Cargando solicitudes de suscripción y pagos...</p>
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="p-16 text-center text-slate-400 space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto text-emerald-400">
              <CheckCircle className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-white">Bandeja de Aprobaciones al Día</h3>
            <p className="text-xs max-w-sm mx-auto text-slate-400">
              No hay pagos ni usuarios pendientes de activación en este momento.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="px-6 py-4 font-semibold">Estudiante</th>
                  <th className="px-6 py-4 font-semibold">Identificación & Contacto</th>
                  <th className="px-6 py-4 font-semibold">Comprobante de Pago</th>
                  <th className="px-6 py-4 font-semibold">Monto</th>
                  <th className="px-6 py-4 font-semibold">Fecha Registro</th>
                  <th className="px-6 py-4 font-semibold text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredEntries.map(({ user, payment }) => {
                  const isProcessing = processingId === user.id;
                  return (
                    <tr key={user.id} className="hover:bg-slate-800/25 transition-colors">
                      {/* User Info */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-600 flex items-center justify-center font-bold text-xs text-white shadow-md shrink-0">
                            {user.fullName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-semibold text-white">{user.fullName}</div>
                            <div className="text-xs text-slate-400 flex items-center gap-1">
                              <Mail className="w-3 h-3 text-slate-500 shrink-0" />
                              <span>{user.email}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Document & Contact Info */}
                      <td className="px-6 py-4 text-xs space-y-1">
                        <div className="flex items-center gap-1.5 text-slate-200 font-medium">
                          <IdCard className="w-3.5 h-3.5 text-brand-400 shrink-0" />
                          <span className="font-mono bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800">
                            {user.documentType || 'CC'}: {user.documentNumber || 'N/A'}
                          </span>
                        </div>
                        {user.phone && (
                          <div className="flex items-center gap-1.5 text-slate-400">
                            <Phone className="w-3 h-3 text-slate-500 shrink-0" />
                            <span>{user.phone}</span>
                          </div>
                        )}
                        {user.address && (
                          <div className="flex items-center gap-1.5 text-slate-400">
                            <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
                            <span className="truncate max-w-[180px]" title={user.address}>{user.address}</span>
                          </div>
                        )}
                      </td>

                      {/* Payment Record Info */}
                      <td className="px-6 py-4">
                        {payment ? (
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5 font-mono text-xs text-amber-300 font-semibold">
                              <Receipt className="w-3.5 h-3.5 text-amber-400" />
                              <span>{payment.referenceNumber}</span>
                            </div>
                            {payment.receiptUrl ? (
                              <button
                                onClick={() => setSelectedReceipt(payment.receiptUrl!)}
                                className="text-[11px] text-brand-400 hover:text-brand-300 flex items-center gap-1 underline underline-offset-2 cursor-pointer"
                              >
                                <FileText className="w-3 h-3" />
                                <span>Ver Comprobante</span>
                              </button>
                            ) : (
                              <span className="text-[10px] text-slate-500">Ref. manual ingresada</span>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-500 italic">Sin comprobante</span>
                        )}
                      </td>

                      {/* Amount */}
                      <td className="px-6 py-4">
                        {payment ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 text-xs font-bold border border-emerald-500/20">
                            <DollarSign className="w-3 h-3" />
                            <span>{Number(payment.amount).toFixed(2)} USD</span>
                          </span>
                        ) : (
                          <span className="text-xs text-slate-500">-</span>
                        )}
                      </td>

                      {/* Date */}
                      <td className="px-6 py-4 text-xs text-slate-400">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-500" />
                          <span>{new Date(user.createdAt).toLocaleDateString()}</span>
                        </div>
                      </td>

                      {/* Action Button */}
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleApprove(user.id, user.fullName, payment?.id)}
                          disabled={isProcessing}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 transition-all shadow-md shadow-emerald-600/20 cursor-pointer"
                        >
                          {isProcessing ? (
                            <>
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              <span>Activando...</span>
                            </>
                          ) : (
                            <>
                              <UserCheck className="w-3.5 h-3.5" />
                              <span>Aprobar y Activar</span>
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Visualizador de Comprobante */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel p-6 rounded-2xl max-w-lg w-full space-y-4 border border-slate-700 shadow-2xl">
            <div className="flex justify-between items-center">
              <h4 className="text-base font-bold text-white flex items-center gap-2">
                <Receipt className="w-5 h-5 text-brand-400" />
                <span>Comprobante de Pago</span>
              </h4>
              <button
                onClick={() => setSelectedReceipt(null)}
                className="text-slate-400 hover:text-white text-xs px-2.5 py-1 bg-slate-800 rounded-lg cursor-pointer"
              >
                Cerrar
              </button>
            </div>
            <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-900 flex items-center justify-center p-2">
              <img
                src={selectedReceipt}
                alt="Comprobante de pago"
                className="max-h-96 w-full object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
