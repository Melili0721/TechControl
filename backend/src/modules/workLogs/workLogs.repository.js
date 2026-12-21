export class WorkLogsRepository {
  constructor(pool) {
    this.pool = pool;
  }

  async getCatalogoByEmpresa(empresaId) {
    const [rows] = await this.pool.execute(
      `SELECT id, nombre, tarifa_base
       FROM catalogo_trabajos
       WHERE empresa_id = ? AND activo = TRUE
       ORDER BY nombre ASC`,
      [empresaId]
    );
    return rows;
  }

  async getCatalogoItem(empresaId, catalogoId) {
    const [rows] = await this.pool.execute(
      `SELECT id, nombre, tarifa_base
       FROM catalogo_trabajos
       WHERE id = ? AND empresa_id = ? AND activo = TRUE
       LIMIT 1`,
      [catalogoId, empresaId]
    );
    return rows[0] || null;
  }

  async createTrabajo({ empresaId, tecnicoId, catalogoTrabajoId, fechaTrabajo, precioAplicado, observaciones }) {
    const [result] = await this.pool.execute(
      `INSERT INTO trabajos (empresa_id, tecnico_id, catalogo_trabajo_id, fecha_trabajo, precio_aplicado, observaciones)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [empresaId, tecnicoId, catalogoTrabajoId, fechaTrabajo, precioAplicado, observaciones || null]
    );
    return { id: result.insertId, precioAplicado };
  }

  async listTrabajos(empresaId, { tecnicoId } = {}) {
    const conditions = ['t.empresa_id = ?'];
    const params = [empresaId];

    if (tecnicoId) {
      conditions.push('t.tecnico_id = ?');
      params.push(tecnicoId);
    }

    const [rows] = await this.pool.execute(
      `SELECT t.id, t.tecnico_id, u.nombre AS tecnico_nombre, c.nombre AS tipo_trabajo,
              t.fecha_trabajo, t.precio_aplicado, t.observaciones
       FROM trabajos t
       INNER JOIN catalogo_trabajos c ON c.id = t.catalogo_trabajo_id
       INNER JOIN usuarios u ON u.id = t.tecnico_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY t.fecha_trabajo DESC, t.id DESC`,
      params
    );
    return rows;
  }
}