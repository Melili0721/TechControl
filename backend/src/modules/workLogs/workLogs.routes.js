// workLogs.routes.js
import { Router } from 'express';
import { authAndTenantMiddleware, requireRole } from '../../middlewares/tenantMiddleware.js';

export function createWorkLogsRouter(controller) {
  const router = Router();
  router.use(authAndTenantMiddleware);

  router.get('/catalogo', requireRole('EMPRESA', 'SUPERVISOR', 'TECNICO'), controller.catalogo);
  router.get('/', requireRole('EMPRESA', 'SUPERVISOR', 'TECNICO'), controller.list);
  router.post('/', requireRole('TECNICO'), controller.create);

  return router;
}