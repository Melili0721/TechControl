import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export class AuthService {
  constructor(authRepository) {
    this.authRepository = authRepository;
  }

  async login({ email, password }) {
    if (!email || !password) {
      const err = new Error('Ingresa un correo y contraseña válidos.');
      err.status = 400;
      throw err;
    }

    const user = await this.authRepository.findUserByEmail(email.trim().toLowerCase());
    if (!user || !user.activo || user.empresa_estado !== 'ACTIVA') {
      const err = new Error('Credenciales inválidas o cuenta inactiva.');
      err.status = 401;
      throw err;
    }

    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      const err = new Error('Credenciales inválidas o cuenta inactiva.');
      err.status = 401;
      throw err;
    }

    const token = jwt.sign(
      {
        userId: user.id,
        empresaId: user.empresa_id,
        rol: user.rol,
        nombre: user.nombre,
      },
      process.env.JWT_SECRET,
      { expiresIn: '12h' }
    );

    return {
      token,
      user: {
        id: user.id,
        empresaId: user.empresa_id,
        empresaNombre: user.empresa_nombre,
        nombre: user.nombre,
        email: user.email,
        rol: user.rol,
      },
    };
  }

  async registerUser({ empresaId = 1, nombre, email, password, rol = 'TECNICO' }) {
  const rolesValidos = ['EMPRESA', 'SUPERVISOR', 'TECNICO'];

  if (!nombre?.trim() || !email?.trim() || !password || password.length < 6) {
    const err = new Error('Completa nombre, email y contraseña (mínimo 6 caracteres).');
    err.status = 400;
    throw err;
  }

  if (!rolesValidos.includes(rol)) {
    const err = new Error('Rol inválido. Usa EMPRESA, SUPERVISOR o TECNICO.');
    err.status = 400;
    throw err;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = await this.authRepository.findUserByEmailAndEmpresa(Number(empresaId), normalizedEmail);

  if (existing) {
    const err = new Error('Ya existe un usuario con ese correo en esta empresa.');
    err.status = 409;
    throw err;
  }

  const passwordHash = await bcrypt.hash(password, 10);

  return this.authRepository.createUser({
    empresaId: Number(empresaId),
    nombre: nombre.trim(),
    email: normalizedEmail,
    passwordHash,
    rol,
  });
}

  async registerCompany({ empresaNombre, rncONit, nombre, email, password }) {
    if (!empresaNombre || !nombre || !email || !password || password.length < 6) {
      const err = new Error('Completa todos los campos (contraseña mínima de 6 caracteres).');
      err.status = 400;
      throw err;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    return this.authRepository.createCompanyAndOwner({
      empresaNombre: empresaNombre.trim(),
      rncONit,
      nombre: nombre.trim(),
      email: email.trim().toLowerCase(),
      passwordHash,
    });
  }
}