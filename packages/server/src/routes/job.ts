import { Router } from 'express';
import { getJob } from '../jobs/jobQueue.js';

export function makeJobRouter(): Router {
  const router = Router();

  router.get('/:jobId', (req, res) => {
    const job = getJob(req.params.jobId);
    if (!job) {
      res.status(404).json({ error: 'Job not found' });
      return;
    }
    res.json(job);
  });

  return router;
}
