import Link from 'next/link'
import { useMemo, useState } from 'react'
import { ArrowUpRight, Search, Star, X } from 'lucide-react'
import { clsx } from 'clsx'
import EnquiryToggle from './EnquiryToggle'
import Reveal from './Reveal'
import type { CategoryInfo } from '@/config/categories'
import type { Product } from '@/types'

const meta = (p: Product) =>
  [p.plantPart, p.extractionMethod, ...p.specs.slice(0, 1).map(([, v]) => v)].filter(Boolean).join(' · ')

/** Searchable, grouped list of product names (no prices), with an "add to enquiry list" control on each. */
export default function ProductList({ products, category }: { products: Product[]; category: CategoryInfo }) {
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState('all')

  const groups = useMemo(() => {
    const order: string[] = []
    products.forEach((p) => {
      const g = p.group || 'Products'
      if (!order.includes(g)) order.push(g)
    })
    return order
  }, [products])

  const popular = useMemo(() => products.filter((p) => p.popular).slice(0, 12), [products])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return products.filter(
      (p) =>
        (group === 'all' || (p.group || 'Products') === group) &&
        (!q || [p.name, p.botanicalName, p.casNo, p.group, p.plantPart].some((v) => v && v.toLowerCase().includes(q))),
    )
  }, [products, query, group])

  const grouped = groups
    .map((g) => ({ name: g, items: filtered.filter((p) => (p.group || 'Products') === g) }))
    .filter((g) => g.items.length > 0)

  const showGroupHeadings = groups.length > 1

  return (
    <div>
      {/* Toolbar */}
      <div className="sticky top-[72px] z-20 -mx-5 border-b border-line bg-paper/95 px-5 py-4 backdrop-blur sm:-mx-6 sm:px-6 md:top-[112px] md:-mx-8 md:px-8 2xl:-mx-10 2xl:px-10">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <label className="relative block lg:w-96">
            <span className="sr-only">Search {category.title.toLowerCase()}</span>
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, botanical name or CAS no."
              className="field-input rounded-full pl-10"
            />
          </label>
          {showGroupHeadings && (
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:flex-wrap lg:justify-end lg:overflow-visible lg:pb-0">
              {['all', ...groups].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGroup(g)}
                  aria-pressed={group === g}
                  className={clsx(
                    'shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-colors',
                    group === g
                      ? 'border-brand-900 bg-brand-900 text-white'
                      : 'border-line bg-white text-ink-soft hover:border-brass-500 hover:text-ink',
                  )}
                >
                  {g === 'all' ? `All (${products.length})` : g}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Most requested */}
      {popular.length > 0 && !query && group === 'all' && (
        <Reveal className="mt-10">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-brass-700">
            <Star size={14} aria-hidden className="fill-clove-600 text-clove-600" /> Most requested
          </p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {popular.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/categories/${category.slug}/${p.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-brass-300 bg-white px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-brass-500 hover:bg-brass-100"
                >
                  {p.name}
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
      )}

      {/* Grouped list */}
      <div className="mt-10 space-y-12">
        {grouped.map((g) => (
          <section key={g.name} aria-label={g.name}>
            {showGroupHeadings && (
              <div className="mb-4 flex items-baseline justify-between gap-4 border-b border-ink/10 pb-3">
                <h2 className="text-2xl">{g.name}</h2>
                <span className="shrink-0 text-xs uppercase tracking-[0.14em] text-ink-muted">
                  {g.items.length} product{g.items.length === 1 ? '' : 's'}
                </span>
              </div>
            )}
            <ul className="grid gap-px overflow-hidden rounded-sm border border-line bg-line sm:grid-cols-2 xl:grid-cols-3">
              {g.items.map((p) => (
                <li
                  key={p.slug}
                  className="group relative flex items-start gap-3 bg-white p-5 transition-colors hover:bg-paper"
                >
                  <span
                    className="absolute inset-y-0 left-0 w-0.5 origin-top scale-y-0 bg-brass-500 transition-transform duration-300 group-hover:scale-y-100"
                    aria-hidden
                  />
                  <Link href={`/categories/${category.slug}/${p.slug}`} className="min-w-0 flex-1">
                    <span className="flex items-start gap-1.5 font-serif text-[17px] font-semibold leading-snug text-ink transition-colors group-hover:text-brass-700">
                      {p.name}
                      <ArrowUpRight
                        size={15}
                        className="mt-1 shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
                        aria-hidden
                      />
                    </span>
                    {p.botanicalName && (
                      <span className="mt-0.5 block text-sm italic text-ink-muted">{p.botanicalName}</span>
                    )}
                    {meta(p) && <span className="mt-1.5 block text-xs text-ink-muted">{meta(p)}</span>}
                  </Link>
                  <EnquiryToggle name={p.name} category={category.slug} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="py-16 text-center">
          <p className="text-ink-soft">No products match “{query}”.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setGroup('all')
            }}
            className="link-arrow mt-4"
          >
            <X size={14} aria-hidden /> Clear search
          </button>
          <p className="mt-6 text-sm text-ink-muted">
            Not listed? We supply many more products on request.{' '}
            <Link href={`/request-quote?category=${category.slug}`} className="font-semibold text-brand-800 underline">
              Send an enquiry
            </Link>
          </p>
        </div>
      )}
    </div>
  )
}
