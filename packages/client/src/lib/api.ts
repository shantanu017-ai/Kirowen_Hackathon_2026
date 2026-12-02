import type {
  IngestResponse,
  JobState,
  LinkRecord,
  LibraryResponse,
} from '@necrolink/shared';

const BASE = import.meta.env.VITE_API_BASE_URL ?? '';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    ...init,
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error ?? `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  ingest: (urls: string[]): Promise<IngestResponse> =>
    request('/api/ingest', {
      method: 'POST',
      body: JSON.stringify({ urls }),
    }),

  ingestBookmark: (file: File): Promise<IngestResponse> => {
    const form = new FormData();
    form.append('file', file);
    return fetch(`${BASE}/api/ingest/bookmark`, { method: 'POST', body: form }).then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json() as Promise<IngestResponse>;
    });
  },

  getJob: (jobId: string): Promise<JobState> => request(`/api/job/${jobId}`),

  archive: (linkId: string): Promise<LinkRecord> =>
    request('/api/archive', {
      method: 'POST',
      body: JSON.stringify({ linkId }),
    }),

  restore: (linkId: string): Promise<LinkRecord> =>
    request('/api/restore', {
      method: 'POST',
      body: JSON.stringify({ linkId }),
    }),

  library: (params: {
    q?: string;
    status?: string;
    page?: number;
    pageSize?: number;
  }): Promise<LibraryResponse> => {
    const qs = new URLSearchParams();
    if (params.q) qs.set('q', params.q);
    if (params.status) qs.set('status', params.status);
    if (params.page) qs.set('page', String(params.page));
    if (params.pageSize) qs.set('pageSize', String(params.pageSize));
    return request(`/api/library?${qs.toString()}`);
  },

  exportLibrary: (): void => {
    const a = document.createElement('a');
    a.href = `${BASE}/api/export`;
    a.download = `necrolink-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  },
};
