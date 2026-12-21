import jwt from 'jsonwebtoken';

export function authAndTenantMiddleware(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'Token de autenticación requerido.' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    if (!payload?.userId || !payload?.empresaId || !payload?.rol) {
      return res.status(403).json({ error: 'Contexto multiempresa inválido.' });
    }

    req.user = {
      id: payload.userId,
      empresaId: payload.empresaId,
      rol: payload.rol,
      nombre: payload.nombre,
    };

    return next();
  } catch {
    return res.status(401).json({ error: 'Token inválido o expirado.' });
  }
}

export function requireRole(...rolesPermitidos) {
  return (req, res, next) => {
    if (!req.user || !rolesPermitidos.includes(req.user.rol)) {
      return res.status(403).json({ error: 'No tienes permisos para esta acción.' });
    }
    return next();
  };
}