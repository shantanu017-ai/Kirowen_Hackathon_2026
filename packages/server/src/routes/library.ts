import { Router } from 'express';
import type { Queries } from '../db/queries.js';

export function makeLibraryRouter(queries: Queries): Router {
  const router = Router();

  router.get('/', (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const page = Math.max(1, parseInt(String(req.query.page || '1'), 10));
    const pageSize = Math.min(50, Math.max(1, parseInt(String(req.query.pageSize || '20'), 10)));

    const { items, total } = queries.searchLinks({ q, status, page, pageSize });
    res.json({ items, total, page, pageSize });
  });

  return router;
}
