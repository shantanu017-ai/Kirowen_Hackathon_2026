import { motion } from 'framer-motion';
import { Tag, Calendar, ExternalLink, Share2, Check } from 'lucide-react';
import { useState } from 'react';
import type { RestoredContent } from '@necrolink/shared';
import { formatDate } from '@necrolink/shared';
import {
  resurrectionContentVariants,
  bulletStagger,
  bulletItem,
} from '../../animations/variants';

interface ResurrectionPanelProps {
  restored: RestoredContent;
  snapshotCapturedAt?: string;
  linkId: string;
}

export function ResurrectionPanel({ restored, snapshotCapturedAt, linkId }: ResurrectionPanelProps) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const url = `${window.location.origin}${window.location.pathname}#r=${linkId}`;
    await navigator.clipboard.writeText(url).catch(() => {});
    window.location.hash = `r=${linkId}`;
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      variants={resurrectionContentVariants}
      initial="hidden"
      animate="visible"
      className="mt-4 pt-4 border-t border-violet-200 space-y-3"
    >
      {/* Title */}
      <h3 className="font-semibold text-stone-900 leading-snug">{restored.title}</h3>

      {/* Summary */}
      <p className="text-sm text-stone-600 leading-relaxed">{restored.summary}</p>

      {/* Key points */}
      <motion.ul
        variants={bulletStagger}
        initial="hidden"
        animate="visible"
        className="space-y-1.5"
      >
        {restored.keyPoints.map((pt, i) => (
          <motion.li
            key={i}
            variants={bulletItem}
            className="flex items-start gap-2 text-sm text-stone-700"
          >
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-violet-500 flex-shrink-0" aria-hidden="true" />
            {pt}
          </motion.li>
        ))}
      </motion.ul>

      {/* Meta row */}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-sage-100 text-sage-500">
          <Tag size={11} aria-hidden="true" />
          {restored.category}
        </span>
        {snapshotCapturedAt && (
          <span className="inline-flex items-center gap-1 text-xs text-stone-400">
            <Calendar size={11} aria-hidden="true" />
            {formatDate(snapshotCapturedAt)}
          </span>
        )}
      </div>

      {/* Action buttons */}
      <div className="flex gap-2 pt-1">
        <a
          href={restored.sourceSnapshotUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 border border-stone-200 px-3 py-1.5 rounded-full hover:bg-violet-50 hover:border-violet-300 hover:text-violet-600 transition-colors"
          aria-label="View original Wayback Machine snapshot"
        >
          <ExternalLink size={12} />
          View Snapshot
        </a>
        <button
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 border border-stone-200 px-3 py-1.5 rounded-full hover:bg-violet-50 hover:border-violet-300 hover:text-violet-600 transition-colors"
          aria-label="Copy shareable link"
        >
          {copied ? <Check size={12} className="text-sage-500" /> : <Share2 size={12} />}
          {copied ? 'Copied!' : 'Share'}
        </button>
      </div>
    </motion.div>
  );
}
