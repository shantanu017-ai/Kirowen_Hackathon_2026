import { useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp, Loader2 } from 'lucide-react';
import type { LinkRecord } from '@necrolink/shared';
import { parseDomain, truncateUrl, formatDate } from '@necrolink/shared';
import { Badge } from '../ui/Badge';
import { TombstoneSVG, SparkleIcon } from './TombstoneSVG';
import { ResurrectionPanel } from './ResurrectionPanel';
import { playResurrectionTimeline } from '../../animations/rise';
import { useResurrection } from '../../hooks/useResurrection';
import { useLinkStore } from '../../store/linkStore';

interface TombstoneCardProps {
  link: LinkRecord;
}

export function TombstoneCard({ link }: TombstoneCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const { resurrect, loading } = useResurrection();
  const setActiveId = useLinkStore((s) => s.setActiveId);
  const activeId = useLinkStore((s) => s.activeId);
  const isActive = activeId === link.id;
  const isLoading = loading[link.id] ?? false;
  const isResurrected = link.status === 'resurrected' && !!link.restored;
  const isUnrecoverable = link.status === 'unrecoverable';

  const domain = parseDomain(link.originalUrl);
  const shortUrl = truncateUrl(link.originalUrl, 55);

  const handleRaise = async () => {
    if (isResurrected) {
      setActiveId(isActive ? null : link.id);
      return;
    }
    setActiveId(link.id);
    if (cardRef.current) {
      await playResurrectionTimeline(cardRef.current);
    }
    await resurrect(link.id);
  };

  const canRaise = link.status === 'dead' || link.status === 'resurrected';

  return (
    <motion.div
      ref={cardRef}
      layout
      className={[
        'rounded-2xl border p-5 cursor-default',
        isResurrected
          ? 'bg-white border-violet-200 shadow-lg'
          : 'bg-stone-100 border-stone-200 shadow-sm',
        !isUnrecoverable
          ? 'transition-transform transition-shadow duration-200 hover:-translate-y-1 hover:shadow-md'
          : 'opacity-70',
      ].join(' ')}
    >
      {/* Header */}
      <div className="flex items-start gap-3 mb-3">
        {isResurrected ? (
          <SparkleIcon className="flex-shrink-0 mt-0.5" />
        ) : (
          <TombstoneSVG
            variant={isUnrecoverable ? 'crumbled' : 'intact'}
            className="flex-shrink-0 mt-0.5"
          />
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`https://www.google.com/s2/favicons?domain=${domain}&sz=32`}
              alt=""
              aria-hidden="true"
              loading="lazy"
              className="w-4 h-4 rounded-sm flex-shrink-0"
              onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
            />
            <span className="text-xs font-medium text-stone-500 truncate">{domain}</span>
          </div>
          <p className="font-mono-url text-xs text-stone-400 truncate" title={link.originalUrl}>
            {shortUrl}
          </p>
        </div>

        <Badge status={link.status} />
      </div>

      {/* Meta */}
      <p className="text-sm text-stone-500 mb-4">
        <span className="text-stone-400">Last seen: </span>
        {formatDate(link.snapshotCapturedAt ?? link.checkedAt)}
      </p>

      {/* Resurrected content panel */}
      <AnimatePresence>
        {isActive && isResurrected && link.restored && (
          <ResurrectionPanel
            key="panel"
            restored={link.restored}
            snapshotCapturedAt={link.snapshotCapturedAt}
            linkId={link.id}
          />
        )}
      </AnimatePresence>

      {/* Action */}
      {isUnrecoverable ? (
        <p className="text-xs text-stone-400 mt-1">No archive found</p>
      ) : canRaise ? (
        <button
          onClick={handleRaise}
          disabled={isLoading}
          className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium
            text-violet-600 bg-violet-50 hover:bg-violet-100
            disabled:opacity-50 disabled:cursor-not-allowed
            px-3.5 py-1.5 rounded-full transition-colors duration-200
            focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500"
          aria-label={isResurrected ? 'Toggle content panel' : `Resurrect ${domain}`}
        >
          {isLoading ? <Loader2 size={14} className="animate-spin" /> : <ArrowUp size={14} />}
          {isLoading ? 'Raising…' : isResurrected ? (isActive ? 'Collapse' : 'View') : 'Raise ↑'}
        </button>
      ) : link.status === 'pending' || link.status === 'archiving' ? (
        <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-amber-600">
          <Loader2 size={12} className="animate-spin" />
          Processing…
        </div>
      ) : link.status === 'alive' ? (
        <a
          href={link.finalUrl ?? link.originalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-sage-500 hover:underline"
        >
          Visit ↗
        </a>
      ) : null}
    </motion.div>
  );
}
