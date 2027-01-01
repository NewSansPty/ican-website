import { gsap } from 'gsap';
import type Lenis from 'lenis';
import { $, $$, reduced } from './env';

/**
 * Two logos sit on top of each other, one black and one white. Each is masked
 * to the bands behind it, so the logo inverts exactly at the edge of a band.
 */
export function initHeader(lenis?: Lenis) {
  const brand = $('[data-brand]')!;
  const [dark, light] = [$('.brand-dark', brand)!, $('.brand-light', brand)!];
  const main = $('main')!;
  const bands = $$('[data-tone]', main);
  const photo = $('[data-pale] .pic', main);
  let last = '';
  let menuOpen = false;

  const paint = () => {
    const box = brand.getBoundingClientRect();
    const h = box.height;
    let ranges: [number, number][] = [];
    if (menuOpen) ranges = [[0, h]];
    else {
      for (const b of bands) {
        const r = b.getBoundingClientRect();
        if (r.height && r.bottom > box.top && r.top < box.bottom && b.dataset.tone === 'dark') ranges.push([Math.max(0, r.top - box.top), Math.min(h, r.bottom - box.top)]);
      }
      const end = main.getBoundingClientRect().bottom - box.top;
      if (end < h) ranges.push([Math.max(0, end), h]);
      // The big theatre photo is pale: where it passes behind the logo, the logo is black.
      const r = photo?.getBoundingClientRect();
      if (r && r.left < box.left + 10) {
        const [a, b] = [Math.max(0, r.top - box.top), Math.min(h, r.bottom - box.top)];
        if (a < b) ranges = ranges.flatMap(([x, y]) => [[x, Math.min(y, a)], [Math.max(x, b), y]] as [number, number][]).filter(([x, y]) => x < y);
      }
    }
    const stops = (inside: string, outside: string) => {
      let at = 0;
      const s: string[] = [];
      for (const [a, b] of ranges.sort((x, y) => x[0] - y[0])) {
        s.push(`${outside} ${at}px ${a}px`, `${inside} ${a}px ${b}px`);
        at = b;
      }
      s.push(`${outside} ${at}px ${h}px`);
      return `linear-gradient(${s.join(',')})`;
    };
    const key = ranges.map((r) => r.map((v) => v.toFixed(1))).join('|');
    if (key === last) return;
    last = key;
    light.style.maskImage = stops('#000', 'transparent');
    dark.style.maskImage = stops('transparent', '#000');
  };
  last = 'first';
  paint();
  gsap.ticker.add(paint);

  // The intro under each page title lines up with the first word of the menu (--menu-at in global.css).
  const nav = $('.nav')!;
  const first = $('.top', nav)!;
  const align = () => {
    if (!nav.offsetWidth) return;
    const at = nav.getBoundingClientRect().right - first.getBoundingClientRect().left - parseFloat(getComputedStyle(first).paddingLeft);
    document.documentElement.style.setProperty('--menu-at', `${at.toFixed(2)}px`);
  };
  document.fonts.ready.then(align);
  matchMedia('(min-width: 900px)').addEventListener('change', align);

  // Menu for tablet and mobile
  const burger = $<HTMLButtonElement>('[data-burger]')!;
  const label = $('[data-burger-label]')!;
  const menu = $('[data-menu]')!;
  const rest = [main, $('[data-footer]')!];
  const items = $$(':scope > nav > ul > li, p', menu);
  // Theatre systems and Displays open their links under their own title, one at a time.
  const groups = $$('[data-menu-sub]', menu);
  const expand = (group: HTMLElement, open: boolean, now = false) => {
    const button = $('button', group)!;
    const links = button.nextElementSibling as HTMLElement;
    if ((button.getAttribute('aria-expanded') === 'true') === open) return;
    button.setAttribute('aria-expanded', String(open));
    links.inert = !open;
    gsap.to(links, { height: open ? 'auto' : 0, duration: reduced || now ? 0 : 0.45, ease: 'power3.inOut', overwrite: true });
  };
  groups.forEach((group) => $('button', group)!.addEventListener('click', () => {
    const open = $('button', group)!.getAttribute('aria-expanded') !== 'true';
    groups.forEach((g) => expand(g, g === group && open));
  }));
  const toggle = (open: boolean) => {
    if (open === menuOpen) return;
    burger.setAttribute('aria-expanded', String(open));
    label.textContent = open ? 'Close' : 'Menu';
    rest.forEach((e) => (e.inert = open));
    document.documentElement.style.overflow = open ? 'hidden' : '';
    open ? lenis?.stop() : lenis?.start();
    gsap.killTweensOf([menu, ...items]);
    const d = reduced ? 0 : 1;
    if (open) {
      groups.forEach((g) => expand(g, false, true));
      menu.hidden = false;
      menuOpen = true;
      gsap.fromTo(menu, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.55 * d, ease: 'power3.inOut' });
      gsap.fromTo(items, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5 * d, stagger: 0.05 * d, delay: 0.25 * d, ease: 'power3.out' });
    } else {
      gsap.to(menu, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.45 * d, ease: 'power3.inOut', onComplete: () => { menu.hidden = true; } });
      menuOpen = false;
    }
  };
  burger.addEventListener('click', () => toggle(!menuOpen));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen) { toggle(false); burger.focus(); } });
  // The open menu fades straight into the next page. It closes for links that stay here,
  // and when the browser's back button returns to this page.
  $$<HTMLAnchorElement>('a', menu).forEach((a) => a.addEventListener('click', (e) => {
    const stays = a.hash && a.pathname === location.pathname;
    if (stays || a.protocol !== location.protocol || e.metaKey || e.ctrlKey || e.shiftKey) toggle(false);
  }));
  addEventListener('pageshow', (e) => {
    if (!e.persisted || !menuOpen) return;
    toggle(false);
    gsap.getTweensOf(menu).forEach((t) => t.progress(1));
  });
  matchMedia('(min-width: 900px)').addEventListener('change', () => toggle(false));
}
