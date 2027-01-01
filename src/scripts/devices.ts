import { gsap } from 'gsap';
import { openDrawing } from './drawing';

type Area = [number, number, number, number];

/** Plays the parts of a drawing once, one after the other. */
function inTurn(art: NonNullable<ReturnType<typeof openDrawing>>, parts: { dot: SVGPathElement; answer: () => gsap.core.Timeline }[], done: () => void) {
  return () => art.whenReached(() => {
    const t = gsap.timeline({ onComplete: () => { art.settle(art.dots); done(); } });
    parts.forEach((p, i) => t.add(art.beat(p.dot), i * 1.25).add(p.answer(), i * 1.25 + 0.1));
  });
}

/** Alex DCP: the clock sets itself, a touch spreads over the keys, the sockets light up in a row. */
function alex() {
  const art = openDrawing('alex');
  if (!art) return;
  const { starts, square, bright, light, box } = art;
  const clockArea: Area = [104, 41, 146, 89];
  const screenArea: Area = [38, 155, 278, 215];
  const socketArea: Area = [34, 424, 286, 64];
  const minute = starts('M207.002 85.5V69');
  const hour = starts('M207.002 85.5L219');
  const centre = '207.002 85.5';
  const clockLines = bright(clockArea);
  const keys = square(screenArea, 27);
  const screenLines = bright(screenArea).filter((p) => !keys.includes(p));
  const sockets = bright(socketArea);
  const middle = (p: SVGPathElement) => { const b = box.get(p)!; return [b.x + b.width / 2, b.y + b.height / 2]; };
  const [tx, ty] = middle(starts('M204.302 243'));

  gsap.set(minute, { rotation: -90, svgOrigin: centre });
  gsap.set(hour, { rotation: -7.5, svgOrigin: centre });

  return inTurn(art, [
    {
      dot: art.dots[0],
      answer: () => light(gsap.timeline(), clockLines).to([minute, hour], { rotation: 0, duration: 1.4, ease: 'power2.inOut' }, 0),
    },
    {
      dot: art.dots[1],
      answer: () => light(light(gsap.timeline(), screenLines), keys, { at: 0.15, hold: 0.1, out: 0.6, stagger: (_, p) => { const [x, y] = middle(p); return Math.hypot(x - tx, y - ty) * 0.0045; } }),
    },
    {
      dot: art.dots[2],
      answer: () => light(gsap.timeline(), sockets, { hold: 0.45, stagger: (_, p) => Math.floor((middle(p)[0] - 34) / 74) * 0.16 }),
    },
  ], () => art.settle([minute, hour]));
}

/** Ally: the clock sets itself, a light passes over the keys, then over the keyboard tray. */
function ally() {
  const art = openDrawing('ally');
  if (!art) return;
  const { starts, square, bright, light } = art;
  const minute = starts('M167 85V');
  const hour = starts('M167 85L');
  const centre = '167 85';
  const keys = square([70, 450, 200, 60], 20);
  const clockLines = bright([130, 50, 75, 70]);
  const tray = [starts('M1 588'), starts('M10 602')];

  gsap.set(minute, { rotation: -90, svgOrigin: centre });
  gsap.set(hour, { rotation: -7.5, svgOrigin: centre });

  return inTurn(art, [
    { dot: art.dots[0], answer: () => light(gsap.timeline(), clockLines).to([minute, hour], { rotation: 0, duration: 1.4, ease: 'power2.inOut' }, 0) },
    { dot: art.dots[1], answer: () => light(gsap.timeline(), keys, { at: 0.15, hold: 0.1, out: 0.6, stagger: (i) => ((i % 8) + Math.floor(i / 8)) * 0.09 }) },
    { dot: art.dots[2], answer: () => light(gsap.timeline(), tray, { hold: 0.6, stagger: 0.12 }) },
  ], () => art.settle([minute, hour]));
}

/** SynClock: light runs round the dial as the hands move to the time, then the date lines, then the case. */
function synclock() {
  const art = openDrawing('synclock');
  if (!art) return;
  const { starts, light, add } = art;
  const hands = starts('M292 376');
  const ticks = starts('M353 360');
  const dial = starts('M360 360');
  const details = [starts('M150 330'), starts('M150 372'), starts('M150 418')];
  const wall = [starts('M100 150'), starts('M101 158')];
  const centre = '310 360';
  const layer = hands.parentNode!;

  // Both hands are one line in the drawing. Two lines stand in for it while they move.
  const pair = ['M310 360L324 326', 'M310 360L292 376'].map((d) => add(d, { stroke: '#7A7A7A', 'stroke-width': '1.5' }, hands, layer));
  hands.style.display = 'none';
  const [minute, hour] = pair;
  gsap.set(minute, { rotation: -90, svgOrigin: centre });
  gsap.set(hour, { rotation: -7.5, svgOrigin: centre });

  return inTurn(art, [
    {
      dot: art.dots[0],
      answer() {
        const t = light(gsap.timeline(), [dial], { hold: 1.1 });
        t.to(pair, { rotation: 0, duration: 1.5, ease: 'power2.inOut' }, 0);
        t.to(pair, { attr: { stroke: '#C4C4C4' }, duration: 0.35 }, 0).to(pair, { attr: { stroke: '#7A7A7A' }, duration: 0.9, ease: 'power1.inOut' }, 1.45);
        // The marks are one line too: a copy of each runs clockwise from twelve.
        const marks = ticks.getAttribute('d')!.split('M').slice(1);
        const run = [...marks.slice(9), ...marks.slice(0, 9)].map((d) => add(`M${d}`, { stroke: '#C4C4C4', opacity: '0' }, hands, layer));
        t.to(run, { attr: { opacity: 1 }, duration: 0.2, stagger: 0.1 }, 0.1)
          .to(run, { attr: { opacity: 0 }, duration: 0.7, stagger: 0.1, onComplete: () => run.forEach((p) => p.remove()) }, 0.5);
        return t;
      },
    },
    { dot: art.dots[1], answer: () => light(gsap.timeline(), details, { hold: 0.5, stagger: 0.22 }) },
    { dot: art.dots[2], answer: () => light(gsap.timeline(), wall, { hold: 0.6, stagger: 0.12 }) },
  ], () => { hands.removeAttribute('style'); pair.forEach((p) => p.remove()); });
}

/** Returns the functions that wait for the visitor to reach each drawing. */
export const initDevices = () => [alex(), ally(), synclock()];
