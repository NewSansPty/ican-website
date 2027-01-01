import { gsap } from 'gsap';
import { $, $$, reduced } from './env';

/**
 * Home: Theatre systems pins to the top and folds down to its heading while
 * Displays slides up over it, like Speed and Quality on podiumautomation.com.
 */
export function initStack() {
  const track = $('[data-stack]');
  if (!track || reduced) return;
  const folded = 164;
  gsap.matchMedia().add('(min-width: 768px) and (min-height: 640px)', () => {
    const [first] = $$('[data-stack-card]', track);
    const height = () => first.scrollHeight;
    const travel = () => height() - folded;
    const base = track.offsetHeight;
    track.classList.add('is-stacking');
    track.style.height = `${base}px`;
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: track, start: 'top top', end: () => `+=${travel()}`, scrub: true } });
    tl.fromTo(first, { height: base / 2 }, { height: folded, duration: 1 }, 0)
      .to($$('[data-stack-fade]', first), { opacity: 0, duration: 0.55 }, 0);
    return () => {
      track.classList.remove('is-stacking');
      track.style.height = '';
      gsap.set(first, { clearProps: 'height' });
    };
  });
}
