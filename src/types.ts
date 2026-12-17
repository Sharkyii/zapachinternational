// Product data: from the built-in catalogue (src/data/catalogue), or from the Google Sheet once connected.

export interface Product {
  slug: string
  name: string
  price: number
  currency: string
  unit: string
  casNo: string
  features: string[]
  productType: string
  purity: string
  shelfLife: string
  deliveryTime: string
  imageUrl: string
  safeToUse: boolean
  available: boolean
  // Optional columns: add any of these headers to a sheet tab to show them on the site
  botanicalName: string
  plantPart: string
  extractionMethod: string
  origin: string
  appearance: string
  packaging: string
  moq: string
  applications: string[]
  description: string
  /** Sub-group within the category, e.g. "Mint oils" */
  group: string
  /** Highlighted as a most-requested product */
  popular: boolean
  /** Category-specific specification rows, e.g. ["Standardisation", "40% piperine"] */
  specs: [string, string][]
}

export type { CategorySlug } from './config/categories'
