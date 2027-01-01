import { $ } from './env';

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
