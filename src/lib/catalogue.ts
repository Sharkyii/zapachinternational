/**
 * Built-in product catalogue, used until the Google Sheet is connected.
 * Edit the JSON files in src/data/catalogue to add, rename or remove products.
 * Prices are never shown; buyers request a quotation.
 */
import type { CategorySlug } from '@/config/categories'
import type { Product } from '@/types'
import essentialOils from '@/data/catalogue/essential-oils.json'
import oleoresins from '@/data/catalogue/oleoresins.json'
import flavours from '@/data/catalogue/flavours.json'
import fragrances from '@/data/catalogue/fragrances.json'
import carrierOils from '@/data/catalogue/carrier-oils.json'
import naturalPowders from '@/data/catalogue/natural-powders.json'

export interface CatalogueEntry {
  name: string
  group: string
  popular?: boolean
  botanicalName?: string
  plantPart?: string
  extractionMethod?: string
  origin?: string
  casNo?: string
  appearance?: string
  standardisation?: string
  solubility?: string
  mesh?: string
  type?: string
  forms?: string
  olfactiveFamily?: string
  applications?: string[]
}

const DATA: Record<CategorySlug, { products: CatalogueEntry[] }> = {
  'essential-oils': essentialOils,
  oleoresins,
  flavours,
  fragrances,
  'carrier-oils': carrierOils,
  'natural-powders': naturalPowders,
}

const slugify = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

const cache = new Map<CategorySlug, Product[]>()

export function catalogueProducts(slug: CategorySlug): Product[] {
  const cached = cache.get(slug)
  if (cached) return cached

  const seen = new Map<string, number>()
  const products = (DATA[slug]?.products ?? []).map((e): Product => {
    let productSlug = slugify(e.name) || 'product'
    const count = seen.get(productSlug) || 0
    seen.set(productSlug, count + 1)
    if (count) productSlug = `${productSlug}-${count + 1}`

    const specs = (
      [
        ['Standardisation', e.standardisation],
        ['Solubility', e.solubility],
        ['Particle size', e.mesh],
        ['Flavour type', e.type],
        ['Available forms', e.forms],
        ['Olfactive family', e.olfactiveFamily],
      ] as [string, string | undefined][]
    ).filter((row): row is [string, string] => Boolean(row[1]))

    return {
      slug: productSlug,
      name: e.name,
      price: 0,
      currency: 'INR',
      unit: 'kg',
      casNo: e.casNo || '',
      features: [],
      productType: e.group,
      purity: '',
      shelfLife: '',
      deliveryTime: '',
      imageUrl: '',
      safeToUse: false,
      available: true,
      botanicalName: e.botanicalName || '',
      plantPart: e.plantPart || '',
      extractionMethod: e.extractionMethod || '',
      origin: e.origin || '',
      appearance: e.appearance || '',
      packaging: '',
      moq: '',
      applications: e.applications || [],
      description: '',
      group: e.group,
      popular: Boolean(e.popular),
      specs,
    }
  })
  cache.set(slug, products)
  return products
}

/** Compact index of every catalogue product, for search across categories. */
export interface ProductIndexEntry {
  name: string
  botanicalName: string
  group: string
  category: CategorySlug
  slug: string
}

export function catalogueIndex(): ProductIndexEntry[] {
  return (Object.keys(DATA) as CategorySlug[]).flatMap((category) =>
    catalogueProducts(category).map((p) => ({
      name: p.name,
      botanicalName: p.botanicalName,
      group: p.group,
      category,
      slug: p.slug,
    })),
  )
}
