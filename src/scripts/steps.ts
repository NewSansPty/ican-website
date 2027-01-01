import { gsap } from 'gsap';
import { $, $$, reduced } from './env';

/** Home, "What we do": the position dots under the mobile carousel. */
export function initSteps() {
  const list = $('[data-carousel]');
  const pager = $('[data-pager]');
  if (!list || !pager) return;
  const marks = [...pager.children];
  const update = () => {
    const room = list.scrollWidth - list.clientWidth;
    // The list scrolls on phones only. Then it can take focus, for the arrow keys.
    room > 4 ? (list.tabIndex = 0) : list.removeAttribute('tabindex');
    const at = room > 4 ? Math.round((list.scrollLeft / room) * (marks.length - 1)) : 0;
    marks.forEach((m, i) => m.classList.toggle('is-on', i === at));
  };
  list.addEventListener('scroll', update, { passive: true });
  new ResizeObserver(update).observe(list);
  update();
}

/**
 * A red dot takes its route through each icon once, when the visitor reaches it, and stays
 * on the last dot. Icons that come into view together play one after the other.
 * Without motion the last dot is simply red.
 */
export function initStepIcons() {
  if (reduced) return;
  const LENGTH = 1.3;
  const RED = '#fc0404';
  const BLACK = '#111111';
  let free = 0; // the time at which the previous icon has finished

  const play = (svg: Element) => {
    const dots = [...svg.children];
    const route: number[][] = JSON.parse(svg.getAttribute('data-route')!);
    const step = LENGTH / route.length;
    const t = gsap.timeline({ paused: true });
    route.forEach((at, i) => {
      const now = at.map((n) => dots[n]);
      const start = i * step;
      if (i < route.length - 1) {
        t.set(now, { fill: RED }, start).to(now, { fill: BLACK, duration: 0.5, ease: 'power1.in' }, start + 0.06);
      } else {
        t.to(now, { fill: RED, duration: 0.12 }, start)
          .to(now, { scale: 1.25, duration: 0.2, transformOrigin: '50% 50%' }, start)
          .to(now, { scale: 1, duration: 0.5, ease: 'power2.out' }, start + 0.2);
      }
    });
    // Back to the icon as it is in the page.
    t.call(() => dots.forEach((d) => ['style', 'transform', 'data-svg-origin'].forEach((a) => d.removeAttribute(a))));
    const now = gsap.ticker.time;
    const start = Math.max(now + 0.4, free);
    free = start + LENGTH;
    gsap.delayedCall(start - now, () => t.play());
  };

  const io = new IntersectionObserver((seen) => {
    for (const e of seen) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      play(e.target);
    }
  }, { threshold: 1, rootMargin: '0px 0px -12% 0px' });
  for (const svg of $$('[data-route]')) {
    gsap.set($('.rest', svg), { fill: BLACK });
    io.observe(svg);
  }
}
