import { gsap } from 'gsap';
import { $, reduced } from './env';

type Path = SVGPathElement;
type Area = [x: number, y: number, w: number, h: number];
interface Light { at?: number; hold?: number; out?: number; stagger?: number | ((i: number, p: Path) => number) }

const NS = 'http://www.w3.org/2000/svg';
export const RED = '#FC0404';
const LIGHT = '#C4C4C4';

/**
 * What the animated line drawings share. Every drawing starts as it is in the file,
 * plays once when the visitor reaches it, and ends as it is in the file.
 */
export function openDrawing(name: string) {
  const art = $(`[data-drawing="${name}"]`);
  const svg = art && $<SVGSVGElement>('svg', art);
  if (!svg || reduced) return null;
  const all = [...svg.querySelectorAll('path')];
  const dots = all.filter((p) => p.getAttribute('fill') === RED);
  const lines = all.filter((p) => p.getAttribute('stroke') !== RED && !dots.includes(p));
  const box = new Map(lines.map((p) => [p, p.getBBox()]));
  const ink = new Map(lines.map((p) => [p, p.getAttribute('stroke')!]));

  const starts = (d: string) => lines.find((p) => p.getAttribute('d')!.startsWith(d))!;
  const inside = ([x, y, w, h]: Area) => lines.filter((p) => { const b = box.get(p)!; return b.x >= x && b.x + b.width <= x + w && b.y >= y && b.y + b.height <= y + h; });
  const square = (area: Area, size: number) => inside(area).filter((p) => Math.round(box.get(p)!.width) === size && Math.round(box.get(p)!.height) === size);
  const bright = (area: Area) => inside(area).filter((p) => ink.get(p) === '#7A7A7A');

  /** Lines brighten to a soft grey, then return to their own colour. */
  const light = (t: gsap.core.Timeline, items: Path[], { at = 0, hold = 0.9, stagger = 0, out = 0.9 }: Light = {}) => t
    .to(items, { attr: { stroke: LIGHT }, duration: 0.35, stagger: stagger as gsap.NumberValue & number }, at)
    .to(items, { attr: { stroke: (_: number, p: Path) => ink.get(p)! }, duration: out, stagger: stagger as gsap.NumberValue & number, ease: 'power1.inOut' }, at + 0.35 + hold);

  /** One small pulse of a red dot. */
  const beat = (dot: Path) => gsap.timeline()
    .to(dot, { scale: 1.3, duration: 0.2, transformOrigin: '50% 50%' })
    .to(dot, { scale: 1, duration: 0.5, ease: 'power2.out' });

  /** Without transforms the browser draws a shape exactly as in the file again. */
  const settle = (items: Path[]) => {
    for (const p of items) {
      gsap.set(p, { clearProps: 'all' });
      ['transform', 'data-svg-origin', 'style'].forEach((a) => p.removeAttribute(a));
    }
    lines.forEach((p) => p.setAttribute('stroke', ink.get(p)!));
  };

  const add = (d: string, attrs: Record<string, string>, before: Node | null, parent: Node) => {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d);
    for (const k in attrs) p.setAttribute(k, attrs[k]);
    parent.insertBefore(p, before);
    return p;
  };

  /** An invisible area over a part of the drawing that plays it again. */
  const onClick = (area: Area, play: () => void) => {
    const hit = document.createElementNS(NS, 'rect');
    ['x', 'y', 'width', 'height'].forEach((k, i) => hit.setAttribute(k, String(area[i])));
    hit.setAttribute('fill', 'transparent');
    hit.style.cursor = 'pointer';
    hit.style.setProperty('-webkit-tap-highlight-color', 'transparent');
    hit.addEventListener('click', play);
    svg.append(hit);
  };

  /** Plays once, a moment after three quarters of the drawing has come into view. */
  const whenReached = (play: () => void) => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      gsap.delayedCall(0.9, play);
    }, { threshold: 0.75 });
    io.observe(art);
  };

  return { svg, dots, box, starts, inside, square, bright, light, beat, settle, add, onClick, whenReached };
}
