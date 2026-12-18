import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import { useEnquiryList } from '@/lib/enquiryList'
import { CheckCircle2, Loader2 } from 'lucide-react'
import { clsx } from 'clsx'
import { CATEGORIES } from '@/config/categories'
import { SITE, whatsappLink } from '@/config/site'

type Variant = 'quote' | 'contact'

const REQUEST_TYPES = [
  { value: 'quote', label: 'Quotation', hint: 'Price and availability' },
  { value: 'sample', label: 'Sample', hint: 'Evaluation quantity' },
  { value: 'documents', label: 'Documents', hint: 'COA, MSDS, specification' },
] as const

const CONTACT_SUBJECTS = [
  { value: 'contact', label: 'General enquiry' },
  { value: 'quote', label: 'Quotation / pricing' },
  { value: 'feedback', label: 'Feedback on an order or service' },
] as const

const UNITS = ['kg', 'litre', 'MT', 'g', 'ml']

const APPLICATIONS = [
  'Food & beverage',
  'Flavour & fragrance',
  'Cosmetics & personal care',
  'Pharmaceutical / nutraceutical',
  'Aromatherapy',
  'Household & air care',
  'Trading / distribution',
  'Other',
]

const COUNTRIES = [
  'India',
  'United States',
  'United Kingdom',
  'United Arab Emirates',
  'Saudi Arabia',
  'Germany',
  'France',
  'Netherlands',
  'Italy',
  'Spain',
  'Canada',
  'Australia',
  'Singapore',
  'Malaysia',
  'Indonesia',
  'Thailand',
  'Vietnam',
  'Japan',
  'South Korea',
  'China',
  'Bangladesh',
  'Sri Lanka',
  'Nepal',
  'Kenya',
  'South Africa',
  'Nigeria',
  'Egypt',
  'Turkey',
  'Russia',
  'Brazil',
  'Mexico',
  'Oman',
  'Qatar',
  'Kuwait',
  'Bahrain',
]

interface FormState {
  kind: string
  category: string
  product: string
  quantity: string
  unit: string
  application: string
  fullName: string
  company: string
  country: string
  email: string
  phone: string
  message: string
  website: string // honeypot: must stay empty
}

const EMPTY: FormState = {
  kind: 'quote',
  category: '',
  product: '',
  quantity: '',
  unit: 'kg',
  application: '',
  fullName: '',
  company: '',
  country: '',
  email: '',
  phone: '',
  message: '',
  website: '',
}

