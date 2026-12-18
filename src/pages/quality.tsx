import { FileText, PackageCheck, ShieldCheck, Warehouse } from 'lucide-react'
import Seo, { breadcrumbJsonLd } from '@/components/Seo'
import PageHeader from '@/components/PageHeader'
import CtaBand from '@/components/CtaBand'
import Photo from '@/components/Photo'
import Reveal from '@/components/Reveal'
import type { PhotoName } from '@/config/photos'
import { SITE } from '@/config/site'

const STEPS = [
  {
    title: 'Material selection',
    text: 'Raw materials are selected for botanical identity, origin and quality, and checked on receipt before processing.',
  },
  {
    title: 'Controlled processing',
    text: 'Processing is carried out hygienically under controlled conditions to protect purity and aroma profile.',
  },
  {
    title: 'Batch testing',
    text: 'Each batch is checked against its specification for appearance, odour and key physical parameters before release.',
  },
  {
    title: 'Packing & labelling',
    text: 'Products are packed in suitable, sealed containers and labelled with product name, batch number and date.',
  },
  {
    title: 'Dispatch',
    text: 'Orders are dispatched with the agreed documentation for domestic delivery or export shipment.',
  },
]

function CardPhoto({ name }: { name: PhotoName }) {
  return (
    <div className="aspect-[16/9] overflow-hidden">
      <Photo name={name} decorative sizes="(min-width: 768px) 33vw, 100vw" className="h-full w-full" />
    </div>
  )
}

export default function Quality() {
  return (
    <>
      <Seo
        title="Quality & Documentation"
        description={`Quality process, documentation (COA, MSDS, specifications) and packing at ${SITE.name}.`}
        jsonLd={breadcrumbJsonLd([{ name: 'Quality & Documentation', path: '/quality' }])}
      />
      <PageHeader
        eyebrow="Quality"
        title="Quality & Documentation"
        intro="A disciplined process from raw material to dispatch, with documentation to support every shipment."
        breadcrumbs={[{ name: 'Quality & Documentation' }]}
        photo="lab-team"
      />

      <section className="section">
        <div className="container-site grid gap-14 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
          <Reveal className="lg:sticky lg:top-36 lg:self-start">
            <p className="eyebrow">Our process</p>
            <h2 className="section-heading">From raw material to dispatch</h2>
            <p className="mt-5 text-ink-soft">
              Our quality approach is built on careful sourcing, controlled processing and verification of each batch
              before it leaves our facility.
            </p>
            <blockquote className="mt-8 border-l-2 border-brass-500 bg-paper p-6 font-serif text-lg leading-relaxed text-ink">
              Every consignment is supplied to the specification agreed with the buyer, and supported by the documents
              required for its inspection and use.
            </blockquote>
            <div className="mt-8 hidden overflow-hidden rounded-sm lg:block">
              <Photo name="lab-flask" sizes="35vw" className="aspect-[16/10] w-full" />
            </div>
          </Reveal>
          <ol className="relative space-y-0 border-l border-line">
            {STEPS.map((step, i) => (
              <Reveal as="li" key={step.title} variant="left" delay={i * 60} className="relative pb-10 pl-10 last:pb-0">
                <span className="absolute -left-[17px] top-0 flex h-8 w-8 items-center justify-center rounded-full border border-brass-500 bg-white font-serif text-sm font-semibold text-brass-700">
                  {i + 1}
                </span>
                <h3 className="text-xl">{step.title}</h3>
                <p className="mt-2 text-ink-soft">{step.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="section bg-paper">
        <div className="container-site grid gap-6 md:grid-cols-3">
          <Reveal className="card overflow-hidden">
            <CardPhoto name="lab-pipette" />
            <div className="p-7">
              <FileText size={26} strokeWidth={1.5} className="text-brass-600" aria-hidden />
              <h3 className="mt-4 text-xl">Documentation</h3>
              <p className="mt-2 text-sm text-ink-soft">Available on request with quotations and shipments:</p>
              <ul className="mt-4 space-y-2 text-sm">
                {SITE.documents.map((d) => (
                  <li key={d} className="flex gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-brass-500" aria-hidden />
                    {d}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
          <Reveal delay={120} className="card overflow-hidden">
            <CardPhoto name="warehouse" />
            <div className="p-7">
              <PackageCheck size={26} strokeWidth={1.5} className="text-brass-600" aria-hidden />
              <h3 className="mt-4 text-xl">Packaging</h3>
              <p className="mt-2 text-sm text-ink-soft">{SITE.packaging}</p>
            </div>
          </Reveal>
          <Reveal delay={240} className="card overflow-hidden">
            <CardPhoto name="steel-tanks" />
            <div className="p-7">
              <Warehouse size={26} strokeWidth={1.5} className="text-brass-600" aria-hidden />
              <h3 className="mt-4 text-xl">Storage &amp; handling</h3>
              <p className="mt-2 text-sm text-ink-soft">
                Essential oils and oleoresins should be stored in tightly closed containers in a cool, dry place, away
                from direct sunlight and heat. Product-specific storage guidance is given in the MSDS and specification
                sheet.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {SITE.certifications.length > 0 && (
        <section className="section">
          <div className="container-site">
            <p className="eyebrow">Certifications</p>
            <h2 className="section-heading">Certifications &amp; registrations</h2>
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {SITE.certifications.map((c) => (
                <li key={c.name} className="card flex gap-4 p-6">
                  <ShieldCheck size={24} strokeWidth={1.5} className="shrink-0 text-brand-700" aria-hidden />
                  <div>
                    <p className="font-semibold text-ink">{c.name}</p>
                    {c.detail && <p className="mt-1 text-sm text-ink-soft">{c.detail}</p>}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <CtaBand
        title="Need a specification sheet or COA?"
        text="Tell us the product and grade you are evaluating, and we will share the relevant documents."
      />
    </>
  )
}
