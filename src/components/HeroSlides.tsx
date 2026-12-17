import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { clsx } from 'clsx'
import Photo from './Photo'
import type { PhotoName } from '@/config/photos'

export interface HeroSlide {
  photo: PhotoName
  label: string
}

const INTERVAL = 7000

/**
 * Full-height hero with cross-fading photographs that slowly pan and zoom.
 * Only the first photograph loads with the page; the rest load once it is ready.
 */
export default function HeroSlides({ slides, children }: { slides: HeroSlide[]; children: ReactNode }) {
  const [active, setActive] = useState(0)
  const [showAll, setShowAll] = useState(false)
  const [autoplay, setAutoplay] = useState(true)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setAutoplay(!reduce)
    // Load the remaining photographs after the page has finished loading
    const load = () => setShowAll(true)
    if (document.readyState === 'complete') {
      const t = setTimeout(load, 300)
      return () => clearTimeout(t)
    }
    window.addEventListener('load', load, { once: true })
    return () => window.removeEventListener('load', load)
  }, [])

  useEffect(() => {
    if (!autoplay || !showAll) return
    const t = setTimeout(() => {
      if (!document.hidden) setActive((i) => (i + 1) % slides.length)
    }, INTERVAL)
    return () => clearTimeout(t)
  }, [active, autoplay, showAll, slides.length])

  return (
    <section className="relative isolate flex min-h-[calc(100svh-72px)] flex-col overflow-hidden bg-brand-950 text-white md:min-h-[calc(100svh-112px)]">
      <div className="absolute inset-0 -z-10" aria-hidden>
        {slides.map((slide, i) =>
          i === 0 || showAll ? (
            <div
              key={slide.photo}
              className={clsx(
                'absolute inset-0 transition-opacity duration-[1800ms] ease-in-out',
                i === active ? 'opacity-100' : 'opacity-0',
              )}
            >
              <Photo
                name={slide.photo}
                decorative
                priority={i === 0}
                sizes="100vw"
                className="kenburns h-full w-full"
                style={{ animationDelay: `${-i * 5}s` }}
              />
            </div>
          ) : null,
        )}
        {/* Darken the photographs so the text stays readable on every screen size */}
        <div className="absolute inset-0 bg-brand-950/70 md:bg-transparent md:bg-gradient-to-r md:from-brand-950/95 md:via-brand-950/75 md:to-brand-950/20" />
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-brand-950/90 to-transparent" />
      </div>

      <div className="container-site flex flex-1 items-center py-16 md:py-24">{children}</div>

      {/* Slide captions with progress */}
      <div className="container-site relative pb-6 md:pb-10">
        {/* Right padding keeps the floating WhatsApp and chat buttons clear of the captions */}
        <div className="grid grid-cols-4 gap-3 pr-14 sm:gap-6 sm:pr-16 2xl:pr-0">
          {slides.map((slide, i) => (
            <button
              key={slide.photo}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show photograph ${i + 1}: ${slide.label}`}
              aria-current={i === active}
              className="group py-3 text-left"
            >
              <span className="relative block h-px overflow-hidden bg-white/25">
                {i === active && (
                  <span
                    key={active}
                    className={clsx('absolute inset-0 bg-brass-300', showAll && autoplay ? 'progress-fill' : '')}
                    style={{ '--progress-duration': `${INTERVAL}ms` } as CSSProperties}
                  />
                )}
              </span>
              <span
                className={clsx(
                  'mt-3 flex items-baseline gap-2 text-[11px] uppercase tracking-[0.16em] transition-colors sm:text-xs',
                  i === active ? 'text-white' : 'text-white/50 group-hover:text-white/80',
                )}
              >
                <span className="font-semibold text-brass-300">{String(i + 1).padStart(2, '0')}</span>
                <span className="hidden truncate md:inline">{slide.label}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
