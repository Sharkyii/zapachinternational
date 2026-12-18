import Link from 'next/link'
import type { GetServerSideProps } from 'next'
import { useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import Seo, { breadcrumbJsonLd } from '@/components/Seo'
import NotFoundContent from '@/components/NotFoundContent'
import PageHeader from '@/components/PageHeader'
import { formatPrice } from '@/components/ProductCard'
import EnquiryToggle from '@/components/EnquiryToggle'
import WhatsAppIcon from '@/components/WhatsAppIcon'
import { CategoryInfo, getCategory } from '@/config/categories'
import { groupPhoto } from '@/config/groupPhotos'
import { SITE, whatsappLink } from '@/config/site'
import CategoryVisual from '@/components/CategoryVisual'
import { fetchCategoryProducts } from '@/utils/googleSheets'
import type { Product } from '@/types'

type ProductProps = { category: CategoryInfo; product: Product; related: Product[] }
type Props = { notFound: true } | ({ notFound?: false } & ProductProps)

const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)

/** Plain-language description built from the product's technical identity. */
function describe(p: Product, category: CategoryInfo) {
  const sentences = [
    `${p.name}${p.botanicalName ? ` (${p.botanicalName})` : ''} is supplied by ${SITE.name}, a ${lower(SITE.businessType)} of ${category.title.toLowerCase()} in Gujarat, India.`,
  ]
  if (p.plantPart && p.extractionMethod)
    sentences.push(`It is obtained from the ${lower(p.plantPart)} by ${lower(p.extractionMethod)}.`)
  else if (p.extractionMethod) sentences.push(`Process: ${lower(p.extractionMethod)}.`)
  if (p.applications.length) sentences.push(`Typical applications include ${p.applications.map(lower).join(', ')}.`)
  sentences.push('Available in sample and bulk quantities, with COA and MSDS on request.')
  return sentences.join(' ')
}

export default function ProductPage(props: Props) {
  if (props.notFound) return <NotFoundContent />
  return <ProductView category={props.category} product={props.product} related={props.related} />
}

