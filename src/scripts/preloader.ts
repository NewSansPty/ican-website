import { gsap } from 'gsap';
import { $ } from './env';

/**
 * CSS draws the guides and the outline of the logo, large and centred (Preloader.astro).
 * When that is done, this script fills the logo, then moves it to its place in the
 * navigation while the dark screen wipes upwards. That place is measured only when the
 * move starts, because the window can still change until then (the address bar on a
 * phone, a turned screen). Resolves as the wipe starts.
 */
export async function runPreloader(): Promise<void> {
  const root = document.documentElement;
  const screen = $('[data-preloader]');
  if (!root.classList.contains('preload') || !screen) return;
  const mover = $('[data-mover]', screen)!;
  const [outline, fill, guides, corners] = ['outline', 'fill', 'guides', 'corners'].map((n) => $(`[data-${n}]`, screen)!);
  const from = () => mover.getBoundingClientRect();
  const to = () => $('[data-brand]')!.getBoundingClientRect();
  await Promise.allSettled(outline.getAnimations({ subtree: true }).map((a) => a.finished));

  return new Promise((resolve) => {
    gsap.timeline({ onComplete: () => root.classList.remove('preload') })
      .to([guides, corners], { opacity: 0, duration: 0.35, ease: 'none' })
      .to(fill, { opacity: 1, duration: 0.35, ease: 'none' }, 0.05)
      .set(outline, { opacity: 0 })
      .to(mover, { x: () => to().left - from().left, y: () => to().top - from().top, scale: () => to().width / from().width, duration: 0.95, ease: 'power3.inOut' }, '+=0.05')
      .add(() => resolve(), '-=0.15')
      .fromTo(screen, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.7, ease: 'power3.inOut' }, '<');
  });
}
