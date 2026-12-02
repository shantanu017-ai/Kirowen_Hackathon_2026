export const CREATE_LINKS_TABLE = `
  CREATE TABLE IF NOT EXISTS links (
    id TEXT PRIMARY KEY,
    originalUrl TEXT NOT NULL,
    normalisedUrl TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL DEFAULT 'pending',
    httpStatus INTEGER,
    finalUrl TEXT,
    checkedAt TEXT,
    snapshotUrl TEXT,
    snapshotCapturedAt TEXT,
    restoredTitle TEXT,
    restoredSummary TEXT,
    restoredKeyPoints TEXT,
    restoredCategory TEXT,
    restoredAt TEXT,
    sourceSnapshotUrl TEXT,
    createdAt TEXT NOT NULL
  );
`;
