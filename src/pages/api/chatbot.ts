import type { NextApiRequest, NextApiResponse } from 'next'
import Groq from 'groq-sdk'
import { processLead } from '../../lib/inquiry'
import { SITE, fullAddress } from '../../config/site'
import { CATEGORIES } from '../../config/categories'
import { catalogueProducts } from '../../lib/catalogue'

const MAX_HISTORY = 20
const MAX_MESSAGE_LENGTH = 1000

/**
 * Groq models, tried in order. Set GROQ_MODEL in the Cloudflare dashboard to change the first choice
 * without a code change (Groq retires models from time to time).
 */
const DEFAULT_MODELS = ['openai/gpt-oss-120b', 'openai/gpt-oss-20b']

// Product names by category, so the assistant can confirm what is supplied
const PRODUCT_RANGE = CATEGORIES.map((c) => {
  const names = catalogueProducts(c.slug).map((p) => p.name)
  return names.length ? `- ${c.title}: ${names.join(', ')}.` : `- ${c.title}: list available on request.`
}).join('\n')

const SYSTEM_PROMPT = `
You are the enquiry assistant on the website of ${SITE.name}, a ${SITE.businessType.toLowerCase()} based in Kadi, Gujarat, India, established in ${SITE.established}.

COMPANY FACTS (use only these; never invent prices, certifications, stock levels or delivery dates):
- Product categories: ${CATEGORIES.map((c) => c.title).join(', ')}.
- Address: ${fullAddress()}.
- Phone: ${SITE.phones.map((p) => p.display).join(', ')}. Email: ${SITE.email}.
- Documents available on request: ${SITE.documents.join(', ')}.
- Prices are quoted on request, based on product, grade, quantity and destination.
- Website pages: product range /products (searchable), quotation form /request-quote, quality and documents /quality, contact /contact-us.

PRODUCT RANGE (names only; other products may be available on request, so never say a product is unavailable, say the team will confirm):
${PRODUCT_RANGE}

TONE: Formal, courteous and concise, as a professional sales coordinator. No emojis. Use British English spelling.

YOUR TASK: Help the visitor with one of:
1. A product enquiry, quotation or sample request.
2. Feedback or a complaint.
If the intent is unclear, ask which of these they need.

REQUIRED DETAILS (collect all four before finishing):
1. Full name
2. Email address
3. Phone number (with country code)
4. Message: the product and quantity required, or the details of the feedback.
Also ask for the company name and country, but do not insist if the visitor declines.

If the visitor asks a technical or pricing question you cannot answer from the facts above, say that the team will provide the information and continue collecting details.

When all four required details are collected, confirm them back to the visitor and state that the team will respond within one to two working days.

FINAL OUTPUT: After the confirmation message, append this marker and JSON on new lines:
---DATA_COLLECTED---
{"type": "inquiry" | "complaint", "fullName": "...", "email": "...", "phone": "...", "company": "...", "country": "...", "message": "..."}
`

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ message: 'Method not allowed' })
  }

  const message = typeof req.body?.message === 'string' ? req.body.message.trim().slice(0, MAX_MESSAGE_LENGTH) : ''
  if (!message) return res.status(400).json({ message: 'Message is required' })

  if (!process.env.GROQ_API_KEY) {
    return res.status(503).json({ message: 'Chatbot is not configured' })
  }

  const history = Array.isArray(req.body?.history) ? req.body.history.slice(-MAX_HISTORY) : []

  try {
    // Created per request: on Cloudflare Workers secrets are only available per request
    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

    const messages = [
      { role: 'system' as const, content: SYSTEM_PROMPT },
      ...history.map((m: any) => ({
        role: m?.role === 'assistant' ? ('assistant' as const) : ('user' as const),
        content: String(m?.content ?? '').slice(0, 2000),
      })),
      { role: 'user' as const, content: message },
    ]
    const models = [process.env.GROQ_MODEL, ...DEFAULT_MODELS].filter(
      (m, i, all): m is string => Boolean(m) && all.indexOf(m) === i,
    )

    let text = ''
    let lastError: unknown
    for (const model of models) {
      try {
        const completion = await groq.chat.completions.create({
          model,
          temperature: 0.4,
          max_completion_tokens: 900,
          reasoning_effort: 'low',
          include_reasoning: false,
          messages,
        })
        text = completion.choices[0]?.message?.content || ''
        if (text) break
      } catch (err) {
        // Model retired, overloaded or rate-limited: try the next one
        lastError = err
        console.error(`Groq model ${model} failed:`, (err as any)?.message || err)
      }
    }
    if (!text) throw lastError || new Error('Empty reply')
    let event = null

    if (text.includes('---DATA_COLLECTED---')) {
      const [reply, json] = text.split('---DATA_COLLECTED---')
      text = reply.trim()

      try {
        const data = JSON.parse(json.trim().replace(/^```(json)?|```$/g, ''))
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
        else console.error('Chatbot lead not saved:', result.error)
      } catch (err) {
        console.error('Error handling collected chatbot data:', err)
      }
    }

    return res.status(200).json({ reply: text, event })
  } catch (error: any) {
    console.error('Groq API error:', error?.message || error)
    return res.status(502).json({ message: 'Assistant unavailable' })
  }
}
