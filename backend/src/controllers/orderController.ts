import type { Request, Response, NextFunction } from 'express';
import type pg from 'pg';
import { validateOrder } from '../validation/orderValidation.js';
import { createOrder, findOrderByRef } from '../models/Order.js';

export const makeOrderController = (db: pg.Pool, taxRate: number) => ({
  create: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = validateOrder(req.body);
      if (!result.ok) {
        res.status(400).json({ error: 'validation_failed', fields: result.errors });
        return;
      }
      // TODO: once the menu table exists, look up each menuItemId here, reject unavailable
      // items and use the DB price instead of the client-sent unitPrice.
      const order = await createOrder(db, result.value, taxRate);
      res.status(201).json(order);
    } catch (err) {
      next(err);
    }
  },

  getByRef: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const ref = String(req.params.ref);
      if (!/^\d{6}$/.test(ref)) {
        res.status(400).json({ error: 'invalid_order_ref' });
        return;
      }
      const order = await findOrderByRef(db, ref);
      if (!order) {
        res.status(404).json({ error: 'not_found' });
        return;
      }
      res.json(order);
    } catch (err) {
      next(err);
    }
  },
});
