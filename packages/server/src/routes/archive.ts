import { Router } from 'express';
import { checkAvailability, getLastGoodCapture } from '../services/waybackClient.js';
import type { Queries } from '../db/queries.js';

export function makeArchiveRouter(queries: Queries): Router {
  const router = Router();

  router.post('/', async (req, res, next) => {
    try {
      const { linkId } = req.body as { linkId?: string };
      if (!linkId) {
        res.status(400).json({ error: 'linkId required' });
        return;
      }

      const link = queries.getLinkById(linkId);
      if (!link) {
        res.status(404).json({ error: 'Link not found' });
        return;
      }

      if (link.status !== 'dead' && link.status !== 'pending') {
        // Already processed — return current state
        res.json(link);
        return;
      }

      const snapshot = await checkAvailability(link.originalUrl);

      if (!snapshot.available || !snapshot.url) {
        queries.updateStatusOnly.run({ status: 'unrecoverable', id: linkId });
        const updated = queries.getLinkById(linkId);
        res.json(updated);
        return;
      }

      // Get last-good capture date for "date of death" display
      const capturedAt = snapshot.timestamp
        ? new Date(
            Number(snapshot.timestamp.slice(0, 4)),
            Number(snapshot.timestamp.slice(4, 6)) - 1,
            Number(snapshot.timestamp.slice(6, 8))
          ).toISOString()
        : (await getLastGoodCapture(link.originalUrl)) ?? new Date().toISOString();

      queries.updateSnapshot.run({
        id: linkId,
        snapshotUrl: snapshot.url,
        snapshotCapturedAt: capturedAt,
        status: 'archiving',
      });

      const updated = queries.getLinkById(linkId);
      res.json(updated);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
