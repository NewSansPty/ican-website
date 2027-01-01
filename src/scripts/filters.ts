import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type Lenis from 'lenis';
import { $, $$, reduced } from './env';

/** Displays and Projects: shows one group or all. The choice is kept in the address, e.g. /displays#surgical. */
export function initFilters(lenis?: Lenis) {
  const bar = $('[data-filters]');
  if (!bar) return;
  const buttons = $$<HTMLButtonElement>('button', bar);
  const list = $('[data-filter-list]')!;
  const items = $$('[data-filter-item]', list);
  const status = $('[data-filter-status]')!;

  const apply = (value: string, animate: boolean) => {
    const button = buttons.find((b) => b.value === value) ?? buttons[0];
    if (button.getAttribute('aria-pressed') === 'true') return;
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    button.scrollIntoView?.({ inline: 'center', block: 'nearest', behavior: 'smooth' });
    status.textContent = `Showing ${button.textContent!.trim()}`;
    history.replaceState(null, '', button.value === 'all' ? location.pathname : `#${button.value}`);
    const show = () => {
      items.forEach((el) => (el.hidden = button.value !== 'all' && el.dataset.filterItem !== button.value));
      lenis?.resize();
      ScrollTrigger.refresh();
    };
    if (!animate || reduced) return show();
    gsap.killTweensOf(list);
    gsap.timeline()
      .to(list, { opacity: 0, duration: 0.18 })
      .add(show)
      .to(list, { opacity: 1, duration: 0.4, clearProps: 'opacity' });
  };
  buttons.forEach((b) => b.addEventListener('click', () => apply(b.value, true)));
  const fromHash = (animate: boolean) => {
    const v = location.hash.slice(1);
    if (!v) return;
    if (buttons.some((b) => b.value === v)) {
      apply(v, animate);
      if (animate) lenis ? lenis.scrollTo(0, { immediate: true, force: true }) : scrollTo(0, 0);
      return;
    }
    // A link to one screen, which the current filter may hide.
    const target = document.getElementById(v);
    if (!target?.closest('[hidden]')) return;
    apply('all', false);
    lenis ? lenis.scrollTo(target, { immediate: true, force: true }) : target.scrollIntoView();
  };
  fromHash(false);
  addEventListener('hashchange', () => fromHash(true));
}
