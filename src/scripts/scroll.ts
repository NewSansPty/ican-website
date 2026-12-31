import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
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
    const title = $('[data-stack-title]', first)!;
    const height = () => first.scrollHeight;
    const travel = () => height() - folded;
    const base = track.offsetHeight;
    track.classList.add('is-stacking');
    track.style.height = `${base}px`;
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: track, start: 'top top', end: () => `+=${travel()}`, scrub: true } });
    tl.fromTo(first, { height: base / 2 }, { height: folded, duration: 1 }, 0)
      .to($$('[data-stack-fade]', first), { opacity: 0, duration: 0.55 }, 0);
    // The heading drops to just below the logo as the band arrives, so the two never touch.
    gsap.to(title, { y: 66, ease: 'none', scrollTrigger: { trigger: track, start: 'top 130px', end: 'top top', scrub: true } });
    return () => {
      track.classList.remove('is-stacking');
      track.style.height = '';
      gsap.set(first, { clearProps: 'height' });
      gsap.set(title, { clearProps: 'transform' });
    };
  });
}

/** Theatre systems: the photo starts small and grows to the edges of the screen. */
export function initEnlarge() {
  const stage = $('[data-enlarge]');
  if (!stage || reduced) return;
  const pic = stage.firstElementChild as HTMLElement;
  gsap.matchMedia().add({ small: '(max-width: 699px)', large: '(min-width: 700px)' }, (c) => {
    const top = () => stage.getBoundingClientRect().top + scrollY;
    gsap.fromTo(pic, { scale: c.conditions!.small ? 0.72 : 0.5 }, {
      scale: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: stage,
        start: () => Math.max(0, top() - innerHeight * 0.75),
        end: () => top() + stage.offsetHeight / 2 - innerHeight / 2 + 40,
        scrub: 1,
        invalidateOnRefresh: true,
      },
    });
  });
  addEventListener('load', () => ScrollTrigger.refresh());
}
