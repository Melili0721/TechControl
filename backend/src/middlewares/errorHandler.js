export function errorHandler(err, _req, res, _next) {
  console.error('[TechControl Error]', err);
  const status = err.status || 500;
  const message = status < 500 ? err.message : 'Error interno del servidor.';
  return res.status(status).json({ error: message });
}