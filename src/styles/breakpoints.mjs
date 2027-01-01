/**
 * Named media queries, for use in any stylesheet: @media (--stacked) { ... }
 *
 * --stacked  the mobile menu and stacked order: phones, and every tablet held upright
 * --wide     the desktop layout: everything else, including every tablet held sideways
 * --tablet   extra adjustments to the desktop layout for a tablet held sideways
 * --portrait extra adjustments to the stacked layout for a tablet held upright
 *
 * The largest iPad is as wide upright as a small one is sideways, so width alone cannot tell them apart.
 * Touch is part of the test so that resized windows on a computer keep their layout.
 */
export const queries = {
  '--stacked': ['(max-width: 899px)', '(max-width: 1099px) and (orientation: portrait) and (pointer: coarse)'],
  '--wide': ['(min-width: 1100px)', '(min-width: 900px) and (orientation: landscape)', '(min-width: 900px) and (pointer: fine)', '(min-width: 900px) and (pointer: none)'],
  '--portrait': ['(min-width: 700px) and (max-width: 1099px) and (orientation: portrait) and (pointer: coarse)'],
  '--tablet': ['(min-width: 960px) and (max-width: 1359px) and (orientation: landscape) and (pointer: coarse)'],
};

/** Writes the named queries out in full. */
export const namedQueries = {
  postcssPlugin: 'named-queries',
  AtRule: {
    media(rule) {
      if (!rule.params.includes('(--')) return;
      let parts = rule.params.split(',').map((p) => p.trim());
      for (const [name, options] of Object.entries(queries)) parts = parts.flatMap((p) => (p.includes(`(${name})`) ? options.map((o) => p.replace(`(${name})`, o)) : [p]));
      rule.params = parts.join(', ');
    },
  },
};
