import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { clsx } from 'clsx'
import { ArrowRight, ChevronDown, Menu, X } from 'lucide-react'
import Photo from './Photo'
import { CATEGORIES } from '@/config/categories'
import { SITE } from '@/config/site'

const NAVIGATION = [
  { name: 'Home', href: '/' },
  { name: 'About Us', href: '/about-us' },
  { name: 'Products', href: '/products' },
  { name: 'Quality', href: '/quality' },
  { name: 'Contact Us', href: '/contact-us' },
]

export default function Header() {
  const router = useRouter()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const close = () => setIsMenuOpen(false)
    router.events.on('routeChangeStart', close)
    return () => router.events.off('routeChangeStart', close)
  }, [router.events])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const isActive = (href: string) =>
    href === '/'
      ? router.pathname === '/'
      : router.pathname.startsWith(href) || (href === '/products' && router.pathname.startsWith('/categories'))

  return (
    <header className="sticky top-0 z-40">
      <div
        className={clsx(
          'border-b bg-white/95 backdrop-blur transition-shadow duration-300 supports-[backdrop-filter]:bg-white/85',
          scrolled ? 'border-transparent shadow-[0_6px_24px_-12px_rgba(20,18,16,0.28)]' : 'border-line',
        )}
      >
        <div className="container-site flex h-[72px] items-center justify-between gap-6">
          <Link href="/" className="flex min-w-0 items-center gap-2.5 sm:gap-3" aria-label={`${SITE.name}, home`}>
            <img
              src="/images/logo-mark-dark.png"
              alt=""
              width={60}
              height={36}
              className="h-7 w-auto shrink-0 sm:h-9"
            />
            <span className="min-w-0 leading-none">
              <span className="block whitespace-nowrap font-serif text-[14px] font-semibold uppercase tracking-[0.08em] text-ink sm:text-lg sm:tracking-[0.14em]">
                {SITE.name}
              </span>
              <span className="mt-1 hidden text-[10px] uppercase tracking-[0.18em] text-brass-700 sm:block">
                {SITE.tagline}
              </span>
            </span>
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
            {NAVIGATION.map((item) =>
              item.href === '/products' ? (
                <div key={item.href} className="group relative">
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? 'page' : undefined}
                    className={clsx(
                      'relative inline-flex items-center gap-1 py-2 text-[14px] font-medium tracking-wide transition-colors',
                      isActive(item.href) ? 'text-ink' : 'text-ink-soft hover:text-ink',
                    )}
                  >
                    {item.name}
                    <ChevronDown
                      size={14}
                      className="transition-transform duration-300 group-hover:rotate-180"
                      aria-hidden
                    />
                    <span
                      className={clsx(
                        'absolute -bottom-0.5 left-0 h-px bg-brass-500 transition-all',
                        isActive(item.href) ? 'w-full' : 'w-0 group-hover:w-full',
                      )}
                    />
                  </Link>

                  <div className="invisible absolute left-1/2 top-full z-50 w-[640px] -translate-x-1/2 translate-y-2 pt-4 opacity-0 transition-all duration-200 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                    <div className="overflow-hidden rounded-sm border border-line bg-white shadow-xl">
                      <div className="grid grid-cols-3 gap-px bg-line">
                        {CATEGORIES.map((c) => (
                          <Link
                            key={c.slug}
                            href={`/categories/${c.slug}`}
                            className="group/item flex items-center gap-3 bg-white p-4 transition-colors hover:bg-paper"
                          >
                            <span className="h-11 w-11 shrink-0 overflow-hidden rounded-sm bg-brand-100">
                              {c.photo && (
                                <Photo name={c.photo} decorative sizes="44px" className="h-full w-full" />
                              )}
                            </span>
                            <span className="min-w-0">
                              <span className="block font-serif text-[14px] font-semibold text-ink">{c.title}</span>
                              <span className="block truncate text-xs text-ink-muted">{c.summary}</span>
                            </span>
                          </Link>
                        ))}
                      </div>
                      <div className="flex items-center justify-between bg-brand-950 px-5 py-3 text-xs">
                        <span className="text-brand-100">Specifications, samples &amp; documents on request.</span>
                        <Link
                          href="/products"
                          className="inline-flex items-center gap-1 font-semibold text-brass-300 hover:text-white"
                        >
                          All products <ArrowRight size={13} aria-hidden />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive(item.href) ? 'page' : undefined}
                  className={clsx(
                    'relative py-2 text-[14px] font-medium tracking-wide transition-colors',
                    isActive(item.href) ? 'text-ink' : 'text-ink-soft hover:text-ink',
                  )}
                >
                  {item.name}
                  <span
                    className={clsx(
                      'absolute -bottom-0.5 left-0 h-px bg-brass-500 transition-all',
                      isActive(item.href) ? 'w-full' : 'w-0 hover:w-full',
                    )}
                  />
                </Link>
              ),
            )}
            <Link href="/request-quote" className="btn btn-primary px-5 py-2.5">
              Request Quote
            </Link>
          </nav>

          <button
            type="button"
            className="-mr-2 shrink-0 p-2 text-ink lg:hidden"
            onClick={() => setIsMenuOpen((open) => !open)}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {isMenuOpen && (
          <nav
            id="mobile-menu"
            aria-label="Main"
            className="max-h-[calc(100svh-72px)] overflow-y-auto border-t border-line bg-white lg:hidden"
          >
            <div className="container-site flex flex-col py-3">
              {NAVIGATION.map((item) => (
                <div key={item.href} className="border-b border-line">
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? 'page' : undefined}
                    className={clsx(
                      'block py-3.5 text-[15px] font-medium',
                      isActive(item.href) ? 'text-brass-700' : 'text-ink',
                    )}
                  >
                    {item.name}
                  </Link>
                  {item.href === '/products' && (
                    <ul className="grid grid-cols-2 gap-x-4 gap-y-1 pb-4 pl-3">
                      {CATEGORIES.map((c) => (
                        <li key={c.slug}>
                          <Link href={`/categories/${c.slug}`} className="block py-1.5 text-sm text-ink-soft">
                            {c.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
              <Link href="/request-quote" className="btn btn-primary my-4">
                Request Quote
              </Link>
            </div>
          </nav>
        )}
      </div>
    </header>
  )
}
