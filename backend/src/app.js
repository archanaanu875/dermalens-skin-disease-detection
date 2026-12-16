import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { getDatabaseStatus } from './config/db.js';
import { createAuthRouter } from './routes/authRoutes.js';
import { createScanRouter } from './routes/scanRoutes.js';
import feedbackRoutes from './routes/feedbackRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

export function createApp(deps = {}) {
  const app = express();

  const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173';
  app.use(
    cors({
      origin: allowedOrigin === '*' ? true : allowedOrigin.split(',').map((o) => o.trim()),
      credentials: true,
    })
  );
  app.use(helmet());
  app.use(express.json({ limit: '2mb' }));

  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan('dev'));
  }

  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'skin-disease-backend',
      timestamp: new Date().toISOString(),
      database: getDatabaseStatus(),
    });
  });

  app.use('/api/auth', createAuthRouter(deps.authDeps));
  app.use('/api/scans', createScanRouter(deps.scanDeps));
  app.use('/api/feedback', feedbackRoutes);
  app.use('/api/admin', adminRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

export default createApp();