export default function LeadForm({ variant }: { variant: Variant }) {
  const router = useRouter()
  const [form, setForm] = useState<FormState>({ ...EMPTY, kind: variant === 'contact' ? 'contact' : 'quote' })
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [error, setError] = useState('')
  const [reference, setReference] = useState('')
  const [confirmationSent, setConfirmationSent] = useState(true)
  const enquiryList = useEnquiryList()
  const listNames = enquiryList.items.map((i) => i.name).join(', ')

  // Prefill from links such as /request-quote?category=oleoresins&product=Black%20Pepper&type=sample
  useEffect(() => {
    if (!router.isReady) return
    const q = router.query
    const str = (v: unknown) => (typeof v === 'string' ? v.slice(0, 120) : '')
    setForm((f) => ({
      ...f,
      kind: ['quote', 'sample', 'documents'].includes(str(q.type)) ? str(q.type) : f.kind,
      category: CATEGORIES.some((c) => c.slug === str(q.category)) ? str(q.category) : f.category,
      product: str(q.product) || f.product,
    }))
  }, [router.isReady, router.query])

  // Products from the visitor's enquiry list (see EnquiryToggle)
  useEffect(() => {
    if (!listNames || variant === 'contact') return
    const categories = Array.from(new Set(enquiryList.items.map((i) => i.category)))
    setForm((f) =>
      f.product && f.product !== listNames && !router.query.list
        ? f
        : {
            ...f,
            product: listNames,
            category: categories.length === 1 ? categories[0] : categories.length > 1 ? 'other' : f.category,
          },
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listNames])

  const set =
    (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('submitting')
    setError('')
    try {
      const category = CATEGORIES.find((c) => c.slug === form.category)
      const response = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          category: category?.title || (form.category === 'other' ? 'Other / multiple' : ''),
          source: router.asPath.split('?')[0],
        }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.error || 'Submission failed')
      setReference(data.reference || '')
      setConfirmationSent(data.confirmationSent !== false)
      setStatus('success')
      if (variant !== 'contact') enquiryList.clear()
    } catch (err) {
      setStatus('error')
      setError(err instanceof Error ? err.message : 'Submission failed')
    }
  }

  if (status === 'success') {
    return (
      <div className="card p-8 text-center md:p-12" role="status">
        <CheckCircle2 size={40} className="mx-auto text-brass-600" aria-hidden />
        <h2 className="mt-4 text-2xl">Thank you. Your enquiry has been received.</h2>
        {reference && (
          <p className="mt-3 text-sm text-ink-soft">
            Reference number: <strong className="font-semibold text-ink">{reference}</strong>
          </p>
        )}
        <p className="mx-auto mt-3 max-w-md text-ink-soft">
          {confirmationSent ? (
            <>
              A confirmation has been sent to <strong className="text-ink">{form.email}</strong>. Our team will respond
              within one to two working days.
            </>
          ) : (
            <>
              Our team will respond to <strong className="text-ink">{form.email}</strong> within one to two working
              days.
            </>
          )}
        </p>
        <button
          type="button"
          onClick={() => {
            setForm({ ...EMPTY, kind: variant === 'contact' ? 'contact' : 'quote' })
            setStatus('idle')
          }}
          className="link-arrow mt-6"
        >
          Submit another enquiry
        </button>
      </div>
    )
  }

  const isQuote = variant === 'quote'

  return (
    <form onSubmit={submit} className="card relative space-y-8 p-6 md:p-10">
      {/* Honeypot field, hidden from people */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} />
        </label>
      </div>

      {isQuote ? (
        <fieldset>
          <legend className="field-label">Type of request</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            {REQUEST_TYPES.map((t) => (
              <label
                key={t.value}
                className={clsx(
                  'cursor-pointer rounded-sm border px-4 py-3 transition-colors',
                  form.kind === t.value ? 'border-brand-700 bg-brand-50' : 'border-line hover:border-brand-200',
                )}
              >
                <input
                  type="radio"
                  name="kind"
                  value={t.value}
                  checked={form.kind === t.value}
                  onChange={set('kind')}
                  className="sr-only"
                />
                <span className="block text-sm font-semibold text-ink">{t.label}</span>
                <span className="block text-xs text-ink-muted">{t.hint}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : (
        <div>
          <label htmlFor="kind" className="field-label">
            Subject
          </label>
          <select id="kind" value={form.kind} onChange={set('kind')} className="field-input">
            {CONTACT_SUBJECTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {isQuote && (
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="category" className="field-label">
              Product category
            </label>
            <select id="category" value={form.category} onChange={set('category')} className="field-input">
              <option value="">Select a category</option>
              {CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.title}
                </option>
              ))}
              <option value="other">Other / multiple</option>
            </select>
          </div>
          <div>
            <label htmlFor="product" className="field-label">
              Product name(s) <span className="text-clove-600">*</span>
            </label>
            <input
              id="product"
              required
              maxLength={1000}
              value={form.product}
              onChange={set('product')}
              className="field-input"
              placeholder="e.g. Black Pepper Oleoresin"
            />
          </div>
          <div>
            <label htmlFor="quantity" className="field-label">
              Required quantity
            </label>
            <div className="flex">
              <input
                id="quantity"
                type="number"
                min="0"
                step="any"
                inputMode="decimal"
                value={form.quantity}
                onChange={set('quantity')}
                className="field-input rounded-r-none"
                placeholder="e.g. 200"
              />
              <select
                aria-label="Unit"
                value={form.unit}
                onChange={set('unit')}
                className="field-input w-28 rounded-l-none border-l-0"
              >
                {UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="application" className="field-label">
              Intended application
            </label>
            <select id="application" value={form.application} onChange={set('application')} className="field-input">
              <option value="">Select an application</option>
              {APPLICATIONS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="fullName" className="field-label">
            Full name <span className="text-clove-600">*</span>
          </label>
          <input
            id="fullName"
            required
            maxLength={120}
            autoComplete="name"
            value={form.fullName}
            onChange={set('fullName')}
            className="field-input"
          />
        </div>
        <div>
          <label htmlFor="company" className="field-label">
            Company
          </label>
          <input
            id="company"
            maxLength={160}
            autoComplete="organization"
            value={form.company}
            onChange={set('company')}
            className="field-input"
          />
        </div>
        <div>
          <label htmlFor="email" className="field-label">
            Business email <span className="text-clove-600">*</span>
          </label>
          <input
            id="email"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            value={form.email}
            onChange={set('email')}
            className="field-input"
          />
        </div>
        <div>
          <label htmlFor="phone" className="field-label">
            Phone / WhatsApp <span className="text-clove-600">*</span>
          </label>
          <input
            id="phone"
            type="tel"
            required
            maxLength={40}
            autoComplete="tel"
            value={form.phone}
            onChange={set('phone')}
            className="field-input"
            placeholder="Include country code"
          />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="country" className="field-label">
            Country <span className="text-clove-600">*</span>
          </label>
          <input
            id="country"
            required
            maxLength={80}
            list="country-list"
            autoComplete="country-name"
            value={form.country}
            onChange={set('country')}
            className="field-input"
          />
          <datalist id="country-list">
            {COUNTRIES.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>
      </div>

      <div>
        <label htmlFor="message" className="field-label">
          {isQuote ? 'Specifications or additional requirements' : 'Message'}
          {!isQuote && <span className="text-clove-600"> *</span>}
        </label>
        <textarea
          id="message"
          rows={5}
          required={!isQuote}
          maxLength={3000}
          value={form.message}
          onChange={set('message')}
          className="field-input resize-y"
          placeholder={isQuote ? 'Grade, packaging, destination port, delivery schedule, etc.' : ''}
        />
      </div>

      {status === 'error' && (
        <div className="rounded-sm border border-clove-300 bg-clove-100 px-4 py-3 text-sm text-clove-800" role="alert">
          We could not submit your enquiry ({error}). Please try again, or contact us directly at{' '}
          <a href={`tel:${SITE.phones[0].tel}`} className="font-semibold underline">
            {SITE.phones[0].display}
          </a>
          ,{' '}
          <a href={`mailto:${SITE.email}`} className="font-semibold underline">
            {SITE.email}
          </a>{' '}
          or on{' '}
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
            WhatsApp
          </a>
          .
        </div>
      )}

      <div className="flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-ink-muted">
          Your details are used only to respond to this enquiry. Fields marked <span className="text-clove-600">*</span>{' '}
          are required.
        </p>
        <button type="submit" disabled={status === 'submitting'} className="btn btn-primary shrink-0">
          {status === 'submitting' ? (
            <>
              <Loader2 size={16} className="animate-spin" aria-hidden /> Submitting
            </>
          ) : isQuote ? (
            'Submit Request'
          ) : (
            'Send Message'
          )}
        </button>
      </div>
    </form>
  )
}
