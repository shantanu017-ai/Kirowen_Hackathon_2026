interface TombstoneSVGProps {
  variant?: 'intact' | 'crumbled';
  className?: string;
}

export function TombstoneSVG({ variant = 'intact', className = '' }: TombstoneSVGProps) {
  if (variant === 'crumbled') {
    return (
      <svg width="28" height="32" viewBox="0 0 28 32" fill="none" aria-hidden="true" className={className}>
        {/* Crumbled base */}
        <rect x="4" y="18" width="20" height="12" rx="1" fill="#A8A29E" fillOpacity="0.4" stroke="#A8A29E" strokeWidth="1.5" strokeDasharray="3 2" />
        {/* Broken arch pieces */}
        <path d="M7 11 L7 18" stroke="#A8A29E" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="2 2" />
        <path d="M21 11 L21 18" stroke="#A8A29E" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="2 2" />
        <path d="M14 4 C10 4 7 7 7 11" stroke="#A8A29E" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="2 2" />
        {/* Crack lines */}
        <path d="M12 20 L14 24 L16 22" stroke="#78716C" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M18 26 L20 28" stroke="#78716C" strokeWidth="1" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg width="28" height="32" viewBox="0 0 28 32" fill="none" aria-hidden="true" className={className}>
      <rect x="4" y="12" width="20" height="18" rx="2" fill="#C4B5FD" fillOpacity="0.2" stroke="#8B5CF6" strokeWidth="1.5" />
      <path d="M14 4C10.134 4 7 7.134 7 11V12H21V11C21 7.134 17.866 4 14 4Z" fill="#8B5CF6" fillOpacity="0.15" stroke="#8B5CF6" strokeWidth="1.5" />
      <line x1="14" y1="17" x2="14" y2="25" stroke="#8B5CF6" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="10" y1="20" x2="18" y2="20" stroke="#8B5CF6" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function SparkleIcon({ className = '' }: { className?: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true" className={className}>
      <path d="M11 2L12.5 8.5L19 11L12.5 13.5L11 20L9.5 13.5L3 11L9.5 8.5L11 2Z" fill="#8B5CF6" stroke="#8B5CF6" strokeWidth="1" strokeLinejoin="round" />
      <circle cx="18" cy="4" r="1.5" fill="#C4B5FD" />
      <circle cx="4" cy="18" r="1" fill="#C4B5FD" />
    </svg>
  );
}
