import { gsap } from 'gsap';
import { $, reduced } from './env';

const NS = 'http://www.w3.org/2000/svg';
const RED = '#FC0404';
const LIGHT = '#C4C4C4';
const SPEED = 560; // Drawing units per second. The drawing is 1017 wide.
const START = 'M404.5 424V440H';

interface Device { lit: SVGPathElement[]; dot: SVGPathElement; area: number[]; route: string; answer: () => gsap.core.Timeline }

/**
 * Home drawing: a key lights up on the control panel, a signal runs along the red cable
 * and each device answers. Plays once in view and ends on the drawing as it was.
 * A click on a device sends it a signal again; the panel sends one to all three.
 */
export function initDiagram() {
  const art = $('[data-drawing="theatre"]');
  const svg = art && $<SVGSVGElement>('svg', art);
  if (!svg || reduced) return;
  const all = [...svg.querySelectorAll('path')];
  const red = (k: string) => all.filter((p) => p.getAttribute(k) === RED);
  const [clockDot, panelDot, screenDot, remoteDot] = red('fill');
  const lines = all.filter((p) => p.getAttribute('stroke') !== RED && p.getAttribute('fill') !== RED);
  const box = new Map(lines.map((p) => [p, p.getBBox()]));
  const ink = new Map(lines.map((p) => [p, p.getAttribute('stroke')!]));
  const starts = (d: string) => lines.find((p) => p.getAttribute('d')!.startsWith(d))!;
  const trace = starts('M742.5 165');
  const key = starts('M397.3 214');
  const minute = starts('M126.5 234V190');
  const hour = starts('M126.5 234L156.5');

  const inside = ([x, y, w, h]: number[]) => lines.filter((p) => { const b = box.get(p)!; return b.x >= x && b.x + b.width <= x + w && b.y >= y && b.y + b.height <= y + h; });
  // Only the brighter lines of a device light up.
  const bright = (area: number[]) => inside(area).filter((p) => ink.get(p) === '#7A7A7A');
  const light = (t: gsap.core.Timeline, items: SVGPathElement[], { hold = 0.9, stagger = 0, out = 0.9 } = {}) => t
    .to(items, { attr: { stroke: LIGHT }, duration: 0.35, stagger }, 0)
    .to(items, { attr: { stroke: (_: number, p: SVGPathElement) => ink.get(p)! }, duration: out, stagger, ease: 'power1.inOut' }, 0.35 + hold);

  const clockArea = [36, 143, 181, 182];
  const screenArea = [592, 91, 281, 282];
  const remoteArea = [926, 139, 69, 190];
  const keys = inside(remoteArea).filter((p) => Math.round(box.get(p)!.width) === 16 && Math.round(box.get(p)!.height) === 16);

  // The clock waits at a quarter to four, then the signal sets it to the time in the drawing.
  const turn = (m: number, h: number) => { gsap.set(minute, { rotation: m, svgOrigin: '126.5 234' }); gsap.set(hour, { rotation: h, svgOrigin: '126.5 234' }); };
  turn(-90, -7.5);
  let late = true;

  const clock: Device = {
    area: clockArea, lit: bright(clockArea), dot: clockDot, route: `${START}126.5V324`,
    answer() {
      const t = light(gsap.timeline(), this.lit);
      // Later signals only nudge the hands, so that they never jump.
      if (!late) t.to(minute, { rotation: -18, duration: 0.5, ease: 'power2.inOut' }, 0).to(hour, { rotation: -1.5, duration: 0.5, ease: 'power2.inOut' }, 0);
      t.to([minute, hour], { rotation: 0, duration: late ? 1.4 : 0.8, ease: 'power2.inOut' }, late ? 0 : 0.5);
      late = false;
      return t;
    },
  };
  const screen: Device = {
    area: screenArea, lit: bright(screenArea).filter((p) => p !== trace), dot: screenDot, route: `${START}732.5V372`,
    answer() {
      const t = light(gsap.timeline(), this.lit);
      light(t, [trace], { hold: 1.5 });
      return t.fromTo(trace,
        { attr: { pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1.002 } },
        { attr: { 'stroke-dashoffset': 0 }, duration: 1.2, ease: 'none', immediateRender: false, onComplete: () => ['pathLength', 'stroke-dasharray', 'stroke-dashoffset'].forEach((a) => trace.removeAttribute(a)) }, 0);
    },
  };
  const remote: Device = {
    area: remoteArea, lit: bright(remoteArea).filter((p) => !keys.includes(p)), dot: remoteDot, route: `${START}960.5V328`,
    answer() {
      return light(light(gsap.timeline(), this.lit), keys, { hold: 0.12, stagger: 0.07, out: 0.5 });
    },
  };

  const beat = (dot: SVGPathElement) => gsap.timeline()
    .to(dot, { scale: 1.3, duration: 0.2, transformOrigin: '50% 50%' })
    .to(dot, { scale: 1, duration: 0.5, ease: 'power2.out' });
  const dots = panelDot.parentNode!.parentNode!;

  let playing: gsap.core.Timeline | undefined;
  const send = (to: Device[]) => {
    if (playing?.isActive()) return;
    // Without transforms the browser draws the dots and hands exactly as in the file again.
    const t = (playing = gsap.timeline({ onComplete: () => [panelDot, clockDot, screenDot, remoteDot, minute, hour].forEach((p) => { if (p !== minute && p !== hour || !late) { gsap.set(p, { clearProps: 'all' }); p.removeAttribute('transform'); } }) }));
    t.add(light(gsap.timeline(), [key], { hold: 0.35 }), 0).add(beat(panelDot), 0.15);
    for (const d of to) {
      const pulse = document.createElementNS(NS, 'path');
      pulse.setAttribute('d', d.route);
      pulse.setAttribute('stroke', RED);
      // 1.5px on every screen, although the drawing itself is scaled.
      pulse.setAttribute('stroke-width', String(Math.min(7, (1.5 * 1017) / (svg.clientWidth || 1017))));
      const length = pulse.getTotalLength();
      const tail = 46;
      pulse.setAttribute('stroke-dasharray', `${tail} ${length + tail}`);
      pulse.setAttribute('stroke-dashoffset', String(tail));
      dots.parentNode!.insertBefore(pulse, dots);
      const run = (length + tail) / SPEED;
      const there = 0.3 + length / SPEED;
      t.to(pulse, { attr: { 'stroke-dashoffset': -length }, duration: run, ease: 'none', onComplete: () => pulse.remove() }, 0.3)
        .add(beat(d.dot), there)
        .add(d.answer(), there);
    }
  };

  const everyone = [clock, screen, remote];
  for (const [area, to] of [[[286, 15, 237, 410], everyone], ...everyone.map((d) => [d.area, [d]])] as [number[], Device[]][]) {
    const hit = document.createElementNS(NS, 'rect');
    ['x', 'y', 'width', 'height'].forEach((k, i) => hit.setAttribute(k, String(area[i])));
    hit.setAttribute('fill', 'transparent');
    hit.style.cursor = 'pointer';
    hit.style.setProperty('-webkit-tap-highlight-color', 'transparent');
    hit.addEventListener('click', () => send(to));
    svg.append(hit);
  }

  return () => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      // A moment to see the drawing at rest first.
      gsap.delayedCall(0.9, () => send(everyone));
    }, { threshold: 0.75 });
    io.observe(art);
  };
}
