import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLinkStore } from '../../store/linkStore';
import { useDebounce } from '../../hooks/useDebounce';
import { TombstoneCard } from './TombstoneCard';
import { SearchBar } from '../SearchFilter/SearchBar';
import { FilterChips } from '../SearchFilter/FilterChips';
import { Ghost } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function GraveyardGrid() {
  const links = useLinkStore((s) => s.links);
  const filter = useLinkStore((s) => s.filter);
  const rawQuery = useLinkStore((s) => s.query);
  const query = useDebounce(rawQuery, 300);
  const revealedRef = useRef(new Set<string>());

  const filtered = links.filter((link) => {
    const matchesFilter = filter === 'all' || link.status === filter;
    if (!matchesFilter) return false;
    if (!query) return true;
    const q = query.toLowerCase();
    return (
      link.originalUrl.toLowerCase().includes(q) ||
      link.restored?.title?.toLowerCase().includes(q) ||
      link.restored?.summary?.toLowerCase().includes(q) ||
      link.restored?.category?.toLowerCase().includes(q)
    );
  });

  // Animate newly added cards in
  useEffect(() => {
    const newIds = filtered.map((l) => l.id).filter((id) => !revealedRef.current.has(id));
    if (newIds.length === 0) return;

    newIds.forEach((id, i) => {
      revealedRef.current.add(id);
      const el = document.querySelector(`[data-card-id="${id}"]`);
      if (!el) return;
      gsap.fromTo(
        el,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          delay: i * 0.07,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 92%',
            toggleActions: 'play none none none',
          },
        }
      );
    });
  }, [filtered.length]);

  if (links.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-6 pb-20">
      {/* Sticky search/filter bar */}
      <div className="sticky top-14 z-10 py-4 mb-8 bg-stone-50/90 backdrop-blur-sm border-b border-stone-200">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <div className="w-full sm:w-72">
            <SearchBar />
          </div>
          <FilterChips />
        </div>
      </div>

      {/* Section header */}
      <div className="mb-8">
        <h2 className="font-display text-3xl font-semibold text-stone-900">The Graveyard</h2>
        <p className="text-stone-500 mt-1 text-sm">
          {filtered.length} {filtered.length === 1 ? 'entry' : 'entries'}
          {query || filter !== 'all' ? ' matching your search' : ' in your afterlife library'}
        </p>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {filtered.map((link) => (
            <motion.div
              key={link.id}
              data-card-id={link.id}
              layout
              exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.2 } }}
            >
              <TombstoneCard link={link} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filtered.length === 0 && links.length > 0 && (
        <div className="py-20 flex flex-col items-center gap-4 text-stone-400">
          <Ghost size={40} />
          <p className="text-lg font-medium">Nothing matches</p>
          <p className="text-sm">Try adjusting your search or filter</p>
        </div>
      )}
    </section>
  );
}
