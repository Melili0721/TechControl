import { useEffect, useMemo, useState } from 'react';
import { httpRequest } from '../../api/httpClient';

function getCurrentWeekRange() {
  const now = new Date();
  const day = now.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(now);
  monday.setDate(now.getDate() + diffToMonday);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  return {
    semanaInicio: monday.toISOString().slice(0, 10),
    semanaFin: sunday.toISOString().slice(0, 10),
  };
}

const inputCls =
  'mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30';

const badgeCls = {
  BORRADOR: 'bg-slate-800 text-slate-300 border-slate-700',
  ENVIADO: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  APROBADO: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  DEVUELTO: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
};

export default function TechnicianDashboardPage() {
  const defaultWeek = useMemo(() => getCurrentWeekRange(), []);

  const [catalogo, setCatalogo] = useState([]);
  const [trabajos, setTrabajos] = useState([]);
  const [reportes, setReportes] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);

  const [catalogoTrabajoId, setCatalogoTrabajoId] = useState('');
  const [fechaTrabajo, setFechaTrabajo] = useState(new Date().toISOString().slice(0, 10));
  const [precioAplicado, setPrecioAplicado] = useState('');
  const [observaciones, setObservaciones] = useState('');

  const [semanaInicio, setSemanaInicio] = useState(defaultWeek.semanaInicio);
  const [semanaFin, setSemanaFin] = useState(defaultWeek.semanaFin);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function loadAll() {
    try {
      setLoading(true);
      setError('');
      const [catRes, trabRes, repRes] = await Promise.all([
        httpRequest('/work-logs/catalogo'),
        httpRequest('/work-logs'),
        httpRequest('/reports'),
      ]);
      const cats = catRes.data || [];
      setCatalogo(cats);
      if (cats.length > 0 && !catalogoTrabajoId) {
        setCatalogoTrabajoId(String(cats[0].id));
        setPrecioAplicado(String(cats[0].tarifa_base));
      }
      setTrabajos(trabRes.data || []);
      setReportes(repRes.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  function handleCatalogChange(value) {
    setCatalogoTrabajoId(value);
    const found = catalogo.find((c) => String(c.id) === value);
    if (found) setPrecioAplicado(String(found.tarifa_base));
  }

  function toggleTrabajo(id) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleCreateWorkLog(e) {
    e.preventDefault();
    try {
      setSaving(true);
      setError('');
      setMessage('');
      await httpRequest('/work-logs', {
        method: 'POST',
        body: JSON.stringify({
          catalogoTrabajoId: Number(catalogoTrabajoId),
          fechaTrabajo,
          precioAplicado: precioAplicado === '' ? undefined : Number(precioAplicado),
          observaciones,
        }),
      });
      setObservaciones('');
      setMessage('Trabajo registrado correctamente.');
      await loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmitReport() {
    if (selectedIds.length === 0) {
      setError('Selecciona al menos un trabajo para enviar el reporte semanal.');
      return;
    }
    try {
      setSaving(true);
      setError('');
      setMessage('');
      const res = await httpRequest('/reports', {
        method: 'POST',
        body: JSON.stringify({
          semanaInicio,
          semanaFin,
          trabajoIds: selectedIds,
        }),
      });
      setSelectedIds([]);
      setMessage(
        `Reporte #${res.data.id} enviado (Total: RD$ ${Number(res.data.totalPagar).toFixed(2)}).`
      );
      await loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const totalSeleccionado = trabajos
    .filter((t) => selectedIds.includes(t.id))
    .reduce((sum, t) => sum + Number(t.precio_aplicado), 0);

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 text-sm text-slate-400">
        Cargando panel del técnico...
      </div>
    );
  }

  return (
    <div className="space-y-6 text-left">
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
        >
          {error}
        </div>
      )}
      {message && (
        <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
          {message}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-6 shadow-sm lg:col-span-5">
          <h2 className="text-base font-semibold text-white">Registrar trabajo diario</h2>
          <p className="mt-1 text-xs text-slate-400">
            El monto se toma del catálogo de tu empresa y puedes ajustarlo si aplica.
          </p>

          <form onSubmit={handleCreateWorkLog} className="mt-4 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300">Tipo de trabajo</label>
              <select
                className={inputCls}
                value={catalogoTrabajoId}
                onChange={(e) => handleCatalogChange(e.target.value)}
                required
              >
                {catalogo.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.nombre} (RD$ {Number(item.tarifa_base).toFixed(2)})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-300">Fecha</label>
                <input
                  type="date"
                  className={inputCls}
                  value={fechaTrabajo}
                  onChange={(e) => setFechaTrabajo(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300">
                  Precio aplicado (RD$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  className={inputCls}
                  value={precioAplicado}
                  onChange={(e) => setPrecioAplicado(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">Observaciones</label>
              <input
                type="text"
                className={inputCls}
                placeholder="Ej. Instalación FTTH completada"
                value={observaciones}
                onChange={(e) => setObservaciones(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? 'Guardando...' : 'Guardar trabajo'}
            </button>
          </form>
        </section>

        <div className="space-y-6 lg:col-span-7">
          <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-white">Mis trabajos registrados</h2>
                <p className="text-xs text-slate-400">
                  Selecciona los trabajos de la semana para armar tu reporte.
                </p>
              </div>
              <span className="rounded-full border border-slate-700 bg-slate-800 px-3 py-1 text-xs text-slate-300">
                {selectedIds.length} seleccionados
              </span>
            </div>

            {trabajos.length === 0 ? (
              <div className="mt-4 rounded-lg border border-dashed border-slate-800 p-8 text-center text-sm text-slate-400">
                No tienes trabajos registrados todavía.
              </div>
            ) : (
              <>
                <div className="mt-4 overflow-x-auto rounded-lg border border-slate-800">
                  <table className="w-full border-collapse text-sm">
                    <thead className="bg-slate-950/80 text-xs uppercase tracking-wider text-slate-400">
                      <tr>
                        <th className="px-3 py-2.5 text-left">Sel.</th>
                        <th className="px-3 py-2.5 text-left">Fecha</th>
                        <th className="px-3 py-2.5 text-left">Tipo</th>
                        <th className="px-3 py-2.5 text-right">Monto</th>
                        <th className="px-3 py-2.5 text-left">Observaciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {trabajos.map((t) => (
                        <tr key={t.id} className="hover:bg-slate-800/40">
                          <td className="px-3 py-2.5">
                            <input
                              type="checkbox"
                              className="h-4 w-4 rounded border-slate-600 bg-slate-900 accent-indigo-500"
                              checked={selectedIds.includes(t.id)}
                              onChange={() => toggleTrabajo(t.id)}
                            />
                          </td>
                          <td className="whitespace-nowrap px-3 py-2.5 text-slate-300">
                            {String(t.fecha_trabajo).slice(0, 10)}
                          </td>
                          <td className="px-3 py-2.5 font-medium text-slate-100">
                            {t.tipo_trabajo}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono text-emerald-300">
                            RD$ {Number(t.precio_aplicado).toFixed(2)}
                          </td>
                          <td className="px-3 py-2.5 text-slate-400">{t.observaciones || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-4 flex flex-wrap items-end justify-between gap-4 rounded-lg border border-slate-800 bg-slate-950/60 p-4">
                  <div className="flex flex-wrap gap-3">
                    <label className="text-xs text-slate-400">
                      Inicio
                      <input
                        type="date"
                        className={inputCls}
                        value={semanaInicio}
                        onChange={(e) => setSemanaInicio(e.target.value)}
                      />
                    </label>
                    <label className="text-xs text-slate-400">
                      Fin
                      <input
                        type="date"
                        className={inputCls}
                        value={semanaFin}
                        onChange={(e) => setSemanaFin(e.target.value)}
                      />
                    </label>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-xs text-slate-400">Total seleccionado</div>
                      <div className="font-mono text-base font-semibold text-white">
                        RD$ {totalSeleccionado.toFixed(2)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleSubmitReport}
                      disabled={saving || selectedIds.length === 0}
                      className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Enviar reporte semanal
                    </button>
                  </div>
                </div>
              </>
            )}
          </section>

          <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-6 shadow-sm">
            <h2 className="text-base font-semibold text-white">Mis reportes semanales</h2>

            {reportes.length === 0 ? (
              <div className="mt-4 rounded-lg border border-dashed border-slate-800 p-6 text-center text-sm text-slate-400">
                Aún no has enviado reportes.
              </div>
            ) : (
              <div className="mt-4 overflow-x-auto rounded-lg border border-slate-800">
                <table className="w-full border-collapse text-sm">
                  <thead className="bg-slate-950/80 text-xs uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-3 py-2.5 text-left">ID</th>
                      <th className="px-3 py-2.5 text-left">Semana</th>
                      <th className="px-3 py-2.5 text-left">Estado</th>
                      <th className="px-3 py-2.5 text-right">Total</th>
                      <th className="px-3 py-2.5 text-left">Motivo devolución</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {reportes.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-800/40">
                        <td className="px-3 py-2.5 font-mono text-slate-300">#{r.id}</td>
                        <td className="whitespace-nowrap px-3 py-2.5 text-slate-300">
                          {String(r.semana_inicio).slice(0, 10)} al{' '}
                          {String(r.semana_fin).slice(0, 10)}
                        </td>
                        <td className="px-3 py-2.5">
                          <span
                            className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                              badgeCls[r.estado] || badgeCls.BORRADOR
                            }`}
                          >
                            {r.estado}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono text-slate-100">
                          RD$ {Number(r.total_pagar).toFixed(2)}
                        </td>
                        <td className="px-3 py-2.5 text-slate-400">
                          {r.motivo_devolucion || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}