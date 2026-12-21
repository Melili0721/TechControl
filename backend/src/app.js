import express from 'express';
import cors from 'cors';
import { pool } from './config/db.js';
import { errorHandler } from './middlewares/errorHandler.js';

import { AuthRepository } from './modules/auth/auth.repository.js';
import { AuthService } from './modules/auth/auth.service.js';
import { AuthController } from './modules/auth/auth.controller.js';
import { createAuthRouter } from './modules/auth/auth.routes.js';

import { WorkLogsRepository } from './modules/workLogs/workLogs.repository.js';
import { WorkLogsService } from './modules/workLogs/workLogs.service.js';
import { WorkLogsController } from './modules/workLogs/workLogs.controller.js';
import { createWorkLogsRouter } from './modules/workLogs/workLogs.routes.js';

import { ReportsRepository } from './modules/reports/reports.repository.js';
import { ReportsService } from './modules/reports/reports.service.js';
import { ReportsController } from './modules/reports/reports.controller.js';
import { createReportsRouter } from './modules/reports/reports.routes.js';

export function createApp() {
  const app = express();

  app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'TechControl API' });
  });

  // Auth
  const authRouter = createAuthRouter(
    new AuthController(new AuthService(new AuthRepository(pool)))
  );
  app.use('/api/auth', authRouter);

  // Work Logs
  const workLogsRouter = createWorkLogsRouter(
    new WorkLogsController(new WorkLogsService(new WorkLogsRepository(pool)))
  );
  app.use('/api/work-logs', workLogsRouter);

  // Reports
  const reportsRouter = createReportsRouter(
    new ReportsController(new ReportsService(new ReportsRepository(pool)))
  );
  app.use('/api/reports', reportsRouter);

  app.use(errorHandler);
  return app;
}