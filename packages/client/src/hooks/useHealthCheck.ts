import { useState, useCallback } from 'react';
import { api } from '../lib/api';
import { useLinkStore } from '../store/linkStore';
import type { JobState } from '@necrolink/shared';

export function useHealthCheck() {
  const [jobState, setJobState] = useState<JobState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const upsertLink = useLinkStore((s) => s.upsertLink);

  const submit = useCallback(async (urls: string[]) => {
    setError(null);
    try {
      const { jobId } = await api.ingest(urls);
      poll(jobId);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to submit URLs');
    }
  }, [upsertLink]);

  const submitBookmark = useCallback(async (file: File) => {
    setError(null);
    try {
      const { jobId } = await api.ingestBookmark(file);
      poll(jobId);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to process bookmark file');
    }
  }, [upsertLink]);

  function poll(jobId: string) {
    const interval = setInterval(async () => {
      try {
        const state = await api.getJob(jobId);
        setJobState(state);
        for (const link of state.results) {
          upsertLink(link);
        }
        if (state.status === 'complete') {
          clearInterval(interval);
        }
      } catch {
        clearInterval(interval);
      }
    }, 1000);
  }

  return { jobState, error, submit, submitBookmark };
}
