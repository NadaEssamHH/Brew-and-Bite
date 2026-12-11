import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import type pg from 'pg';
import { makeOrdersRouter } from './routes/orders.js';

export const createApp = (db: pg.Pool, opts: { taxRate: number; corsOrigin?: string }) => {
  const app = express();
  app.use(cors({ origin: opts.corsOrigin ?? true }));
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => res.json({ ok: true }));
  app.use('/api/orders', makeOrdersRouter(db, opts.taxRate));

  // Malformed JSON -> 400, everything else -> 500 without leaking internals.
  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    if (err?.type === 'entity.parse.failed') {
      res.status(400).json({ error: 'invalid_json' });
      return;
    }
    console.error(err);
    res.status(500).json({ error: 'server_error' });
  });
  return app;
};
