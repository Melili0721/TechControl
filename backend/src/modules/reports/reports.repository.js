export class ReportsRepository {
  constructor(pool) {
    this.pool = pool;
  }

  async submitWeeklyReport({ empresaId, tecnicoId, semanaInicio, semanaFin, trabajoIds }) {
  const conn = await this.pool.getConnection();
  try {
    await conn.beginTransaction();

    const placeholders = trabajoIds.map(() => '?').join(',');
    const [trabajos] = await conn.execute(
      `SELECT id, precio_aplicado
       FROM trabajos
       WHERE empresa_id = ? AND tecnico_id = ? AND id IN (${placeholders})`,
      [empresaId, tecnicoId, ...trabajoIds]
    );

    if (trabajos.length !== trabajoIds.length) {
      throw new Error('TRABAJOS_INVALIDOS');
    }

    const totalPagar = trabajos
      .reduce((acc, row) => acc + Number(row.precio_aplicado), 0)
      .toFixed(2);

    const [existing] = await conn.execute(
      `SELECT id, estado
       FROM reportes_semanales
       WHERE empresa_id = ? AND tecnico_id = ? AND semana_inicio = ?
       LIMIT 1`,
      [empresaId, tecnicoId, semanaInicio]
    );

    let reporteId;

    if (existing.length > 0) {
      reporteId = existing[0].id;
      if (existing[0].estado === 'APROBADO') {
        throw new Error('REPORTE_APROBADO');
      }
      await conn.execute(
        `UPDATE reportes_semanales
         SET semana_fin = ?, estado = 'ENVIADO', total_pagar = ?, motivo_devolucion = NULL
         WHERE id = ? AND empresa_id = ?`,
        [semanaFin, totalPagar, reporteId, empresaId]
      );
      await conn.execute(
        `DELETE FROM detalle_reporte_trabajos WHERE reporte_id = ?`,
        [reporteId]
      );
    } else {
      const [ins] = await conn.execute(
        `INSERT INTO reportes_semanales
          (empresa_id, tecnico_id, semana_inicio, semana_fin, estado, total_pagar)
         VALUES (?, ?, ?, ?, 'ENVIADO', ?)`,
        [empresaId, tecnicoId, semanaInicio, semanaFin, totalPagar]
      );
      reporteId = ins.insertId;
    }

    for (const t of trabajos) {
      await conn.execute(
        `INSERT INTO detalle_reporte_trabajos (reporte_id, trabajo_id) VALUES (?, ?)`,
        [reporteId, t.id]
      );
    }

    await conn.commit();
    return { id: reporteId, estado: 'ENVIADO', totalPagar };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

  async findByEmpresa(empresaId, { tecnicoId, estado } = {}) {
    const conditions = ['empresa_id = ?'];
    const params = [empresaId];

    if (tecnicoId) {
      conditions.push('tecnico_id = ?');
      params.push(tecnicoId);
    }
    if (estado) {
      conditions.push('estado = ?');
      params.push(estado);
    }

    const [rows] = await this.pool.execute(
      `SELECT id, tecnico_id, semana_inicio, semana_fin, estado, total_pagar, motivo_devolucion
       FROM reportes_semanales
       WHERE ${conditions.join(' AND ')}
       ORDER BY semana_inicio DESC`,
      params
    );
    return rows;
  }

  async updateReviewStatus({ empresaId, reporteId, supervisorId, accion, comentario }) {
    const conn = await this.pool.getConnection();
    try {
      await conn.beginTransaction();

      const nuevoEstado = accion === 'APROBADO' ? 'APROBADO' : 'DEVUELTO';
      const motivo = accion === 'DEVUELTO' ? comentario : null;

      const [result] = await conn.execute(
        `UPDATE reportes_semanales
         SET estado = ?, motivo_devolucion = ?
         WHERE id = ? AND empresa_id = ? AND estado = 'ENVIADO'`,
        [nuevoEstado, motivo, reporteId, empresaId]
      );

      if (result.affectedRows === 0) {
        throw new Error('REPORTE_NO_DISPONIBLE');
      }

      await conn.execute(
        `INSERT INTO revisiones_reporte (empresa_id, reporte_id, supervisor_id, accion, comentario)
         VALUES (?, ?, ?, ?, ?)`,
        [empresaId, reporteId, supervisorId, accion, comentario || null]
      );

      await conn.commit();
      return { id: reporteId, estado: nuevoEstado };
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }
}