import { Github, Download } from 'lucide-react';
import { api } from '../../lib/api';
import { useLinkStore } from '../../store/linkStore';

export function Navbar() {
  const links = useLinkStore((s) => s.links);
  const hasLinks = links.length > 0;

  return (
    <header className="sticky top-0 z-50 bg-stone-50/90 backdrop-blur-sm border-b border-stone-200">
      <nav className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
        <a href="/" className="flex items-center gap-2 group">
          <TombstoneLogo />
          <span className="font-display font-bold text-lg text-stone-900 group-hover:text-violet-600 transition-colors">
            NecroLink
          </span>
        </a>

        <div className="flex items-center gap-3">
          {hasLinks && (
            <button
              onClick={() => api.exportLibrary()}
              className="inline-flex items-center gap-1.5 text-sm text-stone-600 hover:text-violet-600
                transition-colors px-3 py-1.5 rounded-full hover:bg-violet-50"
              aria-label="Export library as JSON"
            >
              <Download size={15} />
              <span className="hidden sm:inline">Export</span>
            </button>
          )}
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm text-stone-600 hover:text-stone-900 transition-colors"
            aria-label="View on GitHub"
          >
            <Github size={16} />
            <span className="hidden sm:inline">GitHub</span>
          </a>
        </div>
      </nav>
    </header>
  );
}

function TombstoneLogo() {
  return (
    <svg width="24" height="28" viewBox="0 0 24 28" fill="none" aria-hidden="true">
      <rect x="3" y="10" width="18" height="17" rx="2" fill="#8B5CF6" fillOpacity="0.15" stroke="#8B5CF6" strokeWidth="1.5" />
      <path d="M12 3C8.686 3 6 5.686 6 9V10H18V9C18 5.686 15.314 3 12 3Z" fill="#8B5CF6" fillOpacity="0.3" stroke="#8B5CF6" strokeWidth="1.5" />
      <line x1="12" y1="14" x2="12" y2="22" stroke="#8B5CF6" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="8.5" y1="17" x2="15.5" y2="17" stroke="#8B5CF6" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
