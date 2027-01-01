/**
 * Everything Ican sells. The contact form's product list, the Theatre systems
 * page and the Displays page all read from here.
 *
 * specSheet: put the PDF in /public/documents and set the path, for example
 * '/documents/alex-dcp.pdf'. Until then the "Spec sheet" link opens the contact
 * form with the product and a spec sheet request already filled in.
 */
export interface Product {
  id: string;
  name: string;
  image: string;
  specSheet?: string;
}
export interface TheatreProduct extends Product {
  description: string;
  /** Page with more detail, if there is one. */
  href?: string;
  /** Names used in the contact form when one entry covers two products. */
  options?: { id: string; name: string }[];
}
export interface Display extends Product {
  detail: string;
}
export interface DisplayGroup {
  id: string;
  name: string;
  formLabel: string;
  audience: string;
  note?: string;
  items: Display[];
}

export const theatreProducts: TheatreProduct[] = [
  { id: 'alex-dcp', name: 'Alex DCP', image: 'alex-surface', href: '/theatre-systems/alex-dcp', description: 'A 32 inch touch control panel with a built-in clock.',
    options: [{ id: 'alex-dcp-recessed', name: 'Alex DCP, recessed' }, { id: 'alex-dcp-surface', name: 'Alex DCP, surface mount' }],
  },
  { id: 'ally', name: 'Ally', image: 'ally', href: '/theatre-systems/ally', description: 'A 49.5 inch touch panel for the controls, video and calls of a theatre.' },
  { id: 'vip-nexxis', name: 'ViP Nexxis', image: 'life-fourways', description: 'Routes video in one theatre or many, with conferencing.' },
  {
    id: 'slim', name: 'SLiM AV and SLiM iP', image: 'life-kingsbury',
    description: 'Both route video in the theatre. We have installed SLiM AV for general, gynae and cardiac surgery. SLiM iP works with Barco Nexxis, which carries the video over an IP network.',
    options: [{ id: 'slim-av', name: 'SLiM AV' }, { id: 'slim-ip', name: 'SLiM iP' }],
  },
  { id: 'connectanywhere', name: 'ConnectAnywhere', image: 'christiaan-barnard', description: 'Specialized cabling and medical network infrastructure for theatres.' },
  { id: 'synclock', name: 'SynClock', image: 'synclock', href: '/theatre-systems/synclock', description: 'Synchronised clocks: large format from 24 to 75 inch, 7 inch for wards, and 7 inch with theatre calls.' },
];

