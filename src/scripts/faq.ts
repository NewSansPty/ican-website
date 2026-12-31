import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$, reduced } from './env';

export function initFaq() {
  const items = $$('[data-faq]');
  const set = (item: HTMLElement, open: boolean) => {
    const button = $('button', item)!;
    const panel = $('[data-faq-panel]', item)!;
    if ((button.getAttribute('aria-expanded') === 'true') === open) return;
    button.setAttribute('aria-expanded', String(open));
    panel.inert = !open;
    gsap.to(panel, { height: open ? 'auto' : 0, duration: reduced ? 0 : 0.45, ease: 'power3.inOut', overwrite: true, onComplete: () => ScrollTrigger.refresh() });
  };
  items.forEach((item) => $('button', item)!.addEventListener('click', () => {
    const open = $('button', item)!.getAttribute('aria-expanded') !== 'true';
    items.forEach((other) => set(other, other === item && open));
  }));
}
