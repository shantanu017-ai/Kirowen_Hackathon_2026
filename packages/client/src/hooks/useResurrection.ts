import { useState, useCallback } from 'react';
import { api } from '../lib/api';
import { useLinkStore } from '../store/linkStore';

export function useResurrection() {
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const upsertLink = useLinkStore((s) => s.upsertLink);

  const resurrect = useCallback(async (linkId: string) => {
    setLoading((prev) => ({ ...prev, [linkId]: true }));
    setErrors((prev) => { const n = { ...prev }; delete n[linkId]; return n; });
    try {
      // Step 1: Get Wayback snapshot
      const archived = await api.archive(linkId);
      upsertLink(archived);

      if (archived.status === 'unrecoverable') {
        return archived;
      }

      // Step 2: LLM reconstruction
      const restored = await api.restore(linkId);
      upsertLink(restored);
      return restored;
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Resurrection failed';
      setErrors((prev) => ({ ...prev, [linkId]: msg }));
      return null;
    } finally {
      setLoading((prev) => { const n = { ...prev }; delete n[linkId]; return n; });
    }
  }, [upsertLink]);

  return { resurrect, loading, errors };
}
