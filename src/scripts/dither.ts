import { gsap } from 'gsap';
import { $$, reduced } from './env';

const GREY = '#a6a6a6';
const BLACK = '#111';
// 8 x 8 Bayer matrix: gives the reveal its regular, printed look.
const BAYER = (() => {
  let m = [[0]];
  while (m.length < 8) {
    const n = m.length;
    m = Array.from({ length: n * 2 }, (_, y) => Array.from({ length: n * 2 }, (_, x) => 4 * m[y % n][x % n] + [[0, 2], [3, 1]][+(y >= n)][+(x >= n)]));
  }
  return m.map((r) => r.map((v) => (v + 0.5) / 64));
})();

function play(pic: HTMLElement, img: HTMLImageElement) {
  const w = pic.offsetWidth;
  const h = pic.offsetHeight;
  if (!w || !h || !img.naturalWidth) return pic.classList.add('is-ready');
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const cell = Math.round((w > 900 ? 8 : w > 500 ? 6 : 5) * dpr);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d');
  const cols = Math.ceil(canvas.width / cell);
  const rows = Math.ceil(canvas.height / cell);
  const small = document.createElement('canvas');
  small.width = cols;
  small.height = rows;
  const sctx = small.getContext('2d', { willReadFrequently: true });
  if (!ctx || !sctx) return pic.classList.add('is-ready');

  // Same crop as object-fit: cover.
  const k = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const [px, py] = getComputedStyle(img).objectPosition.split(' ').map((v) => parseFloat(v) / 100);
  const sw = w / k;
  const sh = h / k;
  sctx.drawImage(img, (img.naturalWidth - sw) * px, (img.naturalHeight - sh) * py, sw, sh, 0, 0, cols, rows);
  const data = sctx.getImageData(0, 0, cols, rows).data;

  const n = cols * rows;
  const lum = new Float32Array(n);
  let lo = 1;
  let hi = 0;
  for (let i = 0; i < n; i++) {
    const l = (data[i * 4] * 0.299 + data[i * 4 + 1] * 0.587 + data[i * 4 + 2] * 0.114) / 255;
    lum[i] = l;
    if (l < lo) lo = l;
    if (l > hi) hi = l;
  }
  const order = new Float32Array(n);
  for (let i = 0; i < n; i++) order[i] = BAYER[((i / cols) | 0) % 8][(i % cols) % 8] * 0.75 + Math.random() * 0.25;
  const queue = Array.from({ length: n }, (_, i) => i).sort((a, b) => order[a] - order[b]);

  ctx.fillStyle = GREY;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  pic.append(canvas);
  pic.classList.add('is-ready');
  ctx.fillStyle = BLACK;

  let dots = 0;
  let cleared = 0;
  const state = { dots: 0, clear: 0 };
  const draw = () => {
    for (const end = Math.floor(state.dots * n); dots < end; dots++) {
      const i = queue[dots];
      const r = (1 - (lum[i] - lo) / (hi - lo || 1)) * cell * 0.62;
      if (r < cell * 0.08) continue;
      ctx.beginPath();
      ctx.arc((i % cols) * cell + cell / 2, ((i / cols) | 0) * cell + cell / 2, r, 0, 7);
      ctx.fill();
    }
    for (const end = Math.floor(state.clear * n); cleared < end; cleared++) {
      const i = queue[cleared];
      ctx.clearRect((i % cols) * cell, ((i / cols) | 0) * cell, cell, cell);
    }
  };
  gsap.timeline({ onUpdate: draw, onComplete: () => canvas.remove() })
    .to(state, { dots: 1, duration: 0.55, ease: 'power1.out' })
    .to(state, { clear: 1, duration: 0.85, ease: 'power1.inOut' }, '+=0.15');
}

export function initDither() {
  const pics = $$('[data-pic]');
  if (reduced) return pics.forEach((p) => p.classList.add('is-ready'));
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const pic = e.target as HTMLElement;
      io.unobserve(pic);
      const img = pic.querySelector('img')!;
      img.loading = 'eager';
      const ready = img.complete ? Promise.resolve() : new Promise<void>((res) => { img.onload = img.onerror = () => res(); });
      ready.then(() => play(pic, img));
    }
  }, { rootMargin: '0px 0px -6% 0px' });
  pics.forEach((p) => io.observe(p));
}
