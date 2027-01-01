import { gsap } from 'gsap';
import { openDrawing } from './drawing';

type Area = [number, number, number, number];

/** Plays the parts of a drawing one after the other, or one part again after a click. */
function inTurn(art: NonNullable<ReturnType<typeof openDrawing>>, parts: { area: Area; dot: SVGPathElement; answer: () => gsap.core.Timeline }[], done: () => void) {
  let playing: gsap.core.Timeline | undefined;
  const play = (some: typeof parts) => {
    if (playing?.isActive()) return;
    playing = gsap.timeline({ onComplete: () => { art.settle(art.dots); done(); } });
    some.forEach((p, i) => playing!.add(art.beat(p.dot), i * 1.25).add(p.answer(), i * 1.25 + 0.1));
  };
  parts.forEach((p) => art.onClick(p.area, () => play([p])));
  return () => art.whenReached(() => play(parts));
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
  let late = true;

  return inTurn(art, [
    {
      area: clockArea, dot: art.dots[0],
      answer() {
        const t = light(gsap.timeline(), clockLines);
        if (!late) t.to(minute, { rotation: -18, svgOrigin: centre, duration: 0.5, ease: 'power2.inOut' }, 0).to(hour, { rotation: -1.5, svgOrigin: centre, duration: 0.5, ease: 'power2.inOut' }, 0);
        t.to([minute, hour], { rotation: 0, duration: late ? 1.4 : 0.8, ease: 'power2.inOut' }, late ? 0 : 0.5);
        late = false;
        return t;
      },
    },
    {
      area: screenArea, dot: art.dots[1],
      answer: () => light(light(gsap.timeline(), screenLines), keys, { at: 0.15, hold: 0.1, out: 0.6, stagger: (_, p) => { const [x, y] = middle(p); return Math.hypot(x - tx, y - ty) * 0.0045; } }),
    },
    {
      area: socketArea, dot: art.dots[2],
      answer: () => light(gsap.timeline(), sockets, { hold: 0.45, stagger: (_, p) => Math.floor((middle(p)[0] - 34) / 74) * 0.16 }),
    },
  ], () => { if (!late) art.settle([minute, hour]); });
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
  const swap = (moving: boolean) => {
    hands.style.display = moving ? 'none' : '';
    pair.forEach((p) => { p.style.display = moving ? '' : 'none'; });
    if (!moving) hands.removeAttribute('style');
  };
  const [minute, hour] = pair;
  gsap.set(minute, { rotation: -90, svgOrigin: centre });
  gsap.set(hour, { rotation: -7.5, svgOrigin: centre });
  swap(true);
  let late = true;

  return inTurn(art, [
    {
      area: [259, 309, 102, 102], dot: art.dots[0],
      answer() {
        const t = light(gsap.timeline({ onStart: () => swap(true) }), [dial], { hold: 1.1 });
        const long = late ? 1.5 : 0.8;
        if (!late) t.to(minute, { rotation: -18, svgOrigin: centre, duration: 0.5, ease: 'power2.inOut' }, 0).to(hour, { rotation: -1.5, svgOrigin: centre, duration: 0.5, ease: 'power2.inOut' }, 0);
        t.to(pair, { rotation: 0, duration: long, ease: 'power2.inOut' }, late ? 0 : 0.5);
        t.to(pair, { attr: { stroke: '#C4C4C4' }, duration: 0.35 }, 0).to(pair, { attr: { stroke: '#7A7A7A' }, duration: 0.9, ease: 'power1.inOut' }, 1.45);
        // The marks are one line too: a copy of each runs clockwise from twelve.
        const marks = ticks.getAttribute('d')!.split('M').slice(1);
        const run = [...marks.slice(9), ...marks.slice(0, 9)].map((d) => add(`M${d}`, { stroke: '#C4C4C4', opacity: '0' }, hands, layer));
        t.to(run, { attr: { opacity: 1 }, duration: 0.2, stagger: 0.1 }, 0.1)
          .to(run, { attr: { opacity: 0 }, duration: 0.7, stagger: 0.1, onComplete: () => run.forEach((p) => p.remove()) }, 0.5);
        late = false;
        return t;
      },
    },
    { area: [140, 318, 110, 110], dot: art.dots[1], answer: () => light(gsap.timeline(), details, { hold: 0.5, stagger: 0.22 }) },
    { area: [40, 511, 420, 99], dot: art.dots[2], answer: () => light(gsap.timeline(), wall, { hold: 0.6, stagger: 0.12 }) },
  ], () => { if (!late) swap(false); });
}

/** Returns the functions that wait for the visitor to reach each drawing. */
export const initDevices = () => [alex(), synclock()];