export const displayGroups: DisplayGroup[] = [
  {
    id: 'diagnostic', name: 'Diagnostic', formLabel: 'Diagnostic displays',
    audience: 'For radiologists reading images to make a diagnosis.', note: 'High resolution, DICOM.',
    items: [
      { id: 'mdnc-2221', name: 'Nio Color 2MP LED', detail: 'MDNC-2221, 2MP colour', image: 'mdnc-2221' },
      { id: 'mdcg-3221', name: 'Coronis 3MP LED', detail: 'MDCG-3221, 3MP greyscale', image: 'mdcg-3221' },
      { id: 'mdnc-3421', name: 'Nio Color 3MP', detail: 'MDNC-3421, 3MP colour', image: 'mdnc-3421' },
      { id: 'mdng-3220', name: 'Nio 3MP LED', detail: 'MDNG-3220, 3MP greyscale', image: 'mdng-3220' },
      { id: 'mdnc-6121', name: 'Nio Color 5MP', detail: 'MDNC-6121, 5.8MP colour', image: 'mdnc-6121' },
      { id: 'mdng-5221', name: 'Nio 5MP LED', detail: 'MDNG-5221, 5MP greyscale', image: 'mdng-5221' },
      { id: 'mdcc-4330', name: 'Coronis Fusion 4MP', detail: 'MDCC-4330, 4MP multimodality', image: 'mdcc-4330' },
      { id: 'mdcg-5221', name: 'Coronis 5MP LED', detail: 'MDCG-5221, 5MP greyscale', image: 'mdcg-5221' },
      { id: 'mdcc-6430', name: 'Coronis Fusion 6MP LED', detail: 'MDCC-6430, 6MP colour', image: 'mdcc-6430' },
      { id: 'mdmc-12133', name: 'Coronis Uniti', detail: 'MDMC-12133, 12MP PACS and breast imaging', image: 'mdmc-12133' },
    ],
  },
  {
    id: 'surgical', name: 'Surgical', formLabel: 'Surgical displays',
    audience: 'For surgical teams watching live video in theatre.', note: 'Calibrated for surgery.',
    items: [
      { id: 'amm-215wttp', name: 'AMM 215WTTP', detail: '21.5 inch Full HD touch', image: 'amm-215wttp' },
      { id: 'mdsc-8427', name: '27 inch surgical display', detail: 'MDSC-8427, 27 inch UHD', image: 'mdsc-8427' },
      { id: 'mdsc-2232', name: '32 inch surgical display', detail: 'MDSC-2232, 32 inch Full HD', image: 'mdsc-2232' },
      { id: 'mdsc-2242', name: '42 inch surgical display', detail: 'MDSC-2242, 42 inch Full HD, high-bright', image: 'mdsc-2242' },
      { id: 'mdsc-8255', name: '55 inch surgical display', detail: 'MDSC-8255, 55 inch 4K UHD', image: 'mdsc-8255' },
      { id: 'mdsc-8358', name: '58 inch surgical display', detail: 'MDSC-8358, 58 inch 4K UHD, slimline', image: 'mdsc-8358' },
    ],
  },
  {
    id: 'clinical-review', name: 'Clinical review', formLabel: 'Clinical review displays',
    audience: 'For staff who look at images outside the reading room.',
    items: [
      { id: 'mdrc-1219', name: '19 inch clinical display', detail: 'MDRC-1219, 19 inch', image: 'mdrc-1219' },
      { id: 'mdrc-1219-ts', name: '19 inch clinical display, touch', detail: 'MDRC-1219 TS, 19 inch touch', image: 'mdrc-1219' },
      { id: 'mdrc-2221', name: 'Eonis 21 inch', detail: 'MDRC-2221, 21 inch', image: 'mdrc-2221' },
      { id: 'mdrc-2222-bl', name: 'Eonis 22 inch', detail: 'MDRC-2222 BL, 22 inch', image: 'mdrc-2222-bl' },
      { id: 'mdrc-2222-ts', name: 'Eonis 22 inch, touch', detail: 'MDRC-2222 TS, 22 inch touch', image: 'mdrc-2222-bl' },
      { id: 'mdrc-2222-wp', name: 'Eonis 22 inch, white', detail: 'MDRC-2222 WP, 22 inch', image: 'mdrc-2222-wp' },
      { id: 'mdrc-2224-bl', name: 'Eonis 24 inch', detail: 'MDRC-2224 BL, 24 inch', image: 'mdrc-2224-bl' },
      { id: 'mdrc-2224-wp', name: 'Eonis 24 inch, white', detail: 'MDRC-2224 WP, 24 inch', image: 'mdrc-2224-wp' },
    ],
  },
];

/** Grouped list for the product dropdown on the contact form. */
export const productOptions = [
  {
    label: 'Theatre systems',
    options: theatreProducts.flatMap((p) => p.options ?? [{ id: p.id, name: p.name }]),
  },
  ...displayGroups.map((g) => ({
    label: g.formLabel,
    options: g.items.map(({ id, name, detail }) => ({ id, name, detail })),
  })),
];

export const enquireHref = (id: string) => `/contact?product=${id}`;
export const specSheetHref = (p: Product) => p.specSheet ?? `/contact?product=${p.id}&ask=spec-sheet`;

/** The one product shown with a photo in each submenu. Change the id to feature another. */
const FEATURED_SYSTEM = 'ally';
const FEATURED_DISPLAY = 'mdnc-6121';
const system = theatreProducts.find((p) => p.id === FEATURED_SYSTEM)!;
const display = displayGroups.flatMap((g) => g.items).find((d) => d.id === FEATURED_DISPLAY)!;
const systemHref = (p: TheatreProduct) => p.href ?? `/theatre-systems#${p.id}`;

/** Panels under the main menu, by the address of their menu item. */
export const submenus: Record<string, { links: { name: string; href: string; text?: string }[]; featured: { name: string; text: string; href: string; image: string; alt: string; cutout?: boolean } }> = {
  '/theatre-systems': {
    links: theatreProducts.map((p) => ({ name: p.name, href: systemHref(p) })),
    featured: { name: system.name, text: system.description, href: systemHref(system), image: system.image, alt: '' },
  },
  '/displays': {
    links: displayGroups.map((g) => ({ name: g.name, href: `/displays#${g.id}`, text: g.audience })),
    featured: { name: display.name, text: display.detail, href: `/displays#${display.id}`, image: display.image, alt: '', cutout: true },
  },
};
