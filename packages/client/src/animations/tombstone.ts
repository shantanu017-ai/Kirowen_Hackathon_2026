import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initTombstoneReveal(elements: Element[]): void {
  elements.forEach((el, i) => {
    gsap.fromTo(
      el,
      { y: 50, opacity: 0, rotateX: -12 },
      {
        y: 0,
        opacity: 1,
        rotateX: 0,
        duration: 0.7,
        delay: i * 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          toggleActions: 'play none none none',
        },
      }
    );
  });
}
