import Seo, { breadcrumbJsonLd } from '@/components/Seo'
import PageHeader from '@/components/PageHeader'
import CtaBand from '@/components/CtaBand'
import GroupCompanies from '@/components/GroupCompanies'
import Parallax from '@/components/Parallax'
import Photo from '@/components/Photo'
import Reveal from '@/components/Reveal'
import { CATEGORIES } from '@/config/categories'
import { SITE, fullAddress } from '@/config/site'

const VALUES = [
  { title: 'Quality', text: 'Products are supplied to agreed specifications and checked before dispatch.' },
  { title: 'Integrity', text: 'Transparent dealing on specifications, pricing and delivery commitments.' },
  { title: 'Reliability', text: 'Consistent supply and timely dispatch for domestic and export customers.' },
  { title: 'Service', text: 'Responsive support on samples, documentation and custom requirements.' },
]

export default function AboutUs() {
  const profile = [
    ['Nature of business', SITE.businessType],
    ['Year of establishment', String(SITE.established)],
    ['Leadership', SITE.leadership],
    ['Facility', fullAddress()],
    ['Product range', CATEGORIES.map((c) => c.title).join(', ')],
    [
      'Markets served',
      SITE.exportMarkets.length ? `India, ${SITE.exportMarkets.join(', ')}` : 'India and international markets',
    ],
    ...(SITE.gstin ? [['GSTIN', SITE.gstin]] : []),
    ...(SITE.iec ? [['Import Export Code', SITE.iec]] : []),
  ]

  return (
    <>
      <Seo
        title="About Us"
        description={`${SITE.name} is a ${SITE.businessType.toLowerCase()} of essential oils, oleoresins and aroma ingredients based in Kadi, Gujarat, established in ${SITE.established}.`}
        jsonLd={breadcrumbJsonLd([{ name: 'About Us', path: '/about-us' }])}
      />
      <PageHeader
        eyebrow="Company profile"
        title={`About ${SITE.name}`}
        intro={`${SITE.businessType} of essential oils, oleoresins and aroma ingredients, serving industry since ${SITE.established}.`}
        breadcrumbs={[{ name: 'About Us' }]}
        photo="spice-flatlay"
      />

      <section className="section overflow-hidden">
        <div className="container-site grid items-center gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
          <Reveal>
            <p className="eyebrow">Overview</p>
            <h2 className="section-heading">Natural aroma ingredients from Gujarat</h2>
            <div className="prose-formal mt-6">
              <p>
                {SITE.name} was established in {SITE.established} in Kadi, District Mahesana, Gujarat. Under the
                leadership of {SITE.leadership}, the company manufactures, exports and supplies a wide range of
                essential oils, spice oleoresins, carrier oils, flavours, fragrances and natural powders.
              </p>
              <p>
                All products are processed hygienically under controlled conditions to maintain purity, safety and shelf
                life. The company’s range also extends to air-freshener gels and allied aroma products.
              </p>
              <p>
                Customers include manufacturers in the food, flavour and fragrance, cosmetic, pharmaceutical and
                aromatherapy industries, as well as traders and brand owners in India and abroad.
              </p>
            </div>
          </Reveal>
          <div className="relative pb-14 pl-10 sm:pb-16 sm:pl-14">
            <Reveal variant="mask" className="overflow-hidden rounded-sm">
              <Photo name="process-plant" sizes="(min-width: 1024px) 40vw, 90vw" className="aspect-[4/5] w-full" />
            </Reveal>
            <Reveal
              variant="mask"
              delay={300}
              className="absolute bottom-0 left-0 w-[50%] overflow-hidden rounded-sm border-[6px] border-white shadow-xl"
            >
              <Photo name="oil-vials" sizes="(min-width: 1024px) 20vw, 45vw" className="aspect-[4/3] w-full" />
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section bg-paper">
        <div className="container-site grid gap-12 lg:grid-cols-[1fr_1.6fr]">
          <Reveal>
            <p className="eyebrow">At a glance</p>
            <h2 className="section-heading">Company information</h2>
          </Reveal>
          <Reveal as="dl" delay={120} className="card divide-y divide-line">
            {profile.map(([label, value]) => (
              <div key={label} className="grid gap-1 px-6 py-4 sm:grid-cols-[200px_1fr] sm:gap-6">
                <dt className="text-sm font-medium text-ink-muted">{label}</dt>
                <dd className="text-[15px] text-ink">{value}</dd>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container-site">
          <Reveal>
            <p className="eyebrow">Our values</p>
            <h2 className="section-heading">The principles that guide our business</h2>
          </Reveal>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((v, i) => (
              <Reveal key={v.title} delay={i * 100} className="border-t-2 border-brass-500 pt-5">
                <span className="font-serif text-2xl text-brass-600">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-2 text-lg">{v.title}</h3>
                <p className="mt-2 text-sm text-ink-soft">{v.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <Parallax photo="lavender-field" overlay="bg-brand-950/80">
        <div className="container-site grid gap-10 py-20 text-white md:grid-cols-2 md:py-28">
          <Reveal className="border-l-2 border-brass-500 pl-6">
            <p className="eyebrow eyebrow-light">Vision</p>
            <p className="mt-4 font-serif text-xl leading-relaxed text-white md:text-2xl">
              To be a trusted supplier of natural aroma ingredients to manufacturers in India and abroad, recognised for
              consistent quality, transparent dealing and reliable delivery.
            </p>
          </Reveal>
          <Reveal delay={150} className="border-l-2 border-brass-500 pl-6">
            <p className="eyebrow eyebrow-light">Mission</p>
            <p className="mt-4 font-serif text-xl leading-relaxed text-white md:text-2xl">
              To supply essential oils, oleoresins and aroma ingredients that meet agreed specifications, supported by
              clear documentation and responsive service.
            </p>
          </Reveal>
        </div>
      </Parallax>

      <GroupCompanies />
      <CtaBand />
    </>
  )
}
