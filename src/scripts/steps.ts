import { $, $$ } from './env';
import { dotField } from './dots';

// Each number is left open in a grid of 16 x 16 red dots.
const GRID = 16;
const NUMBERS: Record<string, string[]> = {
  1: ['....##..', '...###..', '..####..', '.#####..', '.##.##..', '....##..', '....##..', '....##..', '....##..', '....##..', '.#######', '.#######'],
  2: ['.######.', '########', '##....##', '......##', '.....###', '....###.', '...###..', '..###...', '.###....', '###.....', '########', '########'],
  3: ['.######.', '########', '##....##', '......##', '......##', '..#####.', '..#####.', '......##', '......##', '##....##', '########', '.######.'],
  4: ['.....##.', '....###.', '...####.', '..##.##.', '.##..##.', '##...##.', '##...##.', '########', '########', '.....##.', '.....##.', '.....##.'],
};

/** Home, "What we do": dotted number blocks, and the position dots under the mobile carousel. */
export function initSteps() {
  for (const canvas of $$<HTMLCanvasElement>('[data-number]')) {
    const shape = NUMBERS[canvas.dataset.number!];
    dotField(canvas, canvas.parentElement!, (w) => {
      const step = w / GRID;
      const seeds = [];
      for (let y = 0; y < GRID; y++) {
        for (let x = 0; x < GRID; x++) {
          if (shape[y - 2]?.[x - 4] === '#') continue;
          // Larger towards the bottom, like the footer.
          seeds.push({ x: (x + 0.5) * step, y: (y + 0.5) * step, r: step * (0.3 + (y / (GRID - 1)) * 0.14), red: true });
        }
      }
      return seeds;
    }, { reach: 70, push: 9, swell: 0.12 });
  }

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
