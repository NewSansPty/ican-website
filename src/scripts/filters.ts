import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type Lenis from 'lenis';
import { $, $$, reduced } from './env';

gsap.registerPlugin(Flip);

/** Displays (whole groups) and Projects (single cards). The choice is kept in the address, e.g. /displays#surgical. */
export function initFilters(lenis?: Lenis) {
  const bar = $('[data-filters]');
  if (!bar) return;
  const buttons = $$<HTMLButtonElement>('button', bar);
  const list = $('[data-filter-list]')!;
  const items = $$('[data-filter-item]', list);
  const status = $('[data-filter-status]')!;
  const cards = bar.dataset.filters === 'cards';

  const apply = (value: string, animate: boolean) => {
    const button = buttons.find((b) => b.value === value) ?? buttons[0];
    if (button.getAttribute('aria-pressed') === 'true') return;
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    button.scrollIntoView?.({ inline: 'center', block: 'nearest', behavior: 'smooth' });
    const shows = (el: HTMLElement) => button.value === 'all' || el.dataset.filterItem === button.value;
    const count = items.filter(shows).length;
    status.textContent = cards ? `${count} ${count === 1 ? 'project' : 'projects'} in ${button.textContent!.trim()}` : `Showing ${button.textContent!.trim()}`;
    history.replaceState(null, '', button.value === 'all' ? location.pathname : `#${button.value}`);

    if (!animate || reduced) {
      items.forEach((el) => (el.hidden = !shows(el)));
      ScrollTrigger.refresh();
      return;
    }
    if (cards) {
      gsap.killTweensOf(list);
      const from = list.offsetHeight;
      gsap.set(list, { clearProps: 'height' });
      const state = Flip.getState(items);
      items.forEach((el) => (el.hidden = !shows(el)));
      // Hold the page height while the cards move, so that the footer stays put.
      gsap.fromTo(list, { height: from }, { height: list.offsetHeight, duration: 0.6, ease: 'power3.inOut', clearProps: 'height' });
      Flip.from(state, {
        duration: 0.6, ease: 'power3.inOut', absolute: true, nested: true,
        onEnter: (els) => gsap.fromTo(els, { opacity: 0 }, { opacity: 1, duration: 0.45, delay: 0.2 }),
        onLeave: (els) => gsap.to(els, { opacity: 0, duration: 0.2 }),
        onComplete: () => ScrollTrigger.refresh(),
      });
    } else {
      gsap.killTweensOf(list);
      gsap.timeline()
        .to(list, { opacity: 0, duration: 0.18 })
        .add(() => { items.forEach((el) => (el.hidden = !shows(el))); lenis?.resize(); ScrollTrigger.refresh(); })
        .to(list, { opacity: 1, duration: 0.4, clearProps: 'opacity' });
    }
  };
  buttons.forEach((b) => b.addEventListener('click', () => apply(b.value, true)));
  const fromHash = (animate: boolean) => { const v = location.hash.slice(1); if (v && buttons.some((b) => b.value === v)) apply(v, animate); };
  fromHash(false);
  addEventListener('hashchange', () => fromHash(true));
}
