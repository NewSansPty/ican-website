import { gsap } from 'gsap';
import { $, reduced } from './env';

interface Dot { x: number; y: number; r: number; red: boolean; dx: number; dy: number; vx: number; vy: number; glow: number }

/** Dot field: dots lean away from the cursor, grow and light up, then spring back. */
function initDots(footer: HTMLElement) {
  const canvas = $<HTMLCanvasElement>('[data-dots]', footer)!;
  const ctx = canvas.getContext('2d')!;
  const REACH = 130;
  let dots: Dot[] = [];
  let w = 0;
  let h = 0;
  const build = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dots = [];
    const cols = Math.round(w / 20);
    const step = w / cols;
    const redCol = Math.round((1150 / 1440) * cols - 0.5);
    for (let row = 0; row < 7; row++) {
      for (let c = 0; c < cols; c++) {
        const red = row === 6 && c === redCol;
        dots.push({ x: (c + 0.5) * step, y: h - 130 + row * 20, r: red ? 4 : 0.9 + row * 0.28, red, dx: 0, dy: 0, vx: 0, vy: 0, glow: 0 });
      }
    }
    draw();
  };
  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    for (const d of dots) {
      const g = Math.round(69 + d.glow * 186);
      ctx.fillStyle = d.red ? '#fc0404' : `rgb(${g} ${g} ${g})`;
      ctx.beginPath();
      ctx.arc(d.x + d.dx, d.y + d.dy, d.r * (1 + d.glow * (d.red ? 0.6 : 1.3)), 0, 7);
      ctx.fill();
    }
  };
  build();
  new ResizeObserver(() => { if (canvas.clientWidth !== w || canvas.clientHeight !== h) build(); }).observe(canvas);
  if (reduced) return;

  // GSAP eases the cursor position and strength; the dots follow with a spring.
  const m = { x: 0, y: 0, on: 0, pulse: 0 };
  const toX = gsap.quickTo(m, 'x', { duration: 0.35, ease: 'power3' });
  const toY = gsap.quickTo(m, 'y', { duration: 0.35, ease: 'power3' });
  const toOn = gsap.quickTo(m, 'on', { duration: 0.6, ease: 'power2' });
  let running = false;
  const tick = () => {
    let moving = m.on > 0.002 || m.pulse > 0.002;
    for (const d of dots) {
      const ox = d.x - m.x;
      const oy = d.y - m.y;
      const dist = Math.hypot(ox, oy) || 1;
      const f = Math.max(0, 1 - dist / REACH) ** 2 * m.on;
      const push = f * (26 + m.pulse * 60);
      d.vx = (d.vx + ((ox / dist) * push - d.dx) * 0.16) * 0.74;
      d.vy = (d.vy + ((oy / dist) * push - d.dy) * 0.16) * 0.74;
      d.dx += d.vx;
      d.dy += d.vy;
      d.glow += (Math.min(1, f * 1.6) - d.glow) * 0.18;
      if (Math.abs(d.dx) + Math.abs(d.dy) + d.glow > 0.02) moving = true;
    }
    draw();
    if (!moving) {
      gsap.ticker.remove(tick);
      running = false;
    }
  };
  const start = () => { if (!running) { running = true; gsap.ticker.add(tick); } };
  const place = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    if (m.on < 0.05) { toX(x, x); toY(y, y); } else { toX(x); toY(y); }
    toOn(y > -REACH ? 1 : 0);
    start();
  };
  footer.addEventListener('pointermove', place);
  footer.addEventListener('pointerleave', () => toOn(0));
  footer.addEventListener('pointerdown', (e) => {
    place(e);
    gsap.fromTo(m, { pulse: 1 }, { pulse: 0, duration: 0.7, ease: 'power2.out', overwrite: false });
    if (e.pointerType !== 'mouse') gsap.delayedCall(0.5, () => toOn(0));
  });
}

export function initFooter() {
  const footer = $('[data-footer]')!;
  // The page lifts off the footer, if the whole footer fits on the screen.
  const fit = () => footer.classList.toggle('is-revealed', footer.offsetHeight <= innerHeight);
  fit();
  new ResizeObserver(fit).observe(footer);
  addEventListener('resize', fit);

  initDots(footer);

  $('[data-year]', footer)!.textContent = String(new Date().getFullYear());
  const clock = $<HTMLTimeElement>('[data-clock]', footer)!;
  const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Johannesburg' });
  const tick = () => { clock.textContent = `${time.format(new Date())} SAST`; };
  tick();
  setInterval(tick, 10_000);
}
