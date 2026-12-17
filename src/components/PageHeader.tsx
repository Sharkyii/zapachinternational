import Link from 'next/link'
import type { CSSProperties } from 'react'
import { ChevronRight } from 'lucide-react'
import Photo from './Photo'
import type { PhotoName } from '@/config/photos'

interface PageHeaderProps {
  title: string
  intro?: string
  eyebrow?: string
  breadcrumbs?: { name: string; href?: string }[]
  /** Background photograph */
  photo?: PhotoName
}

const delay = (ms: number) => ({ '--rise-delay': `${ms}ms` }) as CSSProperties

/** Banner at the top of every inner page. */
export default function PageHeader({ title, intro, eyebrow, breadcrumbs, photo }: PageHeaderProps) {
  return (
    <section className="relative isolate overflow-hidden bg-brand-900 text-white">
      {photo ? (
        <div className="absolute inset-0 -z-10" aria-hidden>
          <Photo name={photo} decorative priority sizes="100vw" className="settle h-full w-full" />
          <div className="absolute inset-0 bg-brand-950/75 md:bg-transparent md:bg-gradient-to-r md:from-brand-950/95 md:via-brand-950/80 md:to-brand-950/35" />
        </div>
      ) : (
        <div
          aria-hidden
          className="absolute inset-0 -z-10 opacity-[0.07]"
          style={{
            backgroundImage: 'repeating-linear-gradient(135deg, #ffffff 0 1px, transparent 1px 22px)',
          }}
        />
      )}
      <div className="container-site relative py-14 md:py-24 3xl:py-28">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="rise mb-6" style={delay(0)}>
            <ol className="flex flex-wrap items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-brand-200">
              <li>
                <Link href="/" className="hover:text-white">
                  Home
                </Link>
              </li>
              {breadcrumbs.map((b) => (
                <li key={b.name} className="flex min-w-0 items-center gap-1.5">
                  <ChevronRight size={12} aria-hidden className="shrink-0 text-brass-500" />
                  {b.href ? (
                    <Link href={b.href} className="hover:text-white">
                      {b.name}
                    </Link>
                  ) : (
                    <span aria-current="page" className="truncate text-white">
                      {b.name}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}
        {eyebrow && (
          <p className="eyebrow eyebrow-light rise" style={delay(80)}>
            {eyebrow}
          </p>
        )}
        <h1 className="page-heading rise mt-3 max-w-4xl break-words text-white" style={delay(160)}>
          {title}
        </h1>
        {intro && (
          <p className="lead rise mt-5 max-w-2xl text-brand-100/90" style={delay(260)}>
            {intro}
          </p>
        )}
      </div>
      <div className="h-1 bg-brass-500" />
    </section>
  )
}
