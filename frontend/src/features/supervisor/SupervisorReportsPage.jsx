import { useEffect, useState } from 'react';
import { httpRequest } from '../../api/httpClient';

const badgeCls = {
  BORRADOR: 'bg-slate-800 text-slate-300 border-slate-700',
  ENVIADO: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  APROBADO: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  DEVUELTO: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
};

function formatDate(value) {
  if (!value) return '—';
  return String(value).slice(0, 10);
}

export default function SupervisorReportsPage() {
  const [reports, setReports] = useState([]);
  const [statusFilter, setStatusFilter] = useState('TODOS');
  const [loading, setLoading] = useState(true);
  const [submittingId, setSubmittingId] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [motivos, setMotivos] = useState({});

  async function loadReports() {
    try {
      setLoading(true);
      setError('');
      const res = await httpRequest('/reports');
      setReports(res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReports();
  }, []);

  async function handleReview(reportId, accion) {
    const comentario = (motivos[reportId] || '').trim();
    if (accion === 'DEVUELTO' && !comentario) {
      setError('Debes indicar el motivo de devolución del reporte.');
      return;
    }

    try {
      setSubmittingId(reportId);
      setError('');
      setMessage('');
      await httpRequest(`/reports/${reportId}/review`, {
        method: 'PATCH',
        body: JSON.stringify({ accion, comentario }),
      });
      setMessage(
        `Reporte #${reportId} marcado como ${accion === 'APROBADO' ? 'APROBADO' : 'DEVUELTO'}.`
      );
      await loadReports();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmittingId(null);
    }
  }

  const filteredReports =
    statusFilter === 'TODOS'
      ? reports
      : reports.filter((r) => r.estado === statusFilter);

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 text-sm text-slate-400">
        Cargando reportes semanales...
      </div>
    );
  }

  return (
    <section className="space-y-5 text-left">
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-white">Revisión de Reportes Semanales</h2>
            <p className="mt-1 text-xs text-slate-400">
              Verifica el monto calculado y aprueba o devuelve con motivo cada reporte enviado.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="estado-filtro" className="text-xs text-slate-400">
              Estado
            </label>
            <select
              id="estado-filtro"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 focus:border-indigo-500 focus:outline-none"
            >
              <option value="TODOS">Todos</option>
              <option value="ENVIADO">Enviados</option>
              <option value="APROBADO">Aprobados</option>
              <option value="DEVUELTO">Devueltos</option>
              <option value="BORRADOR">Borradores</option>
            </select>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
          >
            {error}
          </div>
        )}

        {message && (
          <div className="mt-4 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
            {message}
          </div>
        )}

        {filteredReports.length === 0 ? (
          <div className="mt-5 rounded-lg border border-dashed border-slate-800 p-8 text-center text-sm text-slate-400">
            No hay reportes para el filtro seleccionado.
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto rounded-lg border border-slate-800">
            <table className="w-full border-collapse text-sm">
              <thead className="bg-slate-950/80 text-xs uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-4 py-3 text-left">ID</th>
                  <th className="px-4 py-3 text-left">Semana</th>
                  <th className="px-4 py-3 text-left">Estado</th>
                  <th className="px-4 py-3 text-right">Total a Pagar</th>
                  <th className="px-4 py-3 text-left">Acciones / Motivo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredReports.map((rep) => {
                  const isBusy = submittingId === rep.id;
                  return (
                    <tr key={rep.id} className="align-middle hover:bg-slate-800/40">
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-slate-300">
                        #{rep.id}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-300">
                        {formatDate(rep.semana_inicio)} al {formatDate(rep.semana_fin)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span
                          className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                            badgeCls[rep.estado] || badgeCls.BORRADOR
                          }`}
                        >
                          {rep.estado}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right font-mono font-medium text-emerald-300">
                        RD$ {Number(rep.total_pagar).toFixed(2)}
                      </td>
                      <td className="px-4 py-3.5">
                        {rep.estado === 'ENVIADO' ? (
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="text"
                              placeholder="Motivo si devuelve..."
                              value={motivos[rep.id] || ''}
                              onChange={(e) =>
                                setMotivos((prev) => ({
                                  ...prev,
                                  [rep.id]: e.target.value,
                                }))
                              }
                              className="min-w-[190px] flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                            />
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleReview(rep.id, 'APROBADO')}
                              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {isBusy ? 'Guardando...' : 'Aprobar'}
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleReview(rep.id, 'DEVUELTO')}
                              className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              Devolver
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">
                            {rep.motivo_devolucion || 'Sin acciones pendientes'}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}