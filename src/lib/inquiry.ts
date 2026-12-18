// Lead handling shared by /api/inquiry (website forms) and /api/chatbot.
//
// For every lead we:
//   1. save it to the Google Sheet (via the Apps Script web app), if configured
//   2. email the full details to the company (NOTIFY_EMAIL), reply-to the buyer
//   3. send the buyer a formal confirmation (no free text from the form is echoed,
//      so the form cannot be used to send arbitrary content to third parties)
//
// Env vars are read at call time because on Cloudflare Workers they are only
// populated per request.
import { SITE } from '../config/site'

const env = () => ({
  sheetId: process.env.GOOGLE_SHEET_ID || process.env.NEXT_PUBLIC_GOOGLE_SHEET_ID,
  appsScriptUrl: process.env.GOOGLE_APPS_SCRIPT_URL,
  brevoKey: process.env.BREVO_API_KEY,
  senderEmail: process.env.COMPANY_EMAIL || 'info@zapachinternational.com',
  notifyEmail: process.env.NOTIFY_EMAIL || SITE.email,
})

export type LeadKind = 'quote' | 'sample' | 'documents' | 'contact' | 'feedback'

const KIND_LABELS: Record<LeadKind, string> = {
  quote: 'Quotation request',
  sample: 'Sample request',
  documents: 'Documentation request',
  contact: 'General enquiry',
  feedback: 'Feedback',
}

export interface Lead {
  reference: string
  kind: LeadKind
  fullName: string
  company: string
  country: string
  email: string
  phone: string
  category: string
  product: string
  quantity: string
  unit: string
  application: string
  message: string
  source: string
  submittedAt: string
}

export type LeadResult =
  | { ok: true; reference: string; /** false while e-mail (Brevo) is not set up */ confirmationSent: boolean }
  | { ok: false; status: number; error: string }

const EMAIL_RE = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/

export function isValidEmail(email: unknown): email is string {
  return typeof email === 'string' && email.length <= 254 && EMAIL_RE.test(email)
}

const clip = (value: unknown, max: number) =>
  String(value ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .trim()
    .slice(0, max)

const oneLine = (value: unknown, max: number) => clip(value, max).replace(/[\r\n]+/g, ' ')

/** Escape user input before putting it into HTML email. */
function esc(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/\n/g, '<br>')
}

function makeReference(date: Date) {
  const ymd = date.toISOString().slice(2, 10).replace(/-/g, '')
  const rand = Array.from(crypto.getRandomValues(new Uint8Array(3)))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()
  return `ZI-${ymd}-${rand}`
}

/** Validates raw input from a form or the chatbot and turns it into a Lead. */
export function buildLead(body: any): { lead?: Lead; error?: string } {
  const kind: LeadKind = (Object.keys(KIND_LABELS) as LeadKind[]).includes(body?.kind) ? body.kind : 'contact'
  const now = new Date()
  const lead: Lead = {
    reference: makeReference(now),
    kind,
    fullName: oneLine(body?.fullName, 120),
    company: oneLine(body?.company, 160),
    country: oneLine(body?.country, 80),
    email: oneLine(body?.email, 254),
    phone: oneLine(body?.phone, 40),
    category: oneLine(body?.category, 80),
    product: oneLine(body?.product, 1000),
    quantity: oneLine(body?.quantity, 20),
    unit: oneLine(body?.unit, 10),
    application: oneLine(body?.application, 80),
    message: clip(body?.message, 3000),
    source: oneLine(body?.source, 120) || 'Website',
    submittedAt: now.toISOString(),
  }

  if (!lead.fullName) return { error: 'Please enter your name' }
  if (!isValidEmail(lead.email)) return { error: 'Please enter a valid email address' }
  if (['quote', 'sample', 'documents'].includes(kind) && !lead.product && !lead.message) {
    return { error: 'Please enter the product you are interested in' }
  }
  if (['contact', 'feedback'].includes(kind) && !lead.message) return { error: 'Please enter a message' }
  return { lead }
}

export async function processLead(body: any): Promise<LeadResult> {
  // Honeypot: bots fill every field. Pretend success and do nothing.
  if (body?.website) return { ok: true, reference: 'ZI-RECEIVED', confirmationSent: true }

  const { lead, error } = buildLead(body)
  if (!lead) return { ok: false, status: 400, error: error || 'Invalid submission' }

  const [saved, notified] = await Promise.all([saveToGoogleSheet(lead), sendInternalNotification(lead)])

  if (!saved && !notified) {
    // Neither the sheet nor e-mail is set up (or both failed). Keep the full lead in the
    // Worker logs (Cloudflare dashboard → Workers → zapachinternational → Logs) so it can be
    // recovered, and tell the visitor to use phone, e-mail or WhatsApp instead.
    console.error('LEAD NOT DELIVERED (configure BREVO_API_KEY or the Google Sheet):', JSON.stringify(lead))
    return { ok: false, status: 503, error: 'online enquiries are temporarily unavailable' }
  }

  const confirmationSent = await sendCustomerConfirmation(lead)
  return { ok: true, reference: lead.reference, confirmationSent }
}

// ---------------------------------------------------------------------------
// Delivery

async function saveToGoogleSheet(lead: Lead): Promise<boolean> {
  const { sheetId, appsScriptUrl } = env()
  if (!sheetId || !appsScriptUrl) {
    console.warn('Google Sheet / Apps Script not configured, skipping sheet save')
    return false
  }
  try {
    const response = await fetch(appsScriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'addLead', data: { ...lead, kind: KIND_LABELS[lead.kind] } }),
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const result: any = await response.json().catch(() => ({}))
    if (result && result.success === false) throw new Error(result.error || 'Apps Script error')
    return true
  } catch (error) {
    console.error('Error saving lead to Google Sheet:', error)
    return false
  }
}

