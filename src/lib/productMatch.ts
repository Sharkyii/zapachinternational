/**
 * Finds catalogue products mentioned in a chat message, so the enquiry assistant
 * can confirm "do you have X?" without sending the whole catalogue to the model.
 * Handles plurals, small spelling mistakes, US spellings and common Hindi /
 * Gujarati spice names.
 */
import { CATEGORIES } from '@/config/categories'
import { catalogueIndex, type ProductIndexEntry } from './catalogue'

/** Words that do not identify a product on their own. */
const GENERIC = new Set(
  (
    'oil oils essential oleoresin oleoresins extract extracts powder powders flavour flavours flavor flavors ' +
    'fragrance fragrances perfume natural pure organic carrier compound compounds grade type the and for with ' +
    'from of de leaf leaves seed seeds root roots bark flower flowers herb herbal herbs spice spices water ' +
    'soluble liquid dry dried cold pressed refined steam distilled absolute concentrate emulsion premium ' +
    'indian india tel'
  ).split(' '),
)

/** Local names (Hindi / Gujarati, transliterated or in script) mapped to English catalogue words. */
const SYNONYMS: [string[], string][] = [
  [['haldi', 'हल्दी', 'હળદર'], 'turmeric curcumin'],
  [['jeera', 'jira', 'जीरा', 'જીરું', 'જીરુ'], 'cumin'],
  [['pudina', 'पुदीना', 'ફુદીનો', 'ફુદીના'], 'mint peppermint spearmint'],
  [['elaichi', 'ilaichi', 'इलायची', 'એલચી'], 'cardamom'],
  [['laung', 'lavang', 'लौंग', 'લવિંગ'], 'clove'],
  [['kali mirch', 'काली मिर्च', 'મરી'], 'black pepper'],
  [['lal mirch', 'लाल मिर्च', 'મરચું', 'મરચા'], 'chilli paprika capsicum'],
  [['adrak', 'sonth', 'अदरक', 'सोंठ', 'આદુ', 'સૂંઠ'], 'ginger'],
  [['saunf', 'variyali', 'सौंफ', 'વરિયાળી'], 'fennel'],
  [['ajwain', 'ajmo', 'अजवाइन', 'અજમો', 'carom'], 'ajwain ajowan'],
  [['dalchini', 'दालचीनी', 'તજ'], 'cinnamon cassia'],
  [['tulsi', 'तुलसी', 'તુલસી'], 'basil tulsi'],
  [['nimbu', 'नींबू', 'લીંબુ'], 'lemon'],
  [['methi', 'मेथी', 'મેથી'], 'fenugreek'],
  [['dhaniya', 'dhania', 'धनिया', 'ધાણા'], 'coriander'],
  [['kesar', 'केसर', 'કેસર'], 'saffron'],
  [['chandan', 'चंदन', 'ચંદન'], 'sandalwood'],
  [['gulab', 'गुलाब', 'ગુલાબ'], 'rose'],
  [['nilgiri', 'नीलगिरी', 'નીલગિરી'], 'eucalyptus'],
  [['hing', 'हींग', 'હિંગ'], 'asafoetida'],
  [['jaiphal', 'जायफल', 'જાયફળ'], 'nutmeg'],
  [['javitri', 'जावित्री', 'જાવંત્રી'], 'mace'],
  [['til', 'तिल', 'તલ'], 'sesame'],
  [['nariyal', 'नारियल', 'નાળિયેર'], 'coconut'],
  [['sarson', 'सरसों', 'રાઈ'], 'mustard'],
  [['arandi', 'अरंडी', 'એરંડા', 'દિવેલ'], 'castor'],
  [['badam', 'बादाम', 'બદામ'], 'almond'],
  [['neem', 'नीम', 'લીમડો'], 'neem'],
  [['kapur', 'kapoor', 'कपूर', 'કપૂર'], 'camphor'],
  [['khus', 'खस', 'ખસ'], 'vetiver khus'],
  [['amla', 'आंवला', 'આમળા'], 'amla'],
  [['tejpatta', 'तेजपत्ता', 'તમાલપત્ર'], 'bay laurel'],
  [['mogra', 'मोगरा', 'મોગરો'], 'jasmine mogra'],
  [['kewra', 'kewda', 'केवड़ा', 'કેવડા'], 'kewda kewra'],
]

const tokens = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFKC')
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .filter(Boolean)
    .map((t) => (t.length > 4 && t.endsWith('s') && !t.endsWith('ss') ? t.slice(0, -1) : t))
    .map((t) => (t === 'flavor' ? 'flavour' : t === 'chili' ? 'chilli' : t))

/** Edit distance, stopping early once it exceeds `max`. */
function within(a: string, b: string, max: number): boolean {
  if (Math.abs(a.length - b.length) > max) return false
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    let best = i
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      best = Math.min(best, cur[j])
    }
    if (best > max) return false
    prev = cur
  }
  return prev[b.length] <= max
}

const wordMatches = (word: string, query: Set<string>) => {
  if (query.has(word)) return true
  // Allow small spelling mistakes in longer words only ("pepermint", "vanila")
  if (word.length < 6) return false
  const max = word.length >= 9 ? 2 : 1
  return Array.from(query).some((q) => q.length >= 5 && within(q, word, max))
}

interface Indexed extends ProductIndexEntry {
  words: string[]
}

let INDEX: Indexed[] | null = null
const index = () =>
  (INDEX ??= catalogueIndex().map((p) => {
    const words = tokens(p.name).filter((w) => !GENERIC.has(w) && w.length >= 3)
    const genus = tokens(p.botanicalName || '')[0]
    if (genus && genus.length >= 4 && !words.includes(genus)) words.push(genus)
    return { ...p, words }
  }))

export interface ProductMatch {
  name: string
  category: string
  group: string
  botanicalName: string
  url: string
}

/** Products whose distinctive words appear in the text, best matches first. */
export function matchProducts(text: string, limit = 8): ProductMatch[] {
  const words = tokens(text)
  const wordSet = new Set(words)
  const joined = ` ${words.join(' ')} `
  for (const [names, english] of SYNONYMS) {
    if (names.some((n) => (n.includes(' ') ? joined.includes(` ${n} `) : wordSet.has(n))))
      words.push(...tokens(english))
  }
  const query = new Set(words.filter((t) => !GENERIC.has(t)))
  if (!query.size) return []

  const scored = index()
    .map((p) => {
      const hits = p.words.filter((w) => wordMatches(w, query)).length
      // A product whose distinctive words all match scores higher than a partial match
      return { p, score: hits === 0 ? 0 : hits * 2 + (hits === p.words.length ? 1 : 0) }
    })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)

  // Drop weak partial matches when strong ones exist ("black pepper" should not list every "black ..." product)
  const top = scored[0]?.score ?? 0
  return scored
    .filter((s) => s.score * 2 >= top)
    .slice(0, limit)
    .map(({ p }) => ({
      name: p.name,
      category: CATEGORIES.find((c) => c.slug === p.category)?.title || p.category,
      group: p.group,
      botanicalName: p.botanicalName,
      url: `/categories/${p.category}/${p.slug}`,
    }))
}
