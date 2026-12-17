import Link from 'next/link'
import Seo from '@/components/Seo'

export default function NotFoundContent() {
  return (
    <>
      <Seo title="Page not found" description="The page you requested could not be found." noindex />
      <section className="section">
        <div className="container-site max-w-2xl text-center">
          <p className="eyebrow justify-center">Error 404</p>
          <h1 className="mt-4 text-4xl">Page not found</h1>
          <p className="mt-4 text-ink-soft">The page you requested may have been moved or is no longer available.</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/products" className="btn btn-primary">
              View Products
            </Link>
            <Link href="/contact-us" className="btn btn-outline">
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
