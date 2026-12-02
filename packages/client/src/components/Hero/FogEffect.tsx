import { useRef, useEffect } from 'react';
import gsap from 'gsap';

export function FogEffect() {
  const blob1 = useRef<SVGCircleElement>(null);
  const blob2 = useRef<SVGCircleElement>(null);

  useEffect(() => {
    if (blob1.current) {
      gsap.to(blob1.current, {
        x: 30,
        y: -20,
        duration: 8,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    }
    if (blob2.current) {
      gsap.to(blob2.current, {
        x: -25,
        y: 15,
        duration: 10,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: 1,
      });
    }
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      <svg
        className="absolute -top-20 -left-20 w-[600px] h-[600px] opacity-20"
        viewBox="0 0 400 400"
      >
        <defs>
          <filter id="fogBlur">
            <feGaussianBlur stdDeviation="40" />
          </filter>
        </defs>
        <circle ref={blob1} cx="200" cy="200" r="150" fill="#8B5CF6" filter="url(#fogBlur)" />
      </svg>
      <svg
        className="absolute -bottom-20 -right-20 w-[500px] h-[500px] opacity-15"
        viewBox="0 0 400 400"
      >
        <defs>
          <filter id="fogBlur2">
            <feGaussianBlur stdDeviation="50" />
          </filter>
        </defs>
        <circle ref={blob2} cx="200" cy="200" r="140" fill="#c4b5fd" filter="url(#fogBlur2)" />
      </svg>
    </div>
  );
}
