import Link from 'next/link'
import type { CSSProperties } from 'react'
import { ArrowRight } from 'lucide-react'
import Seo, { organizationJsonLd } from '@/components/Seo'
import CtaBand from '@/components/CtaBand'
import GroupCompanies from '@/components/GroupCompanies'
import CategoryVisual from '@/components/CategoryVisual'
import CountUp from '@/components/CountUp'
import HeroSlides, { type HeroSlide } from '@/components/HeroSlides'
import Photo from '@/components/Photo'
import Reveal from '@/components/Reveal'
import { CATEGORIES, type CategorySlug } from '@/config/categories'
import type { PhotoName } from '@/config/photos'
import { SITE, yearsInBusiness } from '@/config/site'
import { catalogueProducts } from '@/lib/catalogue'

const SLIDES: HeroSlide[] = [
  { photo: 'spices-dark', label: 'Spice oleoresins & powders' },
  { photo: 'oil-vials', label: 'Essential oils' },
  { photo: 'process-plant', label: 'Controlled processing' },
  { photo: 'roses', label: 'Flavours & fragrances' },
]

const INDUSTRIES: { title: string; photo: PhotoName; category: CategorySlug }[] = [
  { title: 'Food & seasonings', photo: 'indian-cuisine', category: 'oleoresins' },
  { title: 'Beverages & confectionery', photo: 'iced-tea', category: 'flavours' },
  { title: 'Fragrance & incense', photo: 'aromatherapy', category: 'fragrances' },
  { title: 'Cosmetics & personal care', photo: 'soap-bars', category: 'carrier-oils' },
  { title: 'Pharmaceutical & nutraceutical', photo: 'tablets', category: 'natural-powders' },
  { title: 'Aromatherapy & wellness', photo: 'massage-oil', category: 'essential-oils' },
]

const PROCESS = [
  { title: 'Material selection', text: 'Raw materials are selected for origin, quality and consistency.' },
  { title: 'Controlled processing', text: 'Products are processed hygienically under controlled conditions.' },
  { title: 'Quality testing', text: 'Each batch is checked for purity and conformity to specification.' },
  { title: 'Packing & dispatch', text: 'Packed to preserve product integrity for domestic and export shipment.' },
]

const rise = (ms: number) => ({ '--rise-delay': `${ms}ms` }) as CSSProperties

export const getStaticProps = async () => {
  const counts = Object.fromEntries(CATEGORIES.map((c) => [c.slug, catalogueProducts(c.slug).length]))
  return { props: { counts } }
}

