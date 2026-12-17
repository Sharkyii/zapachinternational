/**
 * Photographs served from /public/images/photos/<name>-<width>.webp.
 *
 * These are licensed stock photographs (Unsplash licence: free for commercial use;
 * `source` is the Unsplash photo id). They illustrate the product range and are not
 * photographs of the company's own facility. To use your own photograph, save it as
 * /public/images/photos/<name>-<width>.webp in the listed widths, or add a new entry.
 */

export interface PhotoInfo {
  /** Natural size of the largest file */
  w: number
  h: number
  /** Widths available on disk */
  widths: number[]
  alt: string
  source: string
}

export const PHOTOS = {
  'spices-dark': {
    w: 2400,
    h: 1600,
    widths: [640, 1024, 1600, 2400],
    alt: 'Ground spices and seeds in silver spoons on a dark background',
    source: 'photo-1606914501449-5a96b6ce24ca',
  },
  'oil-vials': {
    w: 2400,
    h: 1491,
    widths: [640, 1024, 1600, 2400],
    alt: 'Amber essential oils in glass vials',
    source: 'photo-1602928321679-560bb453f190',
  },
  'field-sunset': {
    w: 2400,
    h: 1350,
    widths: [640, 1024, 1600, 2400],
    alt: 'Agricultural field at sunrise',
    source: 'photo-1500382017468-9049fed747ef',
  },
  'process-plant': {
    w: 2400,
    h: 1600,
    widths: [640, 1024, 1600, 2400],
    alt: 'Stainless-steel process piping in a processing plant',
    source: 'photo-1513828583688-c52646db42da',
  },
  'lavender-field': {
    w: 2400,
    h: 1600,
    widths: [640, 1024, 1600, 2400],
    alt: 'Lavender field at sunset',
    source: 'photo-1499002238440-d264edd596ec',
  },
  'oil-dropper': {
    w: 1600,
    h: 2442,
    widths: [480, 800, 1200, 1600],
    alt: 'Essential oil in an amber glass dropper bottle',
    source: 'photo-1608571423539-e951b9b3871e',
  },
  'dropper-eucalyptus': {
    w: 1600,
    h: 1200,
    widths: [480, 800, 1200, 1600],
    alt: 'Essential oil dropper bottle with eucalyptus leaves',
    source: 'photo-1617897903246-719242758050',
  },
  'spice-spoons': {
    w: 1600,
    h: 1067,
    widths: [480, 800, 1200, 1600],
    alt: 'Spice powders and peppercorns in spoons',
    source: 'photo-1509358271058-acd22cc93898',
  },
  citrus: {
    w: 1600,
    h: 1200,
    widths: [480, 800, 1200, 1600],
    alt: 'Sliced oranges, grapefruit and limes',
    source: 'photo-1546548970-71785318a17b',
  },
  candles: {
    w: 1600,
    h: 1067,
    widths: [480, 800, 1200, 1600],
    alt: 'Lit pillar candles',
    source: 'photo-1602523961358-f9f03dd557db',
  },
  'olive-oil': {
    w: 1600,
    h: 1200,
    widths: [480, 800, 1200, 1600],
    alt: 'Vegetable oil in a glass bottle',
    source: 'photo-1474979266404-7eaacbcd87c5',
  },
  'spice-powders': {
    w: 1600,
    h: 1200,
    widths: [480, 800, 1200, 1600],
    alt: 'Spice powders and seeds in spoons with fresh herbs',
    source: 'photo-1506368249639-73a05d6f6488',
  },
  'indian-cuisine': {
    w: 1600,
    h: 2133,
    widths: [480, 800, 1200, 1600],
    alt: 'Bowls of Indian curry with rice',
    source: 'photo-1585937421612-70a008356fbe',
  },
  tablets: {
    w: 1600,
    h: 1119,
    widths: [480, 800, 1200, 1600],
    alt: 'Tablets in blister packs',
    source: 'photo-1584308666744-24d5c474f2ae',
  },
  'massage-oil': {
    w: 1600,
    h: 1067,
    widths: [480, 800, 1200, 1600],
    alt: 'Massage oil being applied during a spa treatment',
    source: 'photo-1544161515-4ab6ce6db874',
  },
  'soap-bars': {
    w: 1600,
    h: 1067,
    widths: [480, 800, 1200, 1600],
    alt: 'Handmade soap bars with dried lavender',
    source: 'photo-1600857544200-b2f666a9a2ec',
  },
  'lab-flask': {
    w: 1600,
    h: 1067,
    widths: [480, 800, 1200, 1600],
    alt: 'Liquid being poured into a laboratory flask',
    source: 'photo-1532187643603-ba119ca4109e',
  },
  'lab-pipette': {
    w: 1600,
    h: 1004,
    widths: [480, 800, 1200, 1600],
    alt: 'Laboratory analyst using a pipette',
    source: 'photo-1614935151651-0bea6508db6b',
  },
  'lab-team': {
    w: 2400,
    h: 1601,
    widths: [640, 1024, 1600, 2400],
    alt: 'Scientists working in a laboratory',
    source: 'photo-1581093450021-4a7360e9a6b5',
  },
  'sourcing-farm': {
    w: 2400,
    h: 1762,
    widths: [640, 1024, 1600, 2400],
    alt: 'Farmers preparing a paddy field in India',
    source: 'photo-1574943320219-553eb213f72d',
  },
  'spice-market': {
    w: 2400,
    h: 1600,
    widths: [640, 1024, 1600, 2400],
    alt: 'Bowls of whole spices and seeds',
    source: 'photo-1532336414038-cf19250c5757',
  },
  port: {
    w: 2400,
    h: 1600,
    widths: [640, 1024, 1600, 2400],
    alt: 'Container port seen from above',
    source: 'photo-1494412574643-ff11b0a5c1c3',
  },
  ship: {
    w: 2400,
    h: 1600,
    widths: [640, 1024, 1600, 2400],
    alt: 'Container ship at a port',
    source: 'photo-1578575437130-527eed3abbec',
  },
  warehouse: {
    w: 2400,
    h: 1597,
    widths: [640, 1024, 1600, 2400],
    alt: 'Warehouse racks with packed cartons',
    source: 'photo-1587293852726-70cdb56c2866',
  },
} satisfies Record<string, PhotoInfo>

export type PhotoName = keyof typeof PHOTOS

export const photoUrl = (name: PhotoName, width: number) => `/images/photos/${name}-${width}.webp`

/** Largest available width up to `max` */
export const photoSrc = (name: PhotoName, max = 1200) => {
  const widths: readonly number[] = PHOTOS[name].widths
  return photoUrl(name, widths.filter((w) => w <= max).pop() ?? widths[0])
}

export const photoSrcSet = (name: PhotoName) => PHOTOS[name].widths.map((w) => `${photoUrl(name, w)} ${w}w`).join(', ')
