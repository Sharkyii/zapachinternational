import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import Seo, { breadcrumbJsonLd } from '@/components/Seo'
import PageHeader from '@/components/PageHeader'
import CtaBand from '@/components/CtaBand'
import { CATEGORIES } from '@/config/categories'
import { SITE } from '@/config/site'
import CategoryVisual from '@/components/CategoryVisual'
import Photo from '@/components/Photo'
import Reveal from '@/components/Reveal'
import ProductFinder from '@/components/ProductFinder'
import { catalogueIndex, type ProductIndexEntry } from '@/lib/catalogue'

export const getStaticProps = async () => {
  const index = catalogueIndex()
  const counts = Object.fromEntries(CATEGORIES.map((c) => [c.slug, index.filter((p) => p.category === c.slug).length]))
  return { props: { index, counts } }
}

export default function Products({ index, counts }: { index: ProductIndexEntry[]; counts: Record<string, number> }) {
  return (
    <>
      <Seo
        title="Product Range"
        description={`Essential oils, oleoresins, flavours, fragrances, carrier oils and natural powders from ${SITE.name}. Specifications, samples and quotations on request.`}
        jsonLd={breadcrumbJsonLd([{ name: 'Products', path: '/products' }])}
      />
      <PageHeader
        eyebrow="Product range"
        title="Our Products"
        intro="Natural aroma ingredients for food, fragrance, cosmetic, pharmaceutical and aromatherapy applications."
        breadcrumbs={[{ name: 'Products' }]}
        photo="spice-market"
      />

      {index.length > 0 && (
        <section className="border-b border-line bg-paper py-12 md:py-16">
          <div className="container-site max-w-4xl 2xl:max-w-4xl">
            <Reveal className="text-center">
              <p className="eyebrow justify-center">Product finder</p>
              <h2 className="section-heading">Find a product</h2>
              <p className="mx-auto mt-3 max-w-xl text-ink-soft">
                Search our range of {index.length}+ products by name or botanical name, or browse A–Z.
              </p>
            </Reveal>
            <div className="mt-8">
              <ProductFinder index={index} />
            </div>
          </div>
        </section>
      )}

      <section className="section">
        <div className="container-site space-y-6">
          {CATEGORIES.map((c, i) => (
            <Reveal key={c.slug}>
              <Link
                href={`/categories/${c.slug}`}
                className="card group grid overflow-hidden transition-shadow duration-500 hover:shadow-[0_18px_40px_-12px_rgba(29,26,23,0.25)] md:grid-cols-[minmax(0,320px)_1fr] lg:grid-cols-[minmax(0,420px)_1fr]"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-brand-50 md:aspect-auto md:min-h-[280px]">
                  <CategoryVisual
                    slug={c.slug}
                    sizes="(min-width: 1024px) 420px, (min-width: 768px) 320px, 100vw"
                    className="md:absolute md:inset-0"
                  />
                </div>
                <div className="flex flex-col p-6 md:p-8">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brass-700">
                    {String(i + 1).padStart(2, '0')}
                  </p>
                  <h2 className="mt-2 text-2xl group-hover:text-brass-700">
                    {c.title}
                    {counts[c.slug] > 0 && (
                      <span className="ml-3 align-middle font-sans text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
                        {counts[c.slug]} products
                      </span>
                    )}
                  </h2>
                  <p className="mt-3 text-ink-soft">{c.description}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {c.applications.map((a) => (
                      <span key={a} className="rounded-sm bg-brand-50 px-2.5 py-1 text-xs text-brand-800">
                        {a}
                      </span>
                    ))}
                  </div>
                  <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-800">
                    View {c.title.toLowerCase()}
                    <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" aria-hidden />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section bg-paper">
        <div className="container-site grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <p className="eyebrow">Custom requirements</p>
            <h2 className="section-heading">Custom blends and specifications</h2>
            <p className="mt-5 text-ink-soft">
              In addition to our standard range, we develop custom blends and supply products to specific grades,
              strengths and packing formats for industrial and pharmaceutical customers.
            </p>
            <Link href="/request-quote" className="btn btn-primary mt-8">
              Discuss your requirement
            </Link>
          </Reveal>
          <Reveal variant="mask" className="overflow-hidden rounded-sm">
            <Photo name="lab-glassware" sizes="(min-width: 1024px) 45vw, 100vw" className="aspect-[16/10] w-full" />
          </Reveal>
        </div>
      </section>

      <CtaBand />
    </>
  )
}
