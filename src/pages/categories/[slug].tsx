import Link from 'next/link'
import type { GetServerSideProps } from 'next'
import { FileText } from 'lucide-react'
import Seo, { breadcrumbJsonLd } from '@/components/Seo'
import NotFoundContent from '@/components/NotFoundContent'
import PageHeader from '@/components/PageHeader'
import ProductList from '@/components/ProductList'
import CtaBand from '@/components/CtaBand'
import CategoryVisual from '@/components/CategoryVisual'
import Photo from '@/components/Photo'
import WhatsAppIcon from '@/components/WhatsAppIcon'
import { CATEGORIES, CategoryInfo, getCategory } from '@/config/categories'
import { groupPhoto } from '@/config/groupPhotos'
import { SITE, whatsappLink } from '@/config/site'
import { fetchCategoryProducts } from '@/utils/googleSheets'
import type { Product } from '@/types'

type Props = { notFound: true } | { notFound?: false; category: CategoryInfo; products: Product[] }

export default function CategoryPage(props: Props) {
  if (props.notFound) return <NotFoundContent />
  return <CategoryView category={props.category} products={props.products} />
}

function CategoryView({ category, products }: { category: CategoryInfo; products: Product[] }) {
  return (
    <>
      <Seo
        title={category.title}
        description={`${category.title} manufacturer and exporter in Gujarat, India: ${products
          .slice(0, 6)
          .map((p) => p.name)
          .join(', ')}${products.length > 6 ? ' and more' : ''}. Specifications, samples and quotations on request.`}
        jsonLd={breadcrumbJsonLd([
          { name: 'Products', path: '/products' },
          { name: category.title, path: `/categories/${category.slug}` },
        ])}
      />
      <PageHeader
        eyebrow="Product range"
        title={category.title}
        intro={category.description}
        breadcrumbs={[{ name: 'Products', href: '/products' }, { name: category.title }]}
        photo={category.photo}
      />

      <GroupTiles category={category} products={products} />

      <section className="bg-paper pb-16 pt-6 md:pb-24">
        <div className="container-site">
          {products.length > 0 ? (
            <ProductList products={products} category={category} />
          ) : (
            <div className="card mx-auto max-w-3xl p-8 text-center md:p-12">
              <FileText size={36} strokeWidth={1.5} className="mx-auto text-brass-600" aria-hidden />
              <h2 className="mt-4 text-2xl">Product list available on request</h2>
              <p className="mx-auto mt-3 max-w-xl text-ink-soft">
                Our online catalogue of {category.title.toLowerCase()} is being updated. Please contact us for the
                complete product list with specifications and current prices.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Link href={`/request-quote?category=${category.slug}&type=documents`} className="btn btn-primary">
                  Request Product List
                </Link>
                <Link href="/contact-us" className="btn btn-outline">
                  Contact Us
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container-site grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="eyebrow">Applications</p>
            <h2 className="section-heading">Where our {category.title.toLowerCase()} are used</h2>
          </div>
          <ul className="grid gap-px overflow-hidden rounded-sm border border-line bg-line sm:grid-cols-2">
            {category.applications.map((a) => (
              <li key={a} className="bg-white px-6 py-5 font-medium text-ink">
                {a}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-line py-12">
        <div className="container-site">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">Other categories</p>
          <div className="mt-4 flex flex-wrap gap-3">
            {CATEGORIES.filter((c) => c.slug !== category.slug).map((c) => (
              <Link key={c.slug} href={`/categories/${c.slug}`} className="btn btn-outline px-4 py-2">
                {c.title}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  )
}

/** Photo tiles for the product groups of a category; selecting one scrolls to that group in the list below. */
function GroupTiles({ category, products }: { category: CategoryInfo; products: Product[] }) {
  const groups: { name: string; count: number }[] = []
  products.forEach((p) => {
    const name = p.group || 'Products'
    const entry = groups.find((g) => g.name === name)
    if (entry) entry.count += 1
    else groups.push({ name, count: 1 })
  })
  if (groups.length < 2) return null

  const jump = (name: string) => {
    const target = document.querySelector(`section[aria-label="${CSS.escape(name)}"]`)
    if (!target) return
    // Leave room for the fixed site header and the sticky search bar
    const top = target.getBoundingClientRect().top + window.scrollY - 200
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' })
  }

  return (
    <section className="bg-paper pt-10 md:pt-14">
      <div className="container-site">
        <p className="eyebrow">In this range</p>
        <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {groups.map((g) => {
            const photo = groupPhoto(g.name) ?? category.photo
            return (
              <li key={g.name}>
                <button
                  type="button"
                  onClick={() => jump(g.name)}
                  className="group relative block aspect-[4/3] w-full overflow-hidden rounded-sm text-left"
                >
                  {photo ? (
                    <Photo
                      name={photo}
                      decorative
                      sizes="(min-width: 1280px) 18vw, (min-width: 1024px) 23vw, (min-width: 640px) 31vw, 48vw"
                      className="img-zoom h-full w-full"
                    />
                  ) : (
                    <CategoryVisual slug={category.slug} hideLabel tile />
                  )}
                  <span
                    aria-hidden
                    className="absolute inset-0 bg-gradient-to-t from-brand-950/90 via-brand-950/30 to-transparent"
                  />
                  <span className="absolute inset-x-0 bottom-0 p-3 md:p-4">
                    <span className="block font-serif text-base font-semibold leading-tight text-white md:text-lg">
                      {g.name}
                    </span>
                    <span className="mt-1 block text-[11px] uppercase tracking-[0.14em] text-white/75">
                      {g.count} product{g.count === 1 ? '' : 's'}
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

export const getServerSideProps: GetServerSideProps<Props> = async ({ params, res }) => {
  const category = getCategory(String(params?.slug || ''))
  if (!category) {
    // Rendered here rather than with `notFound: true`, which shows a bare page on Cloudflare
    res.statusCode = 404
    return { props: { notFound: true } }
  }
  const products = await fetchCategoryProducts(category)
  return { props: { category, products } }
}
