import Link from 'next/link'
import { Clock, FileText, Mail, Phone } from 'lucide-react'
import Seo, { breadcrumbJsonLd } from '@/components/Seo'
import PageHeader from '@/components/PageHeader'
import LeadForm from '@/components/LeadForm'
import { SITE } from '@/config/site'

export default function RequestQuote() {
  return (
    <>
      <Seo
        title="Request a Quotation or Sample"
        description={`Request a quotation, product sample or technical documents (COA, MSDS) from ${SITE.name}.`}
        jsonLd={breadcrumbJsonLd([{ name: 'Request a Quote', path: '/request-quote' }])}
      />
      <PageHeader
        eyebrow="Enquiries"
        title="Request a Quotation or Sample"
        intro="Provide your requirements below. Our team will respond with pricing, availability and documentation within one to two working days."
        breadcrumbs={[{ name: 'Request a Quote' }]}
        photo="warehouse"
      />

      <section className="section bg-paper">
        <div className="container-site grid gap-10 lg:grid-cols-[1fr_320px]">
          <LeadForm variant="quote" />

          <aside className="space-y-6">
            <div className="card p-6">
              <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">
                To help us quote accurately
              </h2>
              <ul className="mt-4 space-y-3 text-sm text-ink-soft">
                <li>Product name and, if known, botanical name or grade</li>
                <li>Quantity per order and expected annual volume</li>
                <li>Intended application and any regulatory requirements</li>
                <li>Packing preference and destination port or city</li>
              </ul>
            </div>

            <div className="card p-6">
              <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">
                Direct contact
              </h2>
              <p className="mt-3 text-sm text-ink-soft">
                Prefer to call or send a direct email? View our phone numbers, email address and WhatsApp on the Contact
                Us page.
              </p>
              <div className="mt-4 flex flex-col gap-2.5">
                <Link href="/contact-us" className="btn btn-outline w-full justify-center">
                  <Phone size={15} aria-hidden /> Phone, Email &amp; Contact Us
                </Link>
                <a href={`mailto:${SITE.email}`} className="btn btn-primary w-full justify-center">
                  <Mail size={15} aria-hidden /> Open Email App
                </a>
              </div>
              <p className="mt-4 inline-flex items-start gap-2 text-xs text-ink-muted">
                <Clock size={14} className="mt-0.5 shrink-0 text-brass-600" aria-hidden /> {SITE.businessHours}
              </p>
            </div>

            <div className="card p-6">
              <FileText size={22} strokeWidth={1.5} className="text-brass-600" aria-hidden />
              <p className="mt-3 text-sm text-ink-soft">Documents available on request: {SITE.documents.join(', ')}.</p>
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}
