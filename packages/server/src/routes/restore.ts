import { Router } from 'express';
import { fetchSnapshotText } from '../services/waybackClient.js';
import { reconstruct } from '../services/llmClient.js';
import type { Queries } from '../db/queries.js';

export function makeRestoreRouter(queries: Queries): Router {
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

      if (!link.snapshotUrl) {
        res.status(400).json({ error: 'No snapshot URL — run /api/archive first' });
        return;
      }

      // If already resurrected, return as-is
      if (link.status === 'resurrected' && link.restored) {
        res.json(link);
        return;
      }

      const { text, title: htmlTitle } = await fetchSnapshotText(link.snapshotUrl);

      if (!text || text.length < 50) {
        queries.updateStatusOnly.run({ status: 'unrecoverable', id: linkId });
        res.json(queries.getLinkById(linkId));
        return;
      }

      const restored = await reconstruct(text, link.snapshotUrl);

      if (!restored) {
        queries.updateStatusOnly.run({ status: 'unrecoverable', id: linkId });
        res.json(queries.getLinkById(linkId));
        return;
      }

      // If LLM title is generic, prefer HTML title
      const finalTitle =
        restored.title === 'Archived Page' && htmlTitle ? htmlTitle : restored.title;

      queries.updateRestored.run({
        id: linkId,
        restoredTitle: finalTitle,
        restoredSummary: restored.summary,
        restoredKeyPoints: JSON.stringify(restored.keyPoints),
        restoredCategory: restored.category,
        restoredAt: restored.restoredAt,
        sourceSnapshotUrl: restored.sourceSnapshotUrl,
      });

      const updated = queries.getLinkById(linkId);
      res.json(updated);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
