import { Router } from 'express';

export function createAuthRouter(authController) {
  const router = Router();
  router.post('/login', authController.login);
  router.post('/register', authController.register);
  router.post('/register-company', authController.registerCompany);
  return router;
}