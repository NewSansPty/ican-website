import { $, $$ } from './env';

/**
 * Panels under "Theatre systems" and "Displays". They open on hover and on keyboard focus.
 * On a touch screen a tap opens the panel, a second tap closes it, and "All ..." in the panel opens the page.
 * Short waits let the cursor cross the other menu item on its way to the panel.
 */
export function initSubmenus() {
  const nav = $('.nav')!;
  const items = $$('[data-has-sub]', nav);
  let current: HTMLElement | undefined;
  let timer = 0;

  const open = (item?: HTMLElement) => {
    clearTimeout(timer);
    if (item === current) return;
    // From one panel to the other there is no second wipe.
    nav.classList.toggle('is-switching', !!(item && current));
    for (const i of items) {
      $('[data-sub]', i)!.classList.toggle('is-open', i === item);
      $('a', i)!.setAttribute('aria-expanded', String(i === item));
    }
    current = item;
  };
  const later = (item: HTMLElement | undefined, ms: number) => { clearTimeout(timer); timer = window.setTimeout(() => open(item), ms); };

  for (const item of items) {
    const link = $('a', item)!;
    item.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') later(item, current ? 180 : 60); });
    let touch = false;
    link.addEventListener('pointerdown', (e) => { touch = e.pointerType !== 'mouse'; });
    link.addEventListener('click', (e) => {
      if (!touch) return;
      touch = false;
      e.preventDefault();
      e.stopPropagation();
      open(item === current ? undefined : item);
    });
    link.addEventListener('focus', () => { if (link.matches(':focus-visible')) open(item); });
  }
  // Any other menu item closes the panel.
  $$('li:not([data-has-sub]):not([data-sub] li), .btn', nav).forEach((el) => {
    el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') later(undefined, 120); });
    el.addEventListener('focusin', () => open());
  });
  nav.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') later(undefined, 220); });
  document.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' && current && !nav.contains(e.target as Node)) later(undefined, 60); });
  nav.addEventListener('focusout', (e) => { if (e.relatedTarget && !nav.contains(e.relatedTarget as Node)) open(); });
  // Links to a part of this page do not load a new one.
  nav.addEventListener('click', (e) => { if ((e.target as Element).closest('a')) open(); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !current) return;
    const link = $('a', current)!;
    const inside = current.contains(document.activeElement);
    open();
    if (inside) link.focus({ preventScroll: true });
    open();
  });
  addEventListener('pageshow', (e) => { if (e.persisted) open(); });
}
