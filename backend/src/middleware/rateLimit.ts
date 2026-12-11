import type { Request, Response, NextFunction } from 'express';

// Tiny in-memory limiter for the public guest endpoint (single-process only).
export const rateLimit = (max: number, windowMs: number) => {
  const hits = new Map<string, { count: number; reset: number }>();
  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    const key = req.ip ?? 'unknown';
    const entry = hits.get(key);
    if (!entry || entry.reset < now) {
      hits.set(key, { count: 1, reset: now + windowMs });
      return next();
    }
    entry.count += 1;
    if (entry.count > max) {
      res.status(429).json({ error: 'too_many_requests' });
      return;
    }
    next();
  };
};
