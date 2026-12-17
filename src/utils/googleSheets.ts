// Reads product lists from the company's Google Sheet (one tab per category).
// The sheet must be shared as "Anyone with the link can view".
import { Product } from '../types'
import { CATEGORIES, CategoryInfo } from '../config/categories'
import { catalogueProducts } from '@/lib/catalogue'

// Read at call time: on Cloudflare Workers env vars are only available per request
const getSheetId = () => process.env.GOOGLE_SHEET_ID || process.env.NEXT_PUBLIC_GOOGLE_SHEET_ID || ''

export const isCatalogueConfigured = () => Boolean(getSheetId())

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/** Fetches all products in one sheet tab. Returns [] when not configured or on error. */
export async function fetchProductsFromSheet(sheetName: string): Promise<Product[]> {
  const sheetId = getSheetId()
  if (!sheetId) return []

  try {
    const url = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(sheetId)}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(sheetName)}`
    const response = await fetch(url)
    if (!response.ok) throw new Error(`Failed to fetch sheet: ${response.status} ${response.statusText}`)
    return parseProducts(await response.text())
  } catch (error) {
    console.error(`Error fetching products from sheet ${sheetName}:`, error)
    return []
  }
}

/**
 * Products for one category: from the Google Sheet when it is connected and has rows,
 * otherwise from the built-in catalogue in src/data/catalogue.
 */
export async function fetchCategoryProducts(category: CategoryInfo) {
  const fromSheet = getSheetId() ? await fetchProductsFromSheet(category.sheet) : []
  return fromSheet.length ? fromSheet : catalogueProducts(category.slug)
}

export async function fetchAllProducts() {
  const lists = await Promise.all(
    CATEGORIES.map(async (category) => ({ category, products: await fetchCategoryProducts(category) })),
  )
  return lists
}

// ---------------------------------------------------------------------------
// CSV parsing

type Field = keyof Omit<Product, 'slug'>

/** Accepted column headers (case, spaces and punctuation are ignored). */
const HEADER_ALIASES: Record<string, Field> = {
  productname: 'name',
  name: 'name',
  product: 'name',
  price: 'price',
  currency: 'currency',
  unit: 'unit',
  casno: 'casNo',
  cas: 'casNo',
  casnumber: 'casNo',
  features: 'features',
  producttype: 'productType',
  type: 'productType',
  grade: 'productType',
  purity: 'purity',
  shelflife: 'shelfLife',
  deliverytime: 'deliveryTime',
  leadtime: 'deliveryTime',
  delivery: 'deliveryTime',
  imageurl: 'imageUrl',
  image: 'imageUrl',
  photo: 'imageUrl',
  safetouse: 'safeToUse',
  available: 'available',
  availability: 'available',
  instock: 'available',
  botanicalname: 'botanicalName',
  botanical: 'botanicalName',
  latinname: 'botanicalName',
  plantpart: 'plantPart',
  partused: 'plantPart',
  extractionmethod: 'extractionMethod',
  extraction: 'extractionMethod',
  method: 'extractionMethod',
  origin: 'origin',
  countryoforigin: 'origin',
  source: 'origin',
  appearance: 'appearance',
  colour: 'appearance',
  color: 'appearance',
  packaging: 'packaging',
  packing: 'packaging',
  packsizes: 'packaging',
  packsize: 'packaging',
  moq: 'moq',
  minimumorder: 'moq',
  minimumorderquantity: 'moq',
  applications: 'applications',
  uses: 'applications',
  application: 'applications',
  description: 'description',
  group: 'group',
  productgroup: 'group',
  popular: 'popular',
}

/** Original 13-column layout, used when the header row is not recognised. */
const POSITIONAL: Field[] = [
  'name',
  'price',
  'currency',
  'unit',
  'casNo',
  'features',
  'productType',
  'purity',
  'shelfLife',
  'deliveryTime',
  'imageUrl',
  'safeToUse',
  'available',
]

const normaliseHeader = (h: string) => h.toLowerCase().replace(/[^a-z]/g, '')

function parseProducts(csvText: string): Product[] {
  const rows = parseCSV(csvText).filter((r) => r.some((c) => c.trim()))
  if (rows.length <= 1) return []

  const header = rows[0].map(normaliseHeader)
  const mapped = header.map((h) => HEADER_ALIASES[h])
  const columns: (Field | undefined)[] = mapped.includes('name') ? mapped : POSITIONAL

  const products: Product[] = []
  const seen = new Map<string, number>()

  for (const row of rows.slice(1)) {
    const get = (field: Field) => {
      const idx = columns.indexOf(field)
      return idx >= 0 && idx < row.length ? row[idx].trim() : ''
    }
    const name = get('name')
    if (!name) continue

    const list = (v: string) =>
      v
        .split(/[;\n]/)
        .map((s) => s.trim())
        .filter(Boolean)
    const yes = (v: string, fallback: boolean) => (v ? /^(yes|y|true|1|in stock|available)$/i.test(v) : fallback)

    let slug = slugify(name) || 'product'
    const count = seen.get(slug) || 0
    seen.set(slug, count + 1)
    if (count) slug = `${slug}-${count + 1}`

    products.push({
      slug,
      name,
      price: parseFloat(get('price').replace(/[^0-9.]/g, '')) || 0,
      currency: get('currency') || 'INR',
      unit: get('unit') || 'kg',
      casNo: get('casNo'),
      features: list(get('features')),
      productType: get('productType'),
      purity: get('purity'),
      shelfLife: get('shelfLife'),
      deliveryTime: get('deliveryTime'),
      imageUrl: formatImageUrl(get('imageUrl')),
      safeToUse: yes(get('safeToUse'), false),
      available: yes(get('available'), true),
      botanicalName: get('botanicalName'),
      plantPart: get('plantPart'),
      extractionMethod: get('extractionMethod'),
      origin: get('origin'),
      appearance: get('appearance'),
      packaging: get('packaging'),
      moq: get('moq'),
      applications: list(get('applications')),
      description: get('description'),
      group: get('group'),
      popular: yes(get('popular'), false),
      specs: [],
    })
  }
  return products
}

/** Converts Google Drive sharing links into direct image links. */
function formatImageUrl(url: string): string {
  if (!url) return ''
  const driveMatch = url.match(/(?:\/d\/|[?&]id=)([a-zA-Z0-9_-]{10,})/)
  if (url.includes('drive.google.com') && driveMatch) {
    return `https://lh3.googleusercontent.com/d/${driveMatch[1]}`
  }
  return /^https?:\/\//i.test(url) ? url : ''
}

/** RFC 4180 CSV parser: handles quoted fields, escaped quotes and line breaks inside quotes. */
function parseCSV(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let inQuotes = false

  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"'
          i++
        } else inQuotes = false
      } else field += ch
    } else if (ch === '"') inQuotes = true
    else if (ch === ',') {
      row.push(field)
      field = ''
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++
      row.push(field)
      rows.push(row)
      row = []
      field = ''
    } else field += ch
  }
  if (field || row.length) {
    row.push(field)
    rows.push(row)
  }
  return rows
}
