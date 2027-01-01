import { gsap } from 'gsap';
import { openDrawing, RED } from './drawing';

type Area = [number, number, number, number];
interface Device { area: Area; dot: SVGPathElement; route: string; answer: () => gsap.core.Timeline }

const SPEED = 560; // Drawing units per second. The drawing is 1017 wide.
const START = 'M404.5 424V440H';

/**
 * Home: a key lights up on the control panel, a signal runs along the red cable and each
 * device answers. A click on a device sends it a signal again; the panel sends one to all three.
 * Returns the function that waits for the visitor to reach the drawing.
 */
export function initDiagram() {
  const art = openDrawing('theatre');
  if (!art) return;
  const { svg, starts, inside, square, bright, light, beat, settle, add } = art;
  const [clockDot, panelDot, screenDot, remoteDot] = art.dots;
  const trace = starts('M742.5 165');
  const key = starts('M397.3 214');
  const minute = starts('M126.5 234V190');
  const hour = starts('M126.5 234L156.5');

  const clockArea: Area = [36, 143, 181, 182];
  const screenArea: Area = [592, 91, 281, 282];
  const remoteArea: Area = [926, 139, 69, 190];
  const keys = square(remoteArea, 16);
  const clockLines = bright(clockArea);
  const screenLines = bright(screenArea).filter((p) => p !== trace);
  const remoteLines = bright(remoteArea).filter((p) => !keys.includes(p));

  // The clock waits at a quarter to four, then the signal sets it to the time in the drawing.
  gsap.set(minute, { rotation: -90, svgOrigin: '126.5 234' });
  gsap.set(hour, { rotation: -7.5, svgOrigin: '126.5 234' });
  let late = true;

  const clock: Device = {
    area: clockArea, dot: clockDot, route: `${START}126.5V324`,
    answer() {
      const t = light(gsap.timeline(), clockLines);
      // Later signals only nudge the hands, so that they never jump.
      if (!late) t.to(minute, { rotation: -18, svgOrigin: '126.5 234', duration: 0.5, ease: 'power2.inOut' }, 0).to(hour, { rotation: -1.5, svgOrigin: '126.5 234', duration: 0.5, ease: 'power2.inOut' }, 0);
      t.to([minute, hour], { rotation: 0, duration: late ? 1.4 : 0.8, ease: 'power2.inOut' }, late ? 0 : 0.5);
      late = false;
      return t;
    },
  };
  const screen: Device = {
    area: screenArea, dot: screenDot, route: `${START}732.5V372`,
    answer() {
      const t = light(gsap.timeline(), screenLines);
      light(t, [trace], { hold: 1.5 });
      return t.fromTo(trace,
        { attr: { pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1.002 } },
        { attr: { 'stroke-dashoffset': 0 }, duration: 1.2, ease: 'none', immediateRender: false, onComplete: () => ['pathLength', 'stroke-dasharray', 'stroke-dashoffset'].forEach((a) => trace.removeAttribute(a)) }, 0);
    },
  };
  const remote: Device = {
    area: remoteArea, dot: remoteDot, route: `${START}960.5V328`,
    answer: () => light(light(gsap.timeline(), remoteLines), keys, { hold: 0.12, stagger: 0.07, out: 0.5 }),
  };

  const dotLayer = panelDot.parentNode!.parentNode!;
  let playing: gsap.core.Timeline | undefined;
  const send = (to: Device[]) => {
    if (playing?.isActive()) return;
    const t = (playing = gsap.timeline({ onComplete: () => settle(late ? art.dots : [...art.dots, minute, hour]) }));
    light(t, [key], { hold: 0.35 }).add(beat(panelDot), 0.15);
    for (const d of to) {
      // 1.5px on every screen, although the drawing itself is scaled.
      const pulse = add(d.route, { stroke: RED, 'stroke-width': String(Math.min(7, (1.5 * 1017) / (svg.clientWidth || 1017))) }, dotLayer, dotLayer.parentNode!);
      const length = pulse.getTotalLength();
      const tail = 46;
      pulse.setAttribute('stroke-dasharray', `${tail} ${length + tail}`);
      pulse.setAttribute('stroke-dashoffset', String(tail));
      const there = 0.3 + length / SPEED;
      t.to(pulse, { attr: { 'stroke-dashoffset': -length }, duration: (length + tail) / SPEED, ease: 'none', onComplete: () => pulse.remove() }, 0.3)
        .add(beat(d.dot), there)
        .add(d.answer(), there);
    }
  };

  const everyone = [clock, screen, remote];
  art.onClick([286, 15, 237, 410], () => send(everyone));
  everyone.forEach((d) => art.onClick(d.area, () => send([d])));
  return () => art.whenReached(() => send(everyone));
}
