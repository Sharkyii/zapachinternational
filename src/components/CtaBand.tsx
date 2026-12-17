import Link from 'next/link'
import { Mail } from 'lucide-react'
import Reveal from './Reveal'

interface CtaBandProps {
  title?: string
  text?: string
}

export default function CtaBand({
  title = 'Require a quotation, sample or technical documents?',
  text = 'Share your product, quantity and destination. Our team will respond with pricing, availability and documentation.',
}: CtaBandProps) {
  return (
    <section className="border-t border-line bg-brand-900 py-14 text-white md:py-16">
      <div className="container-site">
        <Reveal className="flex flex-col gap-6 border-l-2 border-brass-500 pl-6 lg:flex-row lg:items-center lg:justify-between lg:pl-8">
          <div className="max-w-2xl">
            <h2 className="text-white" style={{ fontSize: 'clamp(1.5rem, 1.2rem + 1.2vw, 2.1rem)' }}>
              {title}
            </h2>
            <p className="mt-2.5 text-sm text-brand-100/90 md:text-base">{text}</p>
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            <Link href="/request-quote" className="btn btn-accent">
              <Mail size={16} aria-hidden /> Email Enquiry / Quote
            </Link>
            <Link href="/contact-us" className="btn btn-outline-light">
              Contact Us
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
