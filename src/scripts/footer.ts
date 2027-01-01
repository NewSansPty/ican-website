import { $ } from './env';
import { dotField } from './dots';

export function initFooter() {
  const footer = $('[data-footer]')!;
  // The page lifts off the footer, if the whole footer fits on the screen.
  const fit = () => footer.classList.toggle('is-revealed', footer.offsetHeight <= innerHeight + 1);
  fit();
  new ResizeObserver(fit).observe(footer);
  addEventListener('resize', fit);

  // Seven rows of dots that grow downwards, with one red dot in the last row. On desktop its left
  // edge, like that of the dot beside the clock, lines up with the small links.
  const RED = 4;
  const size = (row: number) => 0.9 + row * 0.28;
  // The space under the last row equals the space between the last two rows, from edge to edge.
  const below = 20 - size(5);
  const canvas = $<HTMLCanvasElement>('[data-dots]', footer)!;
  const links = $('[data-small-links]', footer)!;
  const desktop = matchMedia('(min-width: 900px)');
  dotField(canvas, footer, (w, h) => {
    let step = 20;
    let redX = 0;
    if (desktop.matches) redX = links.getBoundingClientRect().left - canvas.getBoundingClientRect().left + RED;
    else {
      const cols = Math.round(w / step);
      step = w / cols;
      redX = (Math.round((1150 / 1440) * cols - 0.5) + 0.5) * step;
    }
    const redCol = Math.floor(redX / step);
    const first = redX - redCol * step;
    const cols = Math.floor((w - first) / step) + 1;
    return Array.from({ length: 7 * cols }, (_, i) => {
      const row = Math.floor(i / cols);
      const red = row === 6 && i % cols === redCol;
      return { x: first + (i % cols) * step, y: h - below - (6 - row) * 20, r: red ? RED : size(row), red };
    });
  });

  $('[data-year]', footer)!.textContent = String(new Date().getFullYear());
  const clock = $<HTMLTimeElement>('[data-clock]', footer)!;
  const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Johannesburg' });
  const tick = () => { clock.textContent = `${time.format(new Date())} SAST`; };
  tick();
  setInterval(tick, 10_000);
}
