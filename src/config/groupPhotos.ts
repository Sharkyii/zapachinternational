import type { PhotoName } from './photos'

/**
 * Photograph for each product group (the `group` field of a product), shown on category and product pages.
 *
 * Group names are matched case-insensitively by keyword, so a renamed group such as "Mint & cooling"
 * or "Mint oils" still finds its photograph. The first rule whose keywords appear in the group name wins.
 * A group that matches no rule falls back to the category photograph.
 */
const RULES: [keywords: string[], photo: PhotoName][] = [
  [['mint', 'cooling', 'menthol'], 'mint'],
  [['capsicum', 'paprika', 'chilli', 'chili'], 'paprika'],
  [['turmeric', 'curcumin'], 'spice-texture'],
  [['pepper'], 'spice-spoons'],
  [['natural colour', 'natural color', 'colours', 'colors'], 'spices-dark'],
  [['water-soluble', 'water soluble', 'encapsulated', 'spray'], 'spice-powders'],
  [['seed spice', 'seed & berry', 'seed and berry'], 'spice-market'],
  [['grass', 'lemongrass', 'vetiver', 'citronella', 'palmarosa'], 'herb-spoons'],
  [['fresh & citrus', 'fresh and citrus'], 'oranges'],
  [['citrus', 'lemon', 'orange'], 'citrus'],
  [['floral', 'flower', 'absolute', 'rose'], 'roses'],
  [['wood', 'root', 'oriental', 'resin', 'balsam'], 'herbal-tea'],
  [['herb & leaf', 'herb and leaf', 'leaf', 'leaves'], 'dropper-eucalyptus'],
  [['aroma chemical', 'isolate', 'chemical'], 'lab-glassware'],
  [['incense', 'agarbatti', 'air care', 'candle'], 'candles'],
  [['personal care', 'soap', 'toiletr', 'household', 'fabric', 'detergent'], 'soap-bars'],
  [['fine fragrance', 'perfume', 'perfumery'], 'aromatherapy'],
  [['nut', 'kernel', 'almond'], 'almonds'],
  [['coconut'], 'coconut'],
  [['specialty', 'speciality', 'massage', 'ayurvedic oil'], 'massage-oil'],
  [['ayurved', 'herbal'], 'herb-spoons'],
  [['cosmetic', 'hair', 'henna'], 'green-powder'],
  [['dehydrated', 'vegetable powder', 'garlic', 'onion'], 'garlic'],
  [['spice powder', 'powder'], 'spice-powders'],
  [['spice', 'aromatic'], 'spice-flatlay'],
  [['fruit flavour', 'fruit flavor'], 'fruit-flatlay'],
  [['fruit oil', 'olive', 'castor', 'vegetable oil', 'cold-pressed', 'cold pressed'], 'olive-oil'],
  [['seed'], 'spice-market'],
  [['fruit'], 'fruit-flatlay'],
  [['dairy', 'sweet', 'bakery', 'confection', 'chocolate', 'vanilla'], 'chocolate'],
  [['beverage', 'drink', 'tea', 'soft drink'], 'iced-tea'],
  [['indian', 'traditional'], 'indian-cuisine'],
  [['savoury', 'savory', 'seasoning', 'snack'], 'spice-flatlay'],
]

/** Photograph for a product group, or undefined when no rule matches */
export function groupPhoto(group: string | undefined): PhotoName | undefined {
  const name = (group || '').toLowerCase()
  if (!name) return undefined
  return RULES.find(([keywords]) => keywords.some((k) => name.includes(k)))?.[1]
}
