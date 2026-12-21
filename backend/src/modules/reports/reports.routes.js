import { Router } from 'express';
import { authAndTenantMiddleware, requireRole } from '../../middlewares/tenantMiddleware.js';

export function createReportsRouter(reportsController) {
  const router = Router();

  router.use(authAndTenantMiddleware);

  router.get('/', requireRole('EMPRESA', 'SUPERVISOR', 'TECNICO'), reportsController.list);
  router.post('/', requireRole('TECNICO'), reportsController.submit);
  router.patch('/:id/review', requireRole('SUPERVISOR'), reportsController.review);

  return router;
}