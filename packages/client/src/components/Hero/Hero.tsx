import { motion } from 'framer-motion';
import { ArrowDown, Upload } from 'lucide-react';
import { FogEffect } from './FogEffect';
import { staggerContainer, fadeSlideUp } from '../../animations/variants';
import { Button } from '../ui/Button';

interface HeroProps {
  onPasteClick: () => void;
  onUploadClick: () => void;
}

export function Hero({ onPasteClick, onUploadClick }: HeroProps) {
  return (
    <section className="relative min-h-[80vh] flex items-center justify-center bg-stone-50 overflow-hidden">
      <FogEffect />

      <div className="relative z-10 max-w-4xl mx-auto px-6 py-24 text-center">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          {/* Eyebrow */}
          <motion.p variants={fadeSlideUp} className="text-sm font-medium text-violet-500 tracking-widest uppercase mb-6">
            Kiroween 2026 · Resurrection Category
          </motion.p>

          {/* Headline */}
          <motion.h1
            variants={fadeSlideUp}
            className="font-display text-5xl md:text-6xl lg:text-7xl font-bold text-stone-900 leading-tight mb-6"
          >
            Your bookmarks{' '}
            <span className="text-gradient">aren't dead.</span>
            <br />
            They're just waiting<br className="hidden md:block" /> to be raised.
          </motion.h1>

          {/* Subheading */}
          <motion.p
            variants={fadeSlideUp}
            className="text-lg text-stone-500 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            NecroLink detects your dead bookmarks, retrieves archived snapshots, and
            reconstructs lost content with AI — turning your graveyard of 404s into a
            living, searchable library.
          </motion.p>

          {/* Stats */}
          <motion.div
            variants={fadeSlideUp}
            className="flex flex-wrap justify-center gap-6 mb-12 text-sm text-stone-500"
          >
            {[
              { n: '~50%', label: 'of academic citations rot within 10 years' },
              { n: '800B+', label: 'pages archived in Wayback Machine' },
              { n: '0', label: 'tools reconstruct them until now' },
            ].map(({ n, label }) => (
              <div key={n} className="flex flex-col items-center">
                <span className="text-2xl font-display font-bold text-stone-900">{n}</span>
                <span className="text-xs">{label}</span>
              </div>
            ))}
          </motion.div>

          {/* CTAs */}
          <motion.div variants={fadeSlideUp} className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button size="lg" onClick={onPasteClick}>
              <ArrowDown size={18} />
              Paste URLs
            </Button>
            <Button size="lg" variant="secondary" onClick={onUploadClick}>
              <Upload size={18} />
              Upload Bookmarks
            </Button>
          </motion.div>
        </motion.div>
      </div>

      {/* Scroll hint */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden="true"
      >
        <ArrowDown size={20} className="text-stone-300" />
      </motion.div>
    </section>
  );
}
