import Link from 'next/link'
import { MapPin } from 'lucide-react'
import { SITE, fullAddress } from '@/config/site'
import { CATEGORIES } from '@/config/categories'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="bg-brand-950 text-brand-100">
      <div className="container-site grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.1fr]">
        <div>
          <div className="flex items-center gap-3">
            <img src="/images/logo-mark.png" alt="" width={60} height={36} className="h-8 w-auto" />
            <span className="font-serif text-base font-semibold uppercase tracking-[0.14em] text-white">
              {SITE.name}
            </span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-brand-200">
            {SITE.businessType} of essential oils, oleoresins, flavours, fragrances, carrier oils and natural powders.
            Serving industry since {SITE.established}.
          </p>
        </div>

        <div>
          <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-brass-300">Products</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {CATEGORIES.map((c) => (
              <li key={c.slug}>
                <Link href={`/categories/${c.slug}`} className="text-brand-100 hover:text-white">
                  {c.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-brass-300">Company</h2>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <Link href="/about-us" className="text-brand-100 hover:text-white">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/quality" className="text-brand-100 hover:text-white">
                Quality &amp; Documentation
              </Link>
            </li>
            <li>
              <Link href="/products" className="text-brand-100 hover:text-white">
                Product Range
              </Link>
            </li>
            <li>
              <Link href="/request-quote" className="text-brand-100 hover:text-white">
                Request a Quote
              </Link>
            </li>
            <li>
              <Link href="/contact-us" className="text-brand-100 hover:text-white">
                Contact Us
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-brass-300">Enquiries</h2>
          <p className="mt-4 flex gap-2.5 text-sm text-brand-200">
            <MapPin size={16} className="mt-0.5 shrink-0 text-brass-500" aria-hidden />
            <span>{fullAddress()}</span>
          </p>
          <div className="mt-5 flex flex-col gap-2.5 text-sm">
            <Link href="/contact-us" className="font-semibold text-brass-300 hover:text-white">
              Phone, Email &amp; Contact Details →
            </Link>
            <Link href="/request-quote" className="text-brand-100 hover:text-white">
              Send an Email Enquiry →
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-site flex flex-col gap-2 py-5 pb-24 text-xs text-brand-200 sm:pb-6 sm:pr-52 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {SITE.name}. All rights reserved.
          </p>
          <p className="flex flex-wrap gap-x-5 gap-y-1">
            {SITE.gstin && <span>GSTIN: {SITE.gstin}</span>}
            {SITE.iec && <span>IEC: {SITE.iec}</span>}
            <a href="/sitemap.xml" className="hover:text-white">
              Sitemap
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
