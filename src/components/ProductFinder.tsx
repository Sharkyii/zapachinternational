import Link from 'next/link'
import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { clsx } from 'clsx'
import EnquiryToggle from './EnquiryToggle'
import { CATEGORIES } from '@/config/categories'
import type { ProductIndexEntry } from '@/lib/catalogue'

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
const MAX_RESULTS = 60

/** Search across every category, or browse the whole range A–Z. */
export default function ProductFinder({ index }: { index: ProductIndexEntry[] }) {
  const [query, setQuery] = useState('')
  const [letter, setLetter] = useState('')

  const available = useMemo(() => new Set(index.map((p) => p.name.charAt(0).toUpperCase())), [index])
  const categoryTitle = (slug: string) => CATEGORIES.find((c) => c.slug === slug)?.title ?? ''

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q && !letter) return []
    return index
      .filter((p) =>
        q
          ? [p.name, p.botanicalName, p.group].some((v) => v && v.toLowerCase().includes(q))
          : p.name.toUpperCase().startsWith(letter),
      )
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [index, query, letter])

  return (
    <div>
      <label className="relative block">
        <span className="sr-only">Search all products</span>
        <Search size={20} className="absolute left-5 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden />
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setLetter('')
          }}
          placeholder={`Search ${index.length}+ products, e.g. clove, paprika, castor`}
          className="block w-full rounded-full border border-line bg-white py-4 pl-14 pr-6 text-base text-ink shadow-[0_10px_30px_-18px_rgba(20,18,16,0.5)] placeholder:text-ink-muted/80 focus:border-brass-500 focus:outline-none focus:ring-1 focus:ring-brass-500 md:text-lg"
        />
      </label>

      <div className="mt-5 flex flex-wrap justify-center gap-1" role="group" aria-label="Browse A to Z">
        {LETTERS.map((l) => (
          <button
            key={l}
            type="button"
            disabled={!available.has(l)}
            onClick={() => {
              setLetter(letter === l ? '' : l)
              setQuery('')
            }}
            aria-pressed={letter === l}
            className={clsx(
              'h-9 w-9 rounded-full text-sm font-semibold transition-colors disabled:cursor-default disabled:text-ink-muted/40',
              letter === l ? 'bg-brand-900 text-white' : 'text-ink-soft hover:bg-brass-100 hover:text-ink',
            )}
          >
            {l}
          </button>
        ))}
      </div>

      {(query || letter) && (
        <div className="mt-8" aria-live="polite">
          <p className="text-sm text-ink-muted">
            {results.length} result{results.length === 1 ? '' : 's'}
            {results.length > MAX_RESULTS ? `, showing the first ${MAX_RESULTS}` : ''}
          </p>
          <ul className="mt-3 grid gap-px overflow-hidden rounded-sm border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {results.slice(0, MAX_RESULTS).map((p) => (
              <li key={`${p.category}/${p.slug}`} className="group flex items-start gap-3 bg-white p-4 hover:bg-paper">
                <Link href={`/categories/${p.category}/${p.slug}`} className="min-w-0 flex-1">
                  <span className="block font-serif text-base font-semibold text-ink group-hover:text-brass-700">
                    {p.name}
                  </span>
                  <span className="mt-0.5 block text-xs text-ink-muted">
                    {categoryTitle(p.category)}
                    {p.botanicalName && (
                      <>
                        {' · '}
                        <em>{p.botanicalName}</em>
                      </>
                    )}
                  </span>
                </Link>
                <EnquiryToggle name={p.name} category={p.category} />
              </li>
            ))}
          </ul>
          {results.length === 0 && (
            <p className="mt-4 text-ink-soft">
              Not listed? We supply many more products on request.{' '}
              <Link href="/request-quote" className="font-semibold text-brand-800 underline">
                Send an enquiry
              </Link>
            </p>
          )}
        </div>
      )}
    </div>
  )
}
