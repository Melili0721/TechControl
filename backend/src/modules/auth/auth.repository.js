export class AuthRepository {
  constructor(pool) {
    this.pool = pool;
  }

  async findUserByEmail(email) {
    const [rows] = await this.pool.execute(
      `SELECT u.id, u.empresa_id, u.nombre, u.email, u.password_hash, u.rol, u.activo, e.nombre AS empresa_nombre, e.estado AS empresa_estado
       FROM usuarios u
       INNER JOIN empresas e ON e.id = u.empresa_id
       WHERE u.email = ?
       LIMIT 1`,
      [email]
    );
    return rows[0] || null;
  }

  async findUserByEmailAndEmpresa(empresaId, email) {
  const [rows] = await this.pool.execute(
    `SELECT id FROM usuarios WHERE empresa_id = ? AND email = ? LIMIT 1`,
    [empresaId, email]
  );
  return rows[0] || null;
}

async createUser({ empresaId, nombre, email, passwordHash, rol }) {
  const [result] = await this.pool.execute(
    `INSERT INTO usuarios (empresa_id, nombre, email, password_hash, rol)
     VALUES (?, ?, ?, ?, ?)`,
    [empresaId, nombre, email, passwordHash, rol]
  );
  return { id: result.insertId, empresaId, nombre, email, rol };
}

  async createCompanyAndOwner({ empresaNombre, rncONit, nombre, email, passwordHash }) {
    const conn = await this.pool.getConnection();
    try {
      await conn.beginTransaction();

      const [empRes] = await conn.execute(
        `INSERT INTO empresas (nombre, rnc_o_nit, estado) VALUES (?, ?, 'ACTIVA')`,
        [empresaNombre, rncONit || null]
      );
      const empresaId = empRes.insertId;

      const [userRes] = await conn.execute(
        `INSERT INTO usuarios (empresa_id, nombre, email, password_hash, rol) VALUES (?, ?, ?, ?, 'EMPRESA')`,
        [empresaId, nombre, email, passwordHash]
      );

      await conn.commit();
      return { id: userRes.insertId, empresaId, nombre, email, rol: 'EMPRESA' };
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }
}