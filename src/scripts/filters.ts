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
  const strip = bar.closest<HTMLElement>('[data-filter-bar]');
  // Where the filters start to stick, with the first result right below them.
  const firstResult = () => list.parentElement!.getBoundingClientRect().top + scrollY - strip!.offsetHeight;
  if (strip) {
    const stick = () => strip.classList.toggle('is-stuck', scrollY > 0 && strip.getBoundingClientRect().top <= 0.5);
    addEventListener('scroll', stick, { passive: true });
    stick();
  }
  const toFirst = () => {
    const y = firstResult();
    if (scrollY <= y) return;
    lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo({ top: y, behavior: 'instant' });
  };

  const apply = (value: string, animate: boolean) => {
    const button = buttons.find((b) => b.value === value) ?? buttons[0];
    if (button.getAttribute('aria-pressed') === 'true') return;
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    const [b, r] = [button.getBoundingClientRect(), bar.getBoundingClientRect()];
    bar.scrollTo({ left: bar.scrollLeft + b.left - r.left - (r.width - b.width) / 2, behavior: reduced ? 'auto' : 'smooth' });
    const shows = (el: HTMLElement) => button.value === 'all' || el.dataset.filterItem === button.value;
    const count = items.filter(shows).length;
    status.textContent = cards ? `${count} ${count === 1 ? 'project' : 'projects'} in ${button.textContent!.trim()}` : `Showing ${button.textContent!.trim()}`;
    history.replaceState(null, '', button.value === 'all' ? location.pathname : `#${button.value}`);

    if (!animate || reduced) {
      items.forEach((el) => (el.hidden = !shows(el)));
      if (strip && animate) toFirst();
      ScrollTrigger.refresh();
      return;
    }
    // Further down the page the results fade over and start again from the first one.
    if (cards && scrollY <= firstResult() + 40) {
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
        .add(() => { items.forEach((el) => (el.hidden = !shows(el))); lenis?.resize(); if (strip) toFirst(); ScrollTrigger.refresh(); })
        .to(list, { opacity: 1, duration: 0.4, clearProps: 'opacity' });
    }
  };
  buttons.forEach((b) => b.addEventListener('click', () => apply(b.value, true)));
  const fromHash = (animate: boolean) => { const v = location.hash.slice(1); if (v && buttons.some((b) => b.value === v)) apply(v, animate); };
  fromHash(false);
  addEventListener('hashchange', () => fromHash(true));
}