export default function Home({ counts }: { counts: Record<string, number> }) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0)
  const facts = [
    { value: yearsInBusiness(), suffix: '+', label: `Years in operation · Est. ${SITE.established}` },
    { value: CATEGORIES.length, label: 'Product categories' },
    total > 0
      ? { value: Math.floor(total / 10) * 10, suffix: '+', label: 'Products in our range' }
      : { value: SITE.documents.length, label: 'Quality documents on request' },
    { value: 6, label: 'Industries served' },
  ]

  return (
    <>
      <Seo
        description={`${SITE.name} is a ${SITE.businessType.toLowerCase()} of essential oils, spice oleoresins, flavours, fragrances, carrier oils and natural powders, based in Kadi, Gujarat, India.`}
        jsonLd={organizationJsonLd()}
      />

      <HeroSlides slides={SLIDES}>
        <div className="max-w-3xl 3xl:max-w-4xl">
          <p className="eyebrow eyebrow-light rise" style={rise(100)}>
            {SITE.businessType} · Est. {SITE.established}
          </p>
          <h1 className="display-heading rise mt-5 text-white" style={rise(220)}>
            Essential Oils, Oleoresins and Aroma Ingredients
          </h1>
          <p className="lead rise mt-6 max-w-2xl text-brand-100/90" style={rise(380)}>
            {SITE.name} supplies natural essential oils, spice oleoresins, flavours, fragrances, carrier oils and
            botanical powders from Kadi, Gujarat.
          </p>
          <div className="rise mt-10 flex flex-col gap-3 sm:flex-row" style={rise(520)}>
            <Link href="/request-quote" className="btn btn-accent">
              Request a Quotation
            </Link>
            <Link href="/products" className="btn btn-outline-light">
              View Product Range
            </Link>
          </div>
        </div>
      </HeroSlides>

      {/* Key facts */}
      <section className="border-b border-line bg-white">
        <dl className="container-site grid grid-cols-2 lg:grid-cols-4">
          {facts.map((f, i) => (
            <Reveal
              key={f.label}
              delay={i * 70}
              className={`flex flex-col-reverse justify-end border-line px-3 py-6 sm:px-5 md:py-8 lg:px-8 ${
                i % 2 === 1 ? 'border-l' : ''
              } ${i >= 2 ? 'border-t lg:border-t-0' : ''} ${i === 2 ? 'lg:border-l' : ''}`}
            >
              <dt className="mt-1.5 text-[11px] uppercase leading-snug tracking-[0.12em] text-ink-muted sm:text-xs">
                {f.label}
              </dt>
              <dd className="font-serif text-3xl font-semibold text-brand-800 md:text-4xl">
                <CountUp value={f.value} suffix={f.suffix} />
              </dd>
            </Reveal>
          ))}
        </dl>
      </section>

      {/* Product range */}
      <section className="section bg-paper">
        <div className="container-site">
          <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow">Product range</p>
              <h2 className="section-heading">Six categories for industrial buyers</h2>
            </div>
            <Link href="/products" className="link-arrow shrink-0">
              View all products <ArrowRight size={16} aria-hidden />
            </Link>
          </Reveal>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORIES.map((c, i) => (
              <Reveal key={c.slug} delay={(i % 3) * 80}>
                <Link
                  href={`/categories/${c.slug}`}
                  className="card group flex h-full flex-col overflow-hidden transition-shadow duration-300 hover:shadow-md"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-brand-50">
                    <CategoryVisual slug={c.slug} />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="text-xl transition-colors group-hover:text-brass-700">{c.title}</h3>
                      {counts[c.slug] > 0 && (
                        <span className="shrink-0 text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted">
                          {counts[c.slug]} products
                        </span>
                      )}
                    </div>
                    <p className="mt-2 flex-1 text-sm text-ink-soft">{c.summary}</p>
                    <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand-800">
                      View products <ArrowRight size={15} aria-hidden />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* About & Quality */}
      <section className="section bg-white">
        <div className="container-site grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <Reveal>
              <p className="eyebrow">About &amp; quality</p>
              <h2 className="section-heading">A dependable source since {SITE.established}</h2>
              <p className="mt-4 text-ink-soft">
                Based in Kadi, District Mahesana, Gujarat under the leadership of {SITE.leadership}, {SITE.name}{' '}
                processes natural oils and extracts hygienically to agreed specifications, supported by{' '}
                {SITE.documents.join(', ')}.
              </p>
            </Reveal>
            <ol className="mt-8 grid gap-px overflow-hidden rounded-sm border border-line bg-line sm:grid-cols-2">
              {PROCESS.map((step, i) => (
                <li key={step.title} className="bg-paper p-5">
                  <span className="font-serif text-2xl text-brass-600">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="mt-1.5 text-base">{step.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-soft">{step.text}</p>
                </li>
              ))}
            </ol>
            <div className="mt-7 flex flex-wrap gap-6">
              <Link href="/about-us" className="link-arrow">
                Company profile <ArrowRight size={15} aria-hidden />
              </Link>
              <Link href="/quality" className="link-arrow">
                Quality &amp; documentation <ArrowRight size={15} aria-hidden />
              </Link>
            </div>
          </div>

          <Reveal variant="mask" className="overflow-hidden rounded-sm">
            <Photo name="oil-dropper" sizes="(min-width: 1024px) 45vw, 100vw" className="aspect-[4/3] w-full" />
          </Reveal>
        </div>
      </section>

      {/* Industries */}
      <section className="section bg-paper">
        <div className="container-site">
          <Reveal className="max-w-2xl">
            <p className="eyebrow">Industries served</p>
            <h2 className="section-heading">Ingredients for six industries</h2>
          </Reveal>
          <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
            {INDUSTRIES.map((ind, i) => (
              <Reveal as="li" key={ind.title} delay={(i % 3) * 80}>
                <Link
                  href={`/categories/${ind.category}`}
                  className="group relative block aspect-[4/5] overflow-hidden rounded-sm sm:aspect-[4/3]"
                >
                  <Photo
                    name={ind.photo}
                    decorative
                    sizes="(min-width: 1024px) 30vw, 48vw"
                    className="img-zoom h-full w-full"
                  />
                  <span
                    aria-hidden
                    className="absolute inset-0 bg-gradient-to-t from-brand-950/90 via-brand-950/25 to-transparent"
                  />
                  <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 md:p-6">
                    <span className="font-serif text-lg leading-tight text-white md:text-2xl">{ind.title}</span>
                    <ArrowRight
                      size={18}
                      className="mb-1 shrink-0 text-white/80 transition-transform group-hover:translate-x-1"
                      aria-hidden
                    />
                  </span>
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <GroupCompanies />
      <CtaBand />
    </>
  )
}
