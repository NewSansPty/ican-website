import { gsap } from 'gsap';
import { $ } from './env';

/**
 * The logo starts large in the centre, fills from the bottom up, then moves to
 * its place in the navigation while the dark screen wipes upwards.
 * Resolves as the wipe starts, so that the images can begin to load in.
 */
export function runPreloader(): Promise<void> {
  const root = document.documentElement;
  const screen = $('[data-preloader]');
  if (!root.classList.contains('preload') || !screen) return Promise.resolve();
  const mover = $('[data-mover]', screen)!;
  const fill = $('[data-fill]', screen)!;
  const box = mover.getBoundingClientRect();
  const scale = Math.min(4, (innerWidth * 0.5) / box.width);
  const x = innerWidth / 2 - (box.width * scale) / 2 - box.left;
  const y = innerHeight / 2 - (box.height * scale) / 2 - box.top;

  return new Promise((resolve) => {
    gsap.timeline({ onComplete: () => root.classList.remove('preload') })
      .set(mover, { x, y, scale })
      .from(mover, { opacity: 0, duration: 0.3 })
      .fromTo(fill, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power2.inOut' })
      .to(mover, { x: 0, y: 0, scale: 1, duration: 0.95, ease: 'power3.inOut' }, '+=0.1')
      .add(() => resolve(), '-=0.15')
      .fromTo(screen, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.7, ease: 'power3.inOut' }, '<');
  });
}
