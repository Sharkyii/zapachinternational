import Link from 'next/link'
import { useState } from 'react'
import { Product } from '../types'
import { CategoryInfo } from '@/config/categories'
import { SITE } from '@/config/site'
import CategoryVisual from './CategoryVisual'

export const formatPrice = (p: Product) =>
  SITE.showPrices && p.price > 0
    ? `${p.currency === 'INR' ? '₹' : p.currency + ' '}${p.price.toLocaleString('en-IN')} / ${p.unit}`
    : 'Price on request'

export default function ProductCard({ product, category }: { product: Product; category: CategoryInfo }) {
  const [imageFailed, setImageFailed] = useState(false)
  const href = `/categories/${category.slug}/${product.slug}`
  const hasImage = Boolean(product.imageUrl) && !imageFailed

  const specs = [
    ['CAS No.', product.casNo],
    ['Purity', product.purity],
    ['Shelf life', product.shelfLife],
  ].filter(([, v]) => v)

  return (
    <article className="card group flex flex-col overflow-hidden transition-shadow hover:shadow-[0_8px_30px_rgba(29,26,23,0.08)]">
      <Link href={href} className="relative block aspect-[4/3] overflow-hidden bg-brand-50" tabIndex={-1} aria-hidden>
        {hasImage ? (
          <img
            src={product.imageUrl}
            alt=""
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="img-zoom h-full w-full object-cover"
          />
        ) : (
          <CategoryVisual slug={category.slug} hideLabel tile />
        )}
        <span
          className={`absolute left-3 top-3 rounded-sm px-2 py-1 text-[11px] font-semibold uppercase tracking-wider ${
            product.available ? 'bg-white/95 text-brand-800' : 'bg-ink/80 text-white'
          }`}
        >
          {product.available ? 'Available' : 'Currently unavailable'}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brass-700">
          {product.productType || category.title}
        </p>
        <h3 className="mt-2 text-xl">
          <Link href={href} className="hover:text-brand-700">
            {product.name}
          </Link>
        </h3>
        {product.botanicalName && <p className="mt-1 text-sm italic text-ink-muted">{product.botanicalName}</p>}

        {specs.length > 0 && (
          <dl className="mt-4 grid grid-cols-3 gap-3 border-y border-line py-3 text-xs">
            {specs.map(([label, value]) => (
              <div key={label}>
                <dt className="text-ink-muted">{label}</dt>
                <dd className="mt-0.5 font-medium text-ink">{value}</dd>
              </div>
            ))}
          </dl>
        )}

        <p className="mt-4 text-sm font-semibold text-brand-800">{formatPrice(product)}</p>

        <div className="mt-auto flex items-center gap-3 pt-5">
          <Link href={href} className="btn btn-outline flex-1 px-3 py-2.5">
            Specifications
          </Link>
          <Link
            href={`/request-quote?category=${category.slug}&product=${encodeURIComponent(product.name)}`}
            className="btn btn-primary flex-1 px-3 py-2.5"
          >
            Request Quote
          </Link>
        </div>
      </div>
    </article>
  )
}
