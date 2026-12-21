export class WorkLogsService {
  constructor(workLogsRepository) {
    this.workLogsRepository = workLogsRepository;
  }

  async getCatalogo(user) {
    return this.workLogsRepository.getCatalogoByEmpresa(user.empresaId);
  }

  async list(user) {
    const filter = user.rol === 'TECNICO' ? { tecnicoId: user.id } : {};
    return this.workLogsRepository.listTrabajos(user.empresaId, filter);
  }

  async create(user, { catalogoTrabajoId, fechaTrabajo, precioAplicado, observaciones }) {
    if (!catalogoTrabajoId || !fechaTrabajo) {
      const err = new Error('Selecciona un tipo de trabajo y una fecha válida.');
      err.status = 400;
      throw err;
    }

    const item = await this.workLogsRepository.getCatalogoItem(user.empresaId, Number(catalogoTrabajoId));
    if (!item) {
      const err = new Error('Tipo de trabajo no encontrado para tu empresa.');
      err.status = 404;
      throw err;
    }

    const precio =
      precioAplicado !== undefined && precioAplicado !== ''
        ? Number(precioAplicado)
        : Number(item.tarifa_base);

    if (Number.isNaN(precio) || precio < 0) {
      const err = new Error('El precio debe ser un monto válido mayor o igual a 0.');
      err.status = 400;
      throw err;
    }

    return this.workLogsRepository.createTrabajo({
      empresaId: user.empresaId,
      tecnicoId: user.id,
      catalogoTrabajoId: item.id,
      fechaTrabajo,
      precioAplicado: precio.toFixed(2),
      observaciones: observaciones?.trim(),
    });
  }
}