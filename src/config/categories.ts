import type { PhotoName } from './photos'

export type CategorySlug =
  'essential-oils' | 'oleoresins' | 'flavours' | 'fragrances' | 'carrier-oils' | 'natural-powders'

export interface CategoryInfo {
  slug: CategorySlug
  title: string
  /** Tab name in the Google Sheet that holds this category's products */
  sheet: string
  summary: string
  description: string
  applications: string[]
  /** Photograph from src/config/photos.ts. A designed tile is shown when empty. */
  photo?: PhotoName
}

export const CATEGORIES: CategoryInfo[] = [
  {
    slug: 'essential-oils',
    photo: 'dropper-eucalyptus',
    title: 'Essential Oils',
    sheet: 'Essential_Oils',
    summary: 'Natural aromatic oils for fragrance, flavour, cosmetic and aromatherapy use.',
    description:
      'Essential oils are the volatile aromatic fractions of leaves, seeds, bark, flowers and roots. We supply single oils for perfumery, flavouring, personal-care and aromatherapy formulations, with grades and specifications matched to the intended application.',
    applications: [
      'Perfumery and fragrance compounding',
      'Food and beverage flavouring',
      'Cosmetics and personal care',
      'Aromatherapy and wellness',
    ],
  },
  {
    slug: 'oleoresins',
    photo: 'spice-spoons',
    title: 'Oleoresins',
    sheet: 'Oleoresins',
    summary: 'Concentrated spice extracts delivering consistent aroma, pungency and colour.',
    description:
      'Spice oleoresins retain both the volatile aroma and the non-volatile taste and colour components of the source spice. They give food processors uniform strength, easier dosing and a lower microbial load than ground spices.',
    applications: [
      'Seasonings and snack foods',
      'Meat and savoury processing',
      'Sauces, soups and ready meals',
      'Natural colouring',
    ],
  },
  {
    slug: 'flavours',
    photo: 'citrus',
    title: 'Flavours',
    sheet: 'Flavours',
    summary: 'Flavour preparations for food, beverage, bakery and confectionery manufacturers.',
    description:
      'Flavour preparations for food, beverage, bakery, dairy and confectionery applications. Profiles can be developed or adjusted to customer requirements and processing conditions.',
    applications: ['Beverages', 'Bakery and confectionery', 'Dairy and frozen desserts', 'Savoury and snack products'],
  },
  {
    slug: 'fragrances',
    photo: 'lavender-field',
    title: 'Fragrances',
    sheet: 'Fragrances',
    summary: 'Fragrance compounds for personal care, household, air care and incense products.',
    description:
      'Fragrance compounds for soaps, toiletries, detergents, air fresheners, incense and fine fragrance. Bespoke compositions can be developed to a brief or matched to a reference sample.',
    applications: [
      'Soaps and toiletries',
      'Household and fabric care',
      'Air fresheners and gels',
      'Incense and agarbatti',
    ],
  },
  {
    slug: 'carrier-oils',
    photo: 'olive-oil',
    title: 'Carrier Oils',
    sheet: 'Carrier_Oils',
    summary: 'Base oils for dilution of essential oils and personal-care formulations.',
    description:
      'Carrier oils are fixed vegetable oils used to dilute essential oils and as functional ingredients in massage oils, hair oils, creams and other personal-care formulations.',
    applications: ['Massage and body oils', 'Hair care', 'Creams and lotions', 'Aromatherapy blends'],
  },
  {
    slug: 'natural-powders',
    photo: 'spice-powders',
    title: 'Natural Powders',
    sheet: 'Natural_Powders',
    summary: 'Hygienically processed botanical and spice powders.',
    description:
      'Botanical, herbal and spice powders processed under hygienic conditions for food, cosmetic and herbal formulations, supplied in mesh sizes to buyer specification.',
    applications: ['Food and seasoning', 'Herbal and Ayurvedic products', 'Cosmetic formulations', 'Nutraceuticals'],
  },
]

export const getCategory = (slug: string) => CATEGORIES.find((c) => c.slug === slug)
