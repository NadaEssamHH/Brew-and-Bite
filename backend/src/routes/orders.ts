import { Router } from 'express';
import type pg from 'pg';
import { makeOrderController } from '../controllers/orderController.js';
import { rateLimit } from '../middleware/rateLimit.js';

export const makeOrdersRouter = (db: pg.Pool, taxRate: number) => {
  const router = Router();
  const c = makeOrderController(db, taxRate);
  router.post('/', rateLimit(20, 60_000), c.create); // guest checkout: no auth (FR-13, FR-20)
  router.get('/:ref', c.getByRef);
  return router;
};