async function sendEmail(payload: Record<string, unknown>): Promise<boolean> {
  const { brevoKey } = env()
  if (!brevoKey) {
    console.warn('Brevo API key not configured, skipping email')
    return false
  }
  try {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'api-key': brevoKey },
      body: JSON.stringify(payload),
    })
    if (!response.ok) throw new Error(`Brevo ${response.status}: ${await response.text()}`)
    return true
  } catch (error) {
    console.error('Error sending email:', error)
    return false
  }
}

const row = (label: string, value: string) =>
  value
    ? `<tr><td style="padding:8px 12px;border-bottom:1px solid #e7e1d7;color:#6f675d;font-size:13px;width:38%;vertical-align:top">${esc(label)}</td><td style="padding:8px 12px;border-bottom:1px solid #e7e1d7;color:#1f1c19;font-size:14px">${esc(value)}</td></tr>`
    : ''

function emailShell(title: string, body: string) {
  return `<!DOCTYPE html><html><body style="margin:0;background:#f8f5ef;font-family:Arial,Helvetica,sans-serif;color:#1f1c19">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f8f5ef;padding:24px 0"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border:1px solid #e7e1d7">
<tr><td style="background:#1d1a17;padding:22px 28px;border-bottom:3px solid #b8955e">
<div style="font-family:Georgia,serif;font-size:18px;letter-spacing:3px;color:#ffffff">ZAPACH INTERNATIONAL</div>
<div style="font-size:11px;letter-spacing:2px;color:#dcc69c;margin-top:4px">ESSENTIAL OILS · OLEORESINS · AROMA INGREDIENTS</div>
</td></tr>
<tr><td style="padding:28px">
<h1 style="font-family:Georgia,serif;font-size:20px;font-weight:normal;margin:0 0 16px">${esc(title)}</h1>
${body}
</td></tr>
<tr><td style="background:#f7f3ec;padding:18px 28px;font-size:12px;color:#4f4942;line-height:1.6">
${esc(SITE.name)} · ${esc(SITE.address.line1)}, ${esc(SITE.address.line2)}, ${esc(SITE.address.region)}, ${esc(SITE.address.country)}<br>
Tel: ${esc(SITE.phones.map((p) => p.display).join(' / '))} · Email: ${esc(SITE.email)}<br>
<a href="${SITE.url}" style="color:#7d5f2e">${SITE.url.replace('https://', '')}</a>
</td></tr>
</table></td></tr></table></body></html>`
}

function sendInternalNotification(lead: Lead) {
  const { senderEmail, notifyEmail } = env()
  const quantity = lead.quantity ? `${lead.quantity} ${lead.unit}` : ''
  const html = emailShell(
    `${KIND_LABELS[lead.kind]} — ${lead.reference}`,
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border-top:1px solid #e7e1d7">
${row('Reference', lead.reference)}
${row('Request type', KIND_LABELS[lead.kind])}
${row('Name', lead.fullName)}
${row('Company', lead.company)}
${row('Country', lead.country)}
${row('Email', lead.email)}
${row('Phone / WhatsApp', lead.phone)}
${row('Category', lead.category)}
${row('Product', lead.product)}
${row('Quantity', quantity)}
${row('Application', lead.application)}
${row('Message', lead.message)}
${row('Source', lead.source)}
${row('Received', new Date(lead.submittedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' IST')}
</table>
<p style="font-size:13px;color:#4f4942;margin-top:20px">Reply to this email to respond to the buyer directly.</p>`,
  )
  return sendEmail({
    sender: { name: `${SITE.name} Website`, email: senderEmail },
    to: [{ email: notifyEmail }],
    replyTo: { email: lead.email, name: lead.fullName },
    subject: `[${lead.reference}] ${KIND_LABELS[lead.kind]}${lead.product ? ' — ' + oneLine(lead.product, 80) : ''} (${lead.country || 'country not given'})`,
    htmlContent: html,
  })
}

function sendCustomerConfirmation(lead: Lead) {
  const { senderEmail, notifyEmail } = env()
  const quantity = lead.quantity ? `${lead.quantity} ${lead.unit}` : ''
  const html = emailShell(
    'Thank you for your enquiry',
    `<p style="font-size:14px;line-height:1.7;margin:0 0 14px">Dear ${esc(oneLine(lead.fullName, 60))},</p>
<p style="font-size:14px;line-height:1.7;margin:0 0 18px">We acknowledge receipt of your ${esc(KIND_LABELS[lead.kind].toLowerCase())}. Our team will review your requirements and respond within one to two working days.</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border-top:1px solid #e7e1d7">
${row('Reference', lead.reference)}
${row('Request type', KIND_LABELS[lead.kind])}
${row('Product', oneLine(lead.product, 120))}
${row('Quantity', quantity)}
</table>
<p style="font-size:14px;line-height:1.7;margin:18px 0 0">For urgent requirements, please call ${esc(SITE.phones[0].display)} quoting the reference above.</p>
<p style="font-size:14px;line-height:1.7;margin:18px 0 0">Yours faithfully,<br><strong>${esc(SITE.name)}</strong></p>`,
  )
  return sendEmail({
    sender: { name: SITE.name, email: senderEmail },
    to: [{ email: lead.email }],
    replyTo: { email: notifyEmail, name: SITE.name },
    subject: `Enquiry received — ${lead.reference}`,
    htmlContent: html,
  })
}
