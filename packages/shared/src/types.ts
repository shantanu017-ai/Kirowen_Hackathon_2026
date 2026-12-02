export type LinkStatus =
  | 'pending'
  | 'alive'
  | 'dead'
  | 'unrecoverable'
  | 'resurrected'
  | 'archiving';

export interface LinkRecord {
  id: string;
  originalUrl: string;
  normalisedUrl: string;
  status: LinkStatus;
  httpStatus?: number;
  finalUrl?: string;
  checkedAt?: string;
  snapshotUrl?: string;
  snapshotCapturedAt?: string;
  restored?: RestoredContent;
  createdAt: string;
}

export interface RestoredContent {
  title: string;
  summary: string;
  keyPoints: string[];
  category: string;
  restoredAt: string;
  sourceSnapshotUrl: string;
}

export interface SnapshotResult {
  available: boolean;
  url?: string;
  timestamp?: string;
  status?: string;
}

export interface JobState {
  jobId: string;
  total: number;
  checked: number;
  dead: number;
  alive: number;
  pending: number;
  status: 'running' | 'complete';
  results: LinkRecord[];
}

export interface IngestResponse {
  jobId: string;
  count: number;
}

export interface LibraryResponse {
  items: LinkRecord[];
  total: number;
  page: number;
  pageSize: number;
}
