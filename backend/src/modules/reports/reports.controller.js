export class ReportsController {
  constructor(reportsService) {
    this.reportsService = reportsService;
  }

  list = async (req, res, next) => {
    try {
      const { estado } = req.query;
      const reports = await this.reportsService.listReports(req.user, { estado });
      return res.status(200).json({ data: reports });
    } catch (err) {
      return next(err);
    }
  };

  submit = async (req, res, next) => {
  try {
    const data = await this.reportsService.submitReport(req.user, req.body);
    return res.status(201).json({ data });
  } catch (err) {
    return next(err);
  }
};

  review = async (req, res, next) => {
    try {
      const reporteId = Number(req.params.id);
      const { accion, comentario } = req.body;

      if (!Number.isInteger(reporteId) || reporteId <= 0) {
        return res.status(400).json({ error: 'ID de reporte inválido' });
      }

      const result = await this.reportsService.reviewReport(req.user, reporteId, {
        accion,
        comentario,
      });
      return res.status(200).json({ data: result });
    } catch (err) {
      if (err.message === 'ACCION_INVALIDA') {
        return res.status(400).json({ error: 'Acción inválida. Use APROBADO o DEVUELTO.' });
      }
      if (err.message === 'MOTIVO_REQUERIDO') {
        return res.status(400).json({ error: 'Debes indicar el motivo de devolución.' });
      }
      if (err.message === 'REPORTE_NO_DISPONIBLE') {
        return res.status(404).json({ error: 'Reporte no encontrado o no está en estado ENVIADO.' });
      }
      return next(err);
    }
  };
}