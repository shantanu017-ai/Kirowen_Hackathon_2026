import { motion } from 'framer-motion';
import { useLinkStore } from '../../store/linkStore';
import type { LinkStatus } from '@necrolink/shared';

type FilterValue = LinkStatus | 'all';

const CHIPS: { value: FilterValue; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'resurrected', label: 'Resurrected' },
  { value: 'dead', label: 'Dead' },
  { value: 'unrecoverable', label: 'No Archive' },
  { value: 'pending', label: 'Pending' },
  { value: 'alive', label: 'Alive' },
];

export function FilterChips() {
  const filter = useLinkStore((s) => s.filter);
  const setFilter = useLinkStore((s) => s.setFilter);
  const links = useLinkStore((s) => s.links);

  const counts = links.reduce<Record<string, number>>(
    (acc, l) => {
      acc[l.status] = (acc[l.status] ?? 0) + 1;
      return acc;
    },
    {}
  );

  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
      {CHIPS.map(({ value, label }) => {
        const count =
          value === 'all' ? links.length : (counts[value] ?? 0);
        const isActive = filter === value;

        return (
          <button
            key={value}
            onClick={() => setFilter(value)}
            className={`relative px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors duration-200
              ${isActive
                ? 'text-white'
                : 'text-stone-700 bg-stone-100 hover:bg-stone-200'}`}
            aria-pressed={isActive}
          >
            {isActive && (
              <motion.span
                layoutId="filterChipActive"
                className="absolute inset-0 bg-violet-500 rounded-full"
                style={{ zIndex: -1 }}
                transition={{ type: 'spring', stiffness: 400, damping: 35 }}
              />
            )}
            {label}
            {count > 0 && (
              <span className={`ml-1.5 text-xs ${isActive ? 'opacity-70' : 'text-stone-400'}`}>
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
