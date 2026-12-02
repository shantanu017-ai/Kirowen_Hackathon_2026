import { Search, X } from 'lucide-react';
import { useLinkStore } from '../../store/linkStore';

export function SearchBar() {
  const query = useLinkStore((s) => s.query);
  const setQuery = useLinkStore((s) => s.setQuery);

  return (
    <div className="relative">
      <Search
        size={16}
        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400 pointer-events-none"
        aria-hidden="true"
      />
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search by URL, title, or category…"
        className="w-full pl-10 pr-9 py-2.5 text-sm bg-white border border-stone-200 rounded-full
          placeholder:text-stone-400 text-stone-700
          focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition"
        aria-label="Search the graveyard library"
      />
      {query && (
        <button
          onClick={() => setQuery('')}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
          aria-label="Clear search"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}
