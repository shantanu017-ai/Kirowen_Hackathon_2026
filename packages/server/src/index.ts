import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import initSqlJs from 'sql.js';

import { requestLogger } from './middleware/requestLogger.js';
import { errorHandler } from './middleware/errorHandler.js';
import { migrate } from './db/migrate.js';
import { makeQueries } from './db/queries.js';
import { makeIngestRouter } from './routes/ingest.js';
import { makeJobRouter } from './routes/job.js';
import { makeArchiveRouter } from './routes/archive.js';
import { makeRestoreRouter } from './routes/restore.js';
import { makeLibraryRouter } from './routes/library.js';
import { makeExportRouter } from './routes/exportLib.js';
import type { Database } from './db/sqljs-types.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = parseInt(process.env.PORT ?? '3001', 10);
const DB_PATH = process.env.DATABASE_PATH ?? path.join(__dirname, '../data/necrolink.db');

// Ensure data directory exists
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

async function start() {
  // Init sql.js (pure WASM, no native build needed)
  const SQL = await initSqlJs();
  let db: Database;

  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer) as unknown as Database;
    console.log('[db] Loaded existing database from', DB_PATH);
  } else {
    db = new SQL.Database() as unknown as Database;
    console.log('[db] Created new in-memory database');
  }

  migrate(db);
  const queries = makeQueries(db);

  // Persist database to disk every 10 seconds
  const persistDb = () => {
    try {
      const data = (db as unknown as { export(): Uint8Array }).export();
      fs.writeFileSync(DB_PATH, Buffer.from(data));
    } catch (e) {
      console.error('[db] Failed to persist:', e);
    }
  };
  setInterval(persistDb, 10000);
  process.on('exit', persistDb);
  process.on('SIGINT', () => { persistDb(); process.exit(0); });
  process.on('SIGTERM', () => { persistDb(); process.exit(0); });

  const app = express();

  app.use(cors({ origin: '*' }));
  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(express.json({ limit: '10mb' }));
  app.use(requestLogger);

  // Health check
  app.get('/health', (_req, res) => {
    res.json({ ok: true, ts: Date.now() });
  });

  // Routes
  app.use('/api/ingest', makeIngestRouter(queries));
  app.use('/api/job', makeJobRouter());
  app.use('/api/archive', makeArchiveRouter(queries));
  app.use('/api/restore', makeRestoreRouter(queries));
  app.use('/api/library', makeLibraryRouter(queries));
  app.use('/api/export', makeExportRouter(queries));

  // Error handler (must be last)
  app.use(errorHandler);

  app.listen(PORT, () => {
    console.log(`[server] NecroLink API running on http://localhost:${PORT}`);
  });

  process.on('unhandledRejection', (reason) => {
    console.error('[server] Unhandled rejection:', reason);
  });
}

start().catch((e) => {
  console.error('[server] Fatal startup error:', e);
  process.exit(1);
});
