import { gsap } from 'gsap';
import { $ } from './env';

/**
 * The logo is large and centred by CSS alone, so it is right before this script has loaded.
 * It fills from the bottom up, then moves to its place in the navigation while the dark
 * screen wipes upwards. That place is measured only when the move starts, because the
 * window can still change until then (the address bar on a phone, a turned screen).
 * Resolves as the wipe starts, so that the images can begin to load in.
 */
export function runPreloader(): Promise<void> {
  const root = document.documentElement;
  const screen = $('[data-preloader]');
  if (!root.classList.contains('preload') || !screen) return Promise.resolve();
  const mover = $('[data-mover]', screen)!;
  const fill = $('[data-fill]', screen)!;
  const from = () => mover.getBoundingClientRect();
  const to = () => $('[data-brand]')!.getBoundingClientRect();

  return new Promise((resolve) => {
    gsap.timeline({ onComplete: () => root.classList.remove('preload') })
      .fromTo(fill, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power2.inOut' })
      .to(mover, { x: () => to().left - from().left, y: () => to().top - from().top, scale: () => to().width / from().width, duration: 0.95, ease: 'power3.inOut' }, '+=0.1')
      .add(() => resolve(), '-=0.15')
      .fromTo(screen, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.7, ease: 'power3.inOut' }, '<');
  });
}
