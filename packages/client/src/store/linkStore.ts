import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { LinkRecord, LinkStatus } from '@necrolink/shared';

interface LinkStore {
  links: LinkRecord[];
  filter: LinkStatus | 'all';
  query: string;
  activeId: string | null;

  setLinks: (links: LinkRecord[]) => void;
  upsertLink: (link: LinkRecord) => void;
  setFilter: (filter: LinkStatus | 'all') => void;
  setQuery: (query: string) => void;
  setActiveId: (id: string | null) => void;
  clearAll: () => void;
}

export const useLinkStore = create<LinkStore>()(
  persist(
    (set) => ({
      links: [],
      filter: 'all',
      query: '',
      activeId: null,

      setLinks: (links) => set({ links }),
      upsertLink: (link) =>
        set((state) => {
          const idx = state.links.findIndex((l) => l.id === link.id);
          if (idx >= 0) {
            const next = [...state.links];
            next[idx] = link;
            return { links: next };
          }
          return { links: [link, ...state.links] };
        }),
      setFilter: (filter) => set({ filter }),
      setQuery: (query) => set({ query }),
      setActiveId: (activeId) => set({ activeId }),
      clearAll: () => set({ links: [], activeId: null }),
    }),
    {
      name: 'necrolink-library-v1',
      partialize: (state) => ({ links: state.links }),
    }
  )
);
