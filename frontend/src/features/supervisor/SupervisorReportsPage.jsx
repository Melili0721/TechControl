import { useEffect, useState } from 'react';
import { httpRequest } from '../../api/httpClient';

export default function SupervisorReportsPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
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
      setError('');
      await httpRequest(`/reports/${reportId}/review`, {
        method: 'PATCH',
        body: JSON.stringify({ accion, comentario }),
      });
      await loadReports();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <p>Cargando reportes semanales...</p>;

  return (
    <section>
      <h2>Revisión de Reportes Semanales</h2>
      {error && <p role="alert" style={{ color: '#b91c1c' }}>{error}</p>}

      {reports.length === 0 ? (
        <p>No hay reportes registrados.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Semana</th>
              <th>Estado</th>
              <th>Total a Pagar</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {reports.map((rep) => (
              <tr key={rep.id}>
                <td>#{rep.id}</td>
                <td>{rep.semana_inicio} al {rep.semana_fin}</td>
                <td>{rep.estado}</td>
                <td>RD$ {Number(rep.total_pagar).toFixed(2)}</td>
                <td>
                  {rep.estado === 'ENVIADO' ? (
                    <>
                      <input
                        type="text"
                        placeholder="Motivo si devuelve..."
                        value={motivos[rep.id] || ''}
                        onChange={(e) =>
                          setMotivos((prev) => ({ ...prev, [rep.id]: e.target.value }))
                        }
                      />
                      <button onClick={() => handleReview(rep.id, 'APROBADO')}>Aprobar</button>
                      <button onClick={() => handleReview(rep.id, 'DEVUELTO')}>Devolver</button>
                    </>
                  ) : (
                    <span>{rep.motivo_devolucion || 'Sin acciones pendientes'}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}