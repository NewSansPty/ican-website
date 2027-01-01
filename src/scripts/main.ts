import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { reduced } from './env';
import { runPreloader } from './preloader';
import { initHeader } from './header';
import { initSubmenus } from './submenu';
import { initFooter } from './footer';
import { initStack } from './scroll';
import { initSteps, initStepIcons } from './steps';
import { initDiagram } from './diagram';
import { initDevices } from './devices';
import { initFilters } from './filters';
import { initFaq } from './faq';
import { initContact } from './contact';

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | undefined;
if (!reduced && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  lenis = new Lenis({ lerp: 0.12, anchors: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

initHeader(lenis);
initSubmenus();
initFooter();
initStack();
initSteps();
initStepIcons();
const drawings = [initDiagram(), ...initDevices()];
initFilters(lenis);
initFaq();
initContact();
document.documentElement.classList.add('ready');

lenis?.stop();
runPreloader().then(() => {
  lenis?.start();
  drawings.forEach((wait) => wait?.());
});