function ProductView({ category, product, related }: ProductProps) {
  const [imageFailed, setImageFailed] = useState(false)
  const hasImage = Boolean(product.imageUrl) && !imageFailed
  const path = `/categories/${category.slug}/${product.slug}`
  const quoteHref = (type: string) =>
    `/request-quote?type=${type}&category=${category.slug}&product=${encodeURIComponent(product.name)}`

  const specs: [string, string][] = (
    [
      ['Product name', product.name],
      ['Botanical name', product.botanicalName],
      ['CAS number', product.casNo],
      ['Product group', product.group || product.productType],
      ['Plant part', product.plantPart],
      ['Extraction method', product.extractionMethod],
      ['Origin', product.origin],
      ['Appearance', product.appearance],
      ...product.specs,
      ['Purity', product.purity],
      ['Shelf life', product.shelfLife],
      ['Packaging', product.packaging],
      ['Minimum order', product.moq],
      ['Lead time', product.deliveryTime],
      ['Price', formatPrice(product)],
    ] as [string, string][]
  ).filter(([, v]) => v)

  const applications = product.applications.length ? product.applications : category.applications
  const description = product.description || describe(product, category)

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description,
    image: product.imageUrl || undefined,
    category: category.title,
    brand: { '@type': 'Brand', name: SITE.name },
    manufacturer: { '@type': 'Organization', name: SITE.name, url: SITE.url },
    ...(product.casNo ? { identifier: { '@type': 'PropertyValue', propertyID: 'CAS', value: product.casNo } } : {}),
  }

  return (
    <>
      <Seo
        title={`${product.name}${product.botanicalName ? ` (${product.botanicalName})` : ''}`}
        description={`${description.slice(0, 150)} Specifications, COA and quotation on request.`}
        image={product.imageUrl || undefined}
        jsonLd={[
          productJsonLd,
          breadcrumbJsonLd([
            { name: 'Products', path: '/products' },
            { name: category.title, path: `/categories/${category.slug}` },
            { name: product.name, path },
          ]),
        ]}
      />
      <PageHeader
        eyebrow={category.title}
        title={product.name}
        intro={product.botanicalName || undefined}
        breadcrumbs={[
          { name: 'Products', href: '/products' },
          { name: category.title, href: `/categories/${category.slug}` },
          { name: product.name },
        ]}
        photo={groupPhoto(product.group) ?? category.photo}
      />

      <section className="section">
        <div className="container-site grid gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          <div>
            <div className="aspect-[4/3] overflow-hidden rounded-sm border border-line bg-brand-50">
              {hasImage ? (
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  onError={() => setImageFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <CategoryVisual slug={category.slug} label={product.name} size="lg" tile />
              )}
            </div>
            <div className="mt-6 card p-6">
              <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">
                Documentation available on request
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                {SITE.documents.map((d) => (
                  <li key={d} className="flex gap-2.5">
                    <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-brand-700" aria-hidden />
                    {d}
                  </li>
                ))}
              </ul>
              <Link href={quoteHref('documents')} className="link-arrow mt-5">
                Request documents
              </Link>
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`rounded-sm px-2.5 py-1 text-xs font-semibold uppercase tracking-wider ${
                  product.available ? 'bg-brand-50 text-brand-800' : 'bg-ink/10 text-ink'
                }`}
              >
                {product.available ? 'Available' : 'Currently unavailable'}
              </span>
              {product.features.map((f) => (
                <span key={f} className="rounded-sm border border-line px-2.5 py-1 text-xs text-ink-soft">
                  {f}
                </span>
              ))}
            </div>

            <p className="mt-6 text-lg text-ink-soft">{description}</p>

            <h2 className="mt-10 font-sans text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">
              Product specification
            </h2>
            <dl className="mt-3 divide-y divide-line border-y border-line">
              {specs.map(([label, value]) => (
                <div key={label} className="grid grid-cols-[150px_1fr] gap-4 py-3 text-sm sm:grid-cols-[190px_1fr]">
                  <dt className="text-ink-muted">{label}</dt>
                  <dd className={`font-medium text-ink ${label === 'Botanical name' ? 'italic' : ''}`}>{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-xs text-ink-muted">
              Typical values. The Certificate of Analysis supplied with each batch is the governing specification.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <Link href={quoteHref('quote')} className="btn btn-primary">
                Request Quotation
              </Link>
              <Link href={quoteHref('sample')} className="btn btn-outline">
                Request Sample
              </Link>
              <EnquiryToggle name={product.name} category={category.slug} variant="button" className="sm:col-span-2" />
            </div>
            <p className="mt-2 text-xs text-ink-muted">
              Add several products to your enquiry list and request one combined quotation.
            </p>

            <div className="mt-10 grid gap-8 border-t border-line pt-8 sm:grid-cols-2">
              <div>
                <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">
                  Applications
                </h2>
                <ul className="mt-3 space-y-1.5 text-sm text-ink">
                  {applications.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">Packing</h2>
                <p className="mt-3 text-sm text-ink">{product.packaging || SITE.packaging}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section bg-paper">
          <div className="container-site">
            <p className="eyebrow">Related products</p>
            <h2 className="section-heading">More {(product.group || category.title).toLowerCase()}</h2>
            <ul className="mt-10 grid gap-px overflow-hidden rounded-sm border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <li key={p.slug} className="group flex items-start gap-3 bg-white p-5 transition-colors hover:bg-paper">
                  <Link href={`/categories/${category.slug}/${p.slug}`} className="min-w-0 flex-1">
                    <span className="block font-serif text-[17px] font-semibold text-ink group-hover:text-brass-700">
                      {p.name}
                    </span>
                    {p.botanicalName && <span className="block text-sm italic text-ink-muted">{p.botanicalName}</span>}
                  </Link>
                  <EnquiryToggle name={p.name} category={category.slug} />
                </li>
              ))}
            </ul>
            <Link href={`/categories/${category.slug}`} className="link-arrow mt-8">
              All {category.title.toLowerCase()}
            </Link>
          </div>
        </section>
      )}
    </>
  )
}

export const getServerSideProps: GetServerSideProps<Props> = async ({ params, res }) => {
  const notFound = () => {
    // Rendered here rather than with `notFound: true`, which shows a bare page on Cloudflare
    res.statusCode = 404
    return { props: { notFound: true as const } }
  }
  const category = getCategory(String(params?.slug || ''))
  if (!category) return notFound()
  const products = await fetchCategoryProducts(category)
  const product = products.find((p) => p.slug === params?.product)
  if (!product) return notFound()
  const others = products.filter((p) => p.slug !== product.slug)
  const related = [
    ...others.filter((p) => product.group && p.group === product.group),
    ...others.filter((p) => !product.group || p.group !== product.group),
  ].slice(0, 6)
  return { props: { category, product, related } }
}
