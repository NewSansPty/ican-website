import { queries } from '../styles/breakpoints.mjs';
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** The desktop layout, as in the styles. */
export const wide = matchMedia(queries['--wide'].join(', '));
export const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
export const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
