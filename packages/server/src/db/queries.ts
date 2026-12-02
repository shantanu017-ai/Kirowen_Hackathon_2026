import type { LinkRecord, LinkStatus } from '@necrolink/shared';

// sql.js Database interface we actually use
interface SqlJsStatement {
  bind(params: unknown[]): void;
  step(): boolean;
  getAsObject(): Record<string, unknown>;
  free(): void;
}

interface SqlJsDB {
  run(sql: string, params?: unknown[]): void;
  prepare(sql: string): SqlJsStatement;
  exec(sql: string): void;
}

function rowToLinkRecord(row: Record<string, unknown>): LinkRecord {
  const record: LinkRecord = {
    id: row['id'] as string,
    originalUrl: row['originalUrl'] as string,
    normalisedUrl: row['normalisedUrl'] as string,
    status: row['status'] as LinkStatus,
    createdAt: row['createdAt'] as string,
  };
  if (row['httpStatus'] != null) record.httpStatus = row['httpStatus'] as number;
  if (row['finalUrl']) record.finalUrl = row['finalUrl'] as string;
  if (row['checkedAt']) record.checkedAt = row['checkedAt'] as string;
  if (row['snapshotUrl']) record.snapshotUrl = row['snapshotUrl'] as string;
  if (row['snapshotCapturedAt']) record.snapshotCapturedAt = row['snapshotCapturedAt'] as string;
  if (row['restoredTitle']) {
    record.restored = {
      title: row['restoredTitle'] as string,
      summary: (row['restoredSummary'] as string) || '',
      keyPoints: row['restoredKeyPoints']
        ? (JSON.parse(row['restoredKeyPoints'] as string) as string[])
        : [],
      category: (row['restoredCategory'] as string) || 'Other',
      restoredAt: (row['restoredAt'] as string) || '',
      sourceSnapshotUrl: (row['sourceSnapshotUrl'] as string) || '',
    };
  }
  return record;
}

function getOne(db: SqlJsDB, sql: string, params: unknown[]): Record<string, unknown> | undefined {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const row = stmt.step() ? stmt.getAsObject() : undefined;
  stmt.free();
  return row;
}

function getAll(db: SqlJsDB, sql: string, params: unknown[]): Record<string, unknown>[] {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows: Record<string, unknown>[] = [];
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return rows;
}

export function makeQueries(db: SqlJsDB) {
  return {
    insertLink: {
      run: (p: { id: string; originalUrl: string; normalisedUrl: string; status: string; createdAt: string }) => {
        db.run(
          `INSERT OR IGNORE INTO links (id, originalUrl, normalisedUrl, status, createdAt) VALUES (?, ?, ?, ?, ?)`,
          [p.id, p.originalUrl, p.normalisedUrl, p.status, p.createdAt]
        );
      },
    },

    updateLinkStatus: {
      run: (p: { id: string; status: string; httpStatus: number | null; finalUrl: string | null; checkedAt: string | null }) => {
        db.run(
          `UPDATE links SET status=?, httpStatus=?, finalUrl=?, checkedAt=? WHERE id=?`,
          [p.status, p.httpStatus, p.finalUrl, p.checkedAt, p.id]
        );
      },
    },

    updateSnapshot: {
      run: (p: { id: string; snapshotUrl: string; snapshotCapturedAt: string; status: string }) => {
        db.run(
          `UPDATE links SET snapshotUrl=?, snapshotCapturedAt=?, status=? WHERE id=?`,
          [p.snapshotUrl, p.snapshotCapturedAt, p.status, p.id]
        );
      },
    },

    updateRestored: {
      run: (p: {
        id: string; restoredTitle: string; restoredSummary: string;
        restoredKeyPoints: string; restoredCategory: string;
        restoredAt: string; sourceSnapshotUrl: string;
      }) => {
        db.run(
          `UPDATE links SET restoredTitle=?, restoredSummary=?, restoredKeyPoints=?,
           restoredCategory=?, restoredAt=?, sourceSnapshotUrl=?, status='resurrected' WHERE id=?`,
          [p.restoredTitle, p.restoredSummary, p.restoredKeyPoints,
           p.restoredCategory, p.restoredAt, p.sourceSnapshotUrl, p.id]
        );
      },
    },

    updateStatusOnly: {
      run: (p: { id: string; status: string }) => {
        db.run(`UPDATE links SET status=? WHERE id=?`, [p.status, p.id]);
      },
    },

    getLinkById: (id: string): LinkRecord | null => {
      const row = getOne(db, 'SELECT * FROM links WHERE id=?', [id]);
      return row ? rowToLinkRecord(row) : null;
    },

    getAllLinks: (): LinkRecord[] => {
      return getAll(db, 'SELECT * FROM links ORDER BY createdAt DESC', []).map(rowToLinkRecord);
    },

    searchLinks: (params: {
      q?: string;
      status?: string;
      page: number;
      pageSize: number;
    }): { items: LinkRecord[]; total: number } => {
      const { q, status, page, pageSize } = params;
      const offset = (page - 1) * pageSize;
      const conditions: string[] = [];
      const args: unknown[] = [];

      if (q) {
        conditions.push(
          `(originalUrl LIKE ? OR normalisedUrl LIKE ? OR restoredTitle LIKE ? OR restoredSummary LIKE ?)`
        );
        const pattern = `%${q}%`;
        args.push(pattern, pattern, pattern, pattern);
      }
      if (status && status !== 'all') {
        conditions.push(`status = ?`);
        args.push(status);
      }

      const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

      const countRow = getOne(db, `SELECT COUNT(*) as cnt FROM links ${where}`, args) as { cnt: number } | undefined;
      const total = countRow ? (countRow['cnt'] as number) : 0;

      const rows = getAll(db, `SELECT * FROM links ${where} ORDER BY createdAt DESC LIMIT ? OFFSET ?`, [...args, pageSize, offset]);

      return { items: rows.map(rowToLinkRecord), total };
    },
  };
}

export type Queries = ReturnType<typeof makeQueries>;
