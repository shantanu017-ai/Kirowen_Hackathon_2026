import { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useLenis } from './hooks/useLenis';
import { useLinkStore } from './store/linkStore';
import { Navbar } from './components/Navbar/Navbar';
import { Hero } from './components/Hero/Hero';
import { IngestPanel } from './components/IngestPanel/IngestPanel';
import { GraveyardGrid } from './components/Graveyard/GraveyardGrid';
import { pageVariants } from './animations/variants';

export default function App() {
  useLenis();

  const ingestRef = useRef<HTMLDivElement>(null);
  const links = useLinkStore((s) => s.links);

  // Handle shared link: #r=<id>
  useEffect(() => {
    const hash = window.location.hash;
    if (hash.startsWith('#r=')) {
      const id = hash.slice(3);
      const setActiveId = useLinkStore.getState().setActiveId;
      setActiveId(id);
      // Scroll to graveyard after a tick
      setTimeout(() => {
        document.getElementById('graveyard')?.scrollIntoView({ behavior: 'smooth' });
      }, 300);
    }
  }, []);

  const scrollToIngest = () => {
    ingestRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const triggerUpload = () => {
    scrollToIngest();
    // Small delay so the panel is in view, then click Upload tab
    setTimeout(() => {
      const uploadTab = document.querySelector('[data-tab="upload"]') as HTMLButtonElement | null;
      uploadTab?.click();
    }, 400);
  };

  return (
    <motion.div
      variants={pageVariants}
      initial="hidden"
      animate="visible"
      className="min-h-screen bg-stone-50"
    >
      <Navbar />

      <main>
        <Hero onPasteClick={scrollToIngest} onUploadClick={triggerUpload} />

        <IngestPanel ref={ingestRef} />

        {links.length > 0 && (
          <section id="graveyard">
            <GraveyardGrid />
          </section>
        )}
      </main>

      <footer className="border-t border-stone-200 py-8 text-center text-sm text-stone-400">
        <p>
          NecroLink · Kiroween 2026 Hackathon ·{' '}
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-violet-500 transition-colors"
          >
            GitHub
          </a>
        </p>
        <p className="mt-1 text-xs">
          Powered by{' '}
          <a href="https://web.archive.org" target="_blank" rel="noopener noreferrer" className="hover:text-violet-500 transition-colors">
            Wayback Machine
          </a>{' '}
          · Built with Kiro
        </p>
      </footer>
    </motion.div>
  );
}
