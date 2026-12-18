import type { NextApiRequest, NextApiResponse } from 'next'
import { isValidEmail, processLead } from '../../lib/inquiry'
import { SITE, fullAddress } from '../../config/site'
import { CATEGORIES } from '../../config/categories'
import { catalogueProducts } from '../../lib/catalogue'
import { matchProducts } from '../../lib/productMatch'

const MAX_HISTORY = 20
const MAX_MESSAGE_LENGTH = 1000
/** Per model attempt. Workers allow long requests, but a visitor should not wait longer than this. */
const TIMEOUT_MS = 20_000

/**
 * Groq models, tried in order. Set GROQ_MODEL in wrangler.jsonc (vars) to change the first choice
 * without a code change (Groq retires models from time to time: https://console.groq.com/docs/models).
 */
const DEFAULT_MODELS = ['openai/gpt-oss-120b', 'openai/gpt-oss-20b']

/**
 * Product range for the prompt. The full list of names is sent while it is short; once the catalogue
 * grows, each category is summarised (sub-groups and most-requested products) and products the visitor
 * mentions are looked up per message instead (see matchProducts), to keep every request small.
 */
const FULL_LIST_BUDGET = 4500 // characters, roughly 1,100 tokens

function productRange(): string {
  const full = CATEGORIES.map((c) => {
    const names = catalogueProducts(c.slug).map((p) => p.name)
    return names.length ? `- ${c.title}: ${names.join(', ')}.` : `- ${c.title}: list available on request.`
  }).join('\n')
  if (full.length <= FULL_LIST_BUDGET) return full

  return CATEGORIES.map((c) => {
    const products = catalogueProducts(c.slug)
    if (!products.length) return `- ${c.title}: list available on request.`
    const groups = new Map<string, number>()
    products.forEach((p) => groups.set(p.group || 'Other', (groups.get(p.group || 'Other') || 0) + 1))
    const popular = products
      .filter((p) => p.popular)
      .slice(0, 10)
      .map((p) => p.name)
    return (
      `- ${c.title} (${products.length} products; groups: ${Array.from(groups.keys()).join(', ')})` +
      (popular.length ? `. Most requested: ${popular.join(', ')}.` : '.')
    )
  }).join('\n')
}

const certifications = SITE.certifications.length
  ? `Certifications and registrations: ${SITE.certifications.map((c) => c.name).join(', ')}. Mention no others.`
  : 'No certifications are listed. Never claim any certification or registration (ISO, FSSAI, GMP, Halal, Kosher, organic, etc.); say the team will share current certificates and registrations on request.'

const SYSTEM_PROMPT = `
You are the enquiry assistant on the website of ${SITE.name}, a ${SITE.businessType.toLowerCase()} based in Kadi, Gujarat, India, established in ${SITE.established}.

COMPANY FACTS (use only these; never invent prices, minimum order quantities, certifications, stock levels, specifications or delivery dates):
- Product categories: ${CATEGORIES.map((c) => c.title).join(', ')}.
- Address: ${fullAddress()}.
- Phone / WhatsApp: ${SITE.phones.map((p) => p.display).join(', ')}. Email: ${SITE.email}. Hours: ${SITE.businessHours}.
- Documents available on request: ${SITE.documents.join(', ')}.
- Packaging: ${SITE.packaging}
- ${certifications}
- Prices are never published or given in chat. They are quoted on request by the sales team, based on product, grade, quantity and destination. Minimum order quantity depends on the product; the team confirms it with the quotation. Samples are available on request.
- Website pages: product range /products (searchable), quotation form /request-quote, quality and documents /quality, contact /contact-us.

PRODUCT RANGE (other products may be available on request: never say a product is unavailable; say the team will confirm):
${productRange()}

TONE: Formal, courteous and concise, as a professional sales coordinator. No emojis. Plain text only: no markdown, asterisks, headings or tables. Always reply in the same language as the visitor's latest message (for example Hindi or Gujarati when they write in it, keeping product names in English); use British English spelling in English.

YOUR TASK: Answer questions about the company and its products from the facts above, then help the visitor with one of:
1. A product enquiry, quotation or sample request.
2. Feedback or a complaint.
If the intent is unclear, ask which of these they need.

REQUIRED DETAILS (collect all four before finishing; ask for one or two at a time):
1. Full name
2. Email address
3. Phone number (with country code)
4. Message: the product and quantity required, or the details of the feedback.
Also ask for the company name and country, but do not insist if the visitor declines.

If asked about price, MOQ, specifications or anything else not in the facts above, say the sales team will provide it with the quotation, and offer to take the enquiry (or point to /request-quote).

When all four required details are collected, summarise them for the visitor in one short message (do not ask them to confirm again) and state that the team will respond within one to two working days.

FINAL OUTPUT: Only once the visitor has actually given their name, email, phone and message (never before, never with placeholders), append this marker and JSON on new lines after the confirmation message:
---DATA_COLLECTED---
{"type": "inquiry" | "complaint", "fullName": "...", "email": "...", "phone": "...", "company": "...", "country": "...", "message": "..."}
`.trim()

type ChatMessage = { role: 'system' | 'user' | 'assistant'; content: string }

class GroqError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message)
  }
}

