import { $, $$ } from './env';
import { dotField } from './dots';

// Each number is a line one dot wide, left open in a grid of 19 x 19 equal dots.
// 4px dots every 6px fill the 112px block edge to edge. Larger dots leave too few to draw a clear 2 or 3.
const GRID = 19;
const STEP = 6;
const RADIUS = 2;
const NUMBERS: Record<string, string[]> = {
  1: ['...#...', '..##...', '.#.#...', '...#...', '...#...', '...#...', '...#...', '...#...', '...#...', '...#...', '.#####.'],
  2: ['.#####.', '#.....#', '......#', '......#', '.....#.', '....#..', '...#...', '..#....', '.#.....', '#......', '#######'],
  3: ['.#####.', '#.....#', '......#', '......#', '......#', '..####.', '......#', '......#', '......#', '#.....#', '.#####.'],
  4: ['.....#.', '....##.', '...#.#.', '..#..#.', '.#...#.', '#....#.', '#....#.', '#######', '.....#.', '.....#.', '.....#.'],
};

/** Home, "What we do": dotted number blocks, and the position dots under the mobile carousel. */
export function initSteps() {
  for (const canvas of $$<HTMLCanvasElement>('[data-number]')) {
    const shape = NUMBERS[canvas.dataset.number!];
    dotField(canvas, canvas.parentElement!, () => {
      const seeds = [];
      for (let y = 0; y < GRID; y++) {
        for (let x = 0; x < GRID; x++) {
          if (shape[y - 4]?.[x - 6] === '#') continue;
          seeds.push({ x: x * STEP + RADIUS, y: y * STEP + RADIUS, r: RADIUS, red: false });
        }
      }
      return seeds;
    }, { reach: 40, push: 3, color: getComputedStyle(canvas).color });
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
