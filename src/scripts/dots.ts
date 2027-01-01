import { gsap } from 'gsap';
import { reduced } from './env';

interface Seed { x: number; y: number; r: number; red: boolean }
interface Dot extends Seed { dx: number; dy: number; vx: number; vy: number; glow: number }

interface Options { /** How far from the cursor dots react, in pixels. */ reach?: number; push?: number; /** One fixed colour and size for every dot; they only lean away. */ color?: string }

/**
 * Dots that lean away from the cursor, grow and light up, then spring back.
 * Used for the footer and for the numbered blocks on Home.
 */
export function dotField(canvas: HTMLCanvasElement, zone: HTMLElement, layout: (w: number, h: number) => Seed[], { reach: REACH = 130, push: PUSH = 26, color }: Options = {}) {
  const ctx = canvas.getContext('2d')!;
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
    dots = layout(w, h).map((s) => ({ ...s, dx: 0, dy: 0, vx: 0, vy: 0, glow: 0 }));
    draw();
  };
  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    for (const d of dots) {
      const g = Math.round(69 + d.glow * 186);
      ctx.fillStyle = color ?? (d.red ? '#fc0404' : `rgb(${g} ${g} ${g})`);
      ctx.beginPath();
      ctx.arc(d.x + d.dx, d.y + d.dy, color ? d.r : d.r * (1 + d.glow * (d.red ? 0.6 : 1.3)), 0, 7);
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
      const push = f * PUSH * (1 + m.pulse * 2.3);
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
  zone.addEventListener('pointermove', place);
  zone.addEventListener('pointerleave', () => toOn(0));
  zone.addEventListener('pointerdown', (e) => {
    place(e);
    gsap.fromTo(m, { pulse: 1 }, { pulse: 0, duration: 0.7, ease: 'power2.out', overwrite: false });
    if (e.pointerType !== 'mouse') gsap.delayedCall(0.5, () => toOn(0));
  });
}
