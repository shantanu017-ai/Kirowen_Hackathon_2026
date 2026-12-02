import gsap from 'gsap';

export async function playResurrectionTimeline(el: HTMLElement): Promise<void> {
  // Check reduced motion at call time, not module load time
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  return new Promise<void>((resolve) => {
    const tl = gsap.timeline({ onComplete: resolve });

    // Phase 1 — Shake (0–300ms)
    tl.to(el, { x: -4, duration: 0.05, ease: 'power1.inOut', yoyo: true, repeat: 5 });

    // Phase 2 — Glow pulse (300–700ms)
    tl.to(el, { boxShadow: '0 0 24px rgba(139,92,246,0.5)', duration: 0.2, ease: 'power2.in' });
    tl.to(el, { boxShadow: '0 0 8px rgba(139,92,246,0.2)', duration: 0.2, ease: 'power2.out' });

    // Phase 3 — Rise (700–1200ms)
    tl.to(el, { y: -8, scale: 1.01, duration: 0.5, ease: 'back.out(1.4)' });

    // Reset
    tl.to(el, { y: 0, scale: 1, x: 0, boxShadow: 'none', duration: 0.3, ease: 'power2.inOut' });
  });
}
