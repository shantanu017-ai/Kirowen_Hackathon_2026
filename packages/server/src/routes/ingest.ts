import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import multer from 'multer';
import {
  normaliseUrl,
  isValidUrl,
  MAX_URLS_PER_INGEST,
} from '@necrolink/shared';
import { checkHealth } from '../services/healthChecker.js';
import { createJob, incrementChecked, addResult, updateJob } from '../jobs/jobQueue.js';
import type { Queries } from '../db/queries.js';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

function parseNetscapeBookmarks(html: string): string[] {
  const urls: string[] = [];
  const regex = /<A\s+[^>]*HREF="([^"]+)"[^>]*>/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    const href = match[1];
    if (href && (href.startsWith('http://') || href.startsWith('https://'))) {
      urls.push(href);
    }
  }
  return urls;
}

export function makeIngestRouter(queries: Queries): Router {
  const router = Router();

  async function processUrls(rawUrls: string[]): Promise<{ jobId: string; count: number }> {
    // Validate and deduplicate
    const valid = rawUrls.filter(isValidUrl);
    const seen = new Set<string>();
    const unique: string[] = [];
    for (const url of valid) {
      const norm = normaliseUrl(url);
      if (!seen.has(norm)) {
        seen.add(norm);
        unique.push(url);
      }
    }

    const batch = unique.slice(0, MAX_URLS_PER_INGEST);
    const job = createJob(batch.length);

    // Insert all as pending
    const records = batch.map((url) => ({
      id: uuidv4(),
      originalUrl: url,
      normalisedUrl: normaliseUrl(url),
      status: 'pending' as const,
      createdAt: new Date().toISOString(),
    }));

    for (const r of records) {
      queries.insertLink.run(r);
      addResult(job.jobId, { ...r });
    }

    if (batch.length === 0) {
      updateJob(job.jobId, { status: 'complete' });
      return { jobId: job.jobId, count: 0 };
    }

    // Process concurrently, max 5 at a time
    const CONCURRENCY = 5;
    let i = 0;

    async function processNext(): Promise<void> {
      if (i >= records.length) return;
      const record = records[i++];
      try {
        const result = await checkHealth(record.originalUrl);
        const isDead = result.status === 'dead';
        queries.updateLinkStatus.run({
          id: record.id,
          status: result.status === 'alive' ? 'alive' : 'dead',
          httpStatus: result.httpStatus ?? null,
          finalUrl: result.finalUrl ?? null,
          checkedAt: new Date().toISOString(),
        });
        const updated = queries.getLinkById(record.id);
        if (updated) addResult(job.jobId, updated);
        incrementChecked(job.jobId, isDead);
      } catch {
        queries.updateLinkStatus.run({
          id: record.id,
          status: 'dead',
          httpStatus: null,
          finalUrl: null,
          checkedAt: new Date().toISOString(),
        });
        incrementChecked(job.jobId, true);
      }
      return processNext();
    }

    // Fire and forget
    const workers = Array.from({ length: Math.min(CONCURRENCY, records.length) }, processNext);
    Promise.all(workers).catch(console.error);

    return { jobId: job.jobId, count: batch.length };
  }

  // POST /api/ingest  { urls: string[] }
  router.post('/', async (req, res, next) => {
    try {
      const { urls } = req.body as { urls?: unknown };
      if (!Array.isArray(urls)) {
        res.status(400).json({ error: 'urls must be an array' });
        return;
      }
      const result = await processUrls(urls.map(String));
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  // POST /api/ingest/bookmark  multipart file
  router.post('/bookmark', upload.single('file'), async (req, res, next) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: 'No file uploaded' });
        return;
      }
      const html = req.file.buffer.toString('utf-8');
      if (!html.includes('NETSCAPE-Bookmark-file')) {
        res.status(400).json({ error: 'Not a valid Netscape Bookmark file' });
        return;
      }
      const urls = parseNetscapeBookmarks(html);
      const result = await processUrls(urls);
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
