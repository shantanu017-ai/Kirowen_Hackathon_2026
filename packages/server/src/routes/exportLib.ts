import { Router } from 'express';
import type { Queries } from '../db/queries.js';

export function makeExportRouter(queries: Queries): Router {
  const router = Router();

  router.get('/', (_req, res) => {
    const all = queries.getAllLinks();
    const filename = `necrolink-export-${new Date().toISOString().slice(0, 10)}.json`;
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Type', 'application/json');
    res.send(JSON.stringify(all, null, 2));
  });

  return router;
}