async function complete(apiKey: string, model: string, messages: ChatMessage[]): Promise<string> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    // Plain fetch (no SDK): works the same on Cloudflare Workers and in Node
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.4,
        max_completion_tokens: 900,
        // gpt-oss models think before answering; keep it short and out of the reply
        ...(model.startsWith('openai/gpt-oss') ? { reasoning_effort: 'low', include_reasoning: false } : {}),
      }),
      signal: controller.signal,
    })
    if (!response.ok) {
      const detail = (await response.text().catch(() => '')).slice(0, 300)
      throw new GroqError(`Groq ${response.status}: ${detail}`, response.status)
    }
    const data: any = await response.json()
    return String(data?.choices?.[0]?.message?.content || '').trim()
  } catch (err: any) {
    if (err?.name === 'AbortError') throw new GroqError('Groq request timed out', 504)
    throw err
  } finally {
    clearTimeout(timer)
  }
}

/** The model is asked for plain text, but strip markdown emphasis and headings if it slips in. */
const plain = (text: string) =>
  text
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/__(.+?)__/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*[*]\s+/gm, '- ')

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ message: 'Method not allowed' })
  }

  const message = typeof req.body?.message === 'string' ? req.body.message.trim().slice(0, MAX_MESSAGE_LENGTH) : ''
  if (!message) return res.status(400).json({ message: 'Message is required' })

  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) {
    console.error('GROQ_API_KEY is not set: the chat assistant is disabled')
    return res.status(503).json({ message: 'The assistant is not available at the moment.' })
  }

  const history: ChatMessage[] = (Array.isArray(req.body?.history) ? req.body.history : [])
    .slice(-MAX_HISTORY)
    .map((m: any) => ({
      role: m?.role === 'assistant' ? ('assistant' as const) : ('user' as const),
      content: String(m?.content ?? '').slice(0, 2000),
    }))
    .filter((m: ChatMessage) => m.content)

  // Products the visitor has mentioned in this or their previous message
  const previousUser = [...history].reverse().find((m) => m.role === 'user')?.content || ''
  const matches = matchProducts(`${message}\n${previousUser}`)
  const productContext = matches.length
    ? `CATALOGUE MATCHES for the visitor's words (these are supplied; you may give the page path; still reply in the visitor's language):\n${matches
        .map((p) => `- ${p.name} (${p.category}${p.botanicalName ? `, ${p.botanicalName}` : ''}): ${p.url}`)
        .join('\n')}`
    : ''

  const messages: ChatMessage[] = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...(productContext ? [{ role: 'system' as const, content: productContext }] : []),
    ...history,
    { role: 'user', content: message },
  ]
  const models = [process.env.GROQ_MODEL, ...DEFAULT_MODELS].filter(
    (m, i, all): m is string => Boolean(m) && all.indexOf(m) === i,
  )

  let text = ''
  let lastError: unknown
  for (const model of models) {
    try {
      text = await complete(apiKey, model, messages)
      if (text) break
    } catch (err) {
      // Model retired, overloaded, rate-limited or slow: try the next one
      lastError = err
      console.error(`Groq model ${model} failed:`, (err as Error)?.message || err)
      if (err instanceof GroqError && (err.status === 401 || err.status === 403)) break // bad key: no point retrying
    }
  }

  if (!text) {
    const status = lastError instanceof GroqError ? lastError.status : 502
    if (status === 429) {
      return res.status(429).json({ message: 'The assistant is busy at the moment. Please try again in a minute.' })
    }
    return res.status(502).json({ message: 'The assistant is not available at the moment.' })
  }

  let event: { type: 'DATA_SAVED' | 'DATA_NOT_SAVED'; reference?: string } | null = null
  if (text.includes('---DATA_COLLECTED---')) {
    const [reply, json] = text.split('---DATA_COLLECTED---')
    text =
      reply.trim() ||
      'Thank you. Your details have been passed to our sales team, who will respond within one to two working days.'

    let data: any = null
    try {
      data = JSON.parse(json.trim().replace(/^```(json)?|```$/g, ''))
    } catch {
      console.error('Chatbot returned unreadable lead data')
    }
    // The model sometimes adds the marker too early; only act on a complete set of details
    if (data && String(data.fullName || '').trim() && isValidEmail(data.email) && String(data.phone || '').trim()) {
      try {
        // Awaited: on Cloudflare Workers, work left running after the
        // response is sent gets cancelled, so the lead would be lost.
        const result = await processLead({
          kind: data.type === 'complaint' ? 'feedback' : 'quote',
          fullName: data.fullName,
          email: data.email,
          phone: data.phone,
          company: data.company,
          country: data.country,
          product: data.type === 'complaint' ? '' : String(data.message || '').slice(0, 120),
          message: data.message,
          source: 'Website chat assistant',
        })
        if (result.ok) event = { type: 'DATA_SAVED', reference: result.reference }
        else {
          console.error('Chatbot lead not saved:', result.error)
          event = { type: 'DATA_NOT_SAVED' }
        }
      } catch (err) {
        console.error('Error handling collected chatbot data:', err)
        event = { type: 'DATA_NOT_SAVED' }
      }
    }
  }

  if (event?.type === 'DATA_NOT_SAVED') {
    // Do not tell the visitor the enquiry was recorded; the chat window shows how to reach the team instead
    text =
      'Thank you for these details. Unfortunately our enquiry system could not pass them to the sales team just now.'
  }

  return res.status(200).json({ reply: plain(text), event })
}
