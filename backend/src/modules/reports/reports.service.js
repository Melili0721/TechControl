export class ReportsService {
  constructor(reportsRepository) {
    this.reportsRepository = reportsRepository;
  }

  async listReports(user, filters) {
    const scopedFilters =
      user.rol === 'TECNICO' ? { ...filters, tecnicoId: user.id } : filters;
    return this.reportsRepository.findByEmpresa(user.empresaId, scopedFilters);
  }

  async reviewReport(user, reporteId, { accion, comentario }) {
    if (!['APROBADO', 'DEVUELTO'].includes(accion)) {
      throw new Error('ACCION_INVALIDA');
    }
    if (accion === 'DEVUELTO' && (!comentario || !comentario.trim())) {
      throw new Error('MOTIVO_REQUERIDO');
    }

    return this.reportsRepository.updateReviewStatus({
      empresaId: user.empresaId,
      reporteId,
      supervisorId: user.id,
      accion,
      comentario: comentario?.trim(),
    });
  }

  async submitReport(user, { semanaInicio, semanaFin, trabajoIds }) {
  if (!semanaInicio || !semanaFin || !Array.isArray(trabajoIds) || trabajoIds.length === 0) {
    const err = new Error('Debes indicar semanaInicio, semanaFin y al menos un trabajo.');
    err.status = 400;
    throw err;
  }

  try {
    return await this.reportsRepository.submitWeeklyReport({
      empresaId: user.empresaId,
      tecnicoId: user.id,
      semanaInicio,
      semanaFin,
      trabajoIds: trabajoIds.map(Number),
    });
  } catch (err) {
    if (err.message === 'TRABAJOS_INVALIDOS') {
      const e = new Error('Uno o más trabajos no pertenecen a tu cuenta o empresa.');
      e.status = 400;
      throw e;
    }
    if (err.message === 'REPORTE_APROBADO') {
      const e = new Error('El reporte de esa semana ya fue aprobado.');
      e.status = 409;
      throw e;
    }
    throw err;
  }
}
}