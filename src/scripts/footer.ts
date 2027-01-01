import { $ } from './env';
import { dotField } from './dots';

export function initFooter() {
  const footer = $('[data-footer]')!;
  // The page lifts off the footer, if the whole footer fits on the screen.
  const fit = () => footer.classList.toggle('is-revealed', footer.offsetHeight <= innerHeight + 1);
  fit();
  new ResizeObserver(fit).observe(footer);
  addEventListener('resize', fit);

  // Seven rows of dots that grow downwards, with one red dot in the last row.
  dotField($<HTMLCanvasElement>('[data-dots]', footer)!, footer, (w, h) => {
    const cols = Math.round(w / 20);
    const step = w / cols;
    const redCol = Math.round((1150 / 1440) * cols - 0.5);
    return Array.from({ length: 7 * cols }, (_, i) => {
      const row = Math.floor(i / cols);
      const red = row === 6 && i % cols === redCol;
      return { x: ((i % cols) + 0.5) * step, y: h - 130 + row * 20, r: red ? 4 : 0.9 + row * 0.28, red };
    });
  });

  $('[data-year]', footer)!.textContent = String(new Date().getFullYear());
  const clock = $<HTMLTimeElement>('[data-clock]', footer)!;
  const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Johannesburg' });
  const tick = () => { clock.textContent = `${time.format(new Date())} SAST`; };
  tick();
  setInterval(tick, 10_000);
}
