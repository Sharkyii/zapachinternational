import Head from 'next/head'
import { useRouter } from 'next/router'
import { SITE } from '@/config/site'

interface SeoProps {
  /** Page title without the company name; omit for the home page */
  title?: string
  description: string
  image?: string
  jsonLd?: Record<string, unknown> | Record<string, unknown>[]
  noindex?: boolean
}

export default function Seo({ title, description, image, jsonLd, noindex }: SeoProps) {
  const router = useRouter()
  const path = router.asPath.split(/[?#]/)[0]
  const url = SITE.url + (path === '/' ? '' : path)
  const fullTitle = title ? `${title} | ${SITE.name}` : `${SITE.name} | ${SITE.tagline}`
  const ogImage = image || `${SITE.url}/images/og-image.png`

  return (
    <Head>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      {noindex && <meta name="robots" content="noindex" />}

      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE.name} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={ogImage} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />

      {jsonLd && (
        <script
          type="application/ld+json"
          // JSON-LD built from our own data; escape "<" so it can't close the tag
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />
      )}
    </Head>
  )
}

export const organizationJsonLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: SITE.name,
  url: SITE.url,
  logo: `${SITE.url}/icon-512.png`,
  foundingDate: String(SITE.established),
  email: SITE.email,
  telephone: SITE.phones[0]?.tel,
  address: {
    '@type': 'PostalAddress',
    streetAddress: SITE.address.line1,
    addressLocality: 'Kadi',
    addressRegion: SITE.address.region,
    postalCode: SITE.address.postalCode || undefined,
    addressCountry: 'IN',
  },
  contactPoint: SITE.phones.map((p) => ({
    '@type': 'ContactPoint',
    telephone: p.tel,
    contactType: 'sales',
    areaServed: 'Worldwide',
    availableLanguage: ['English', 'Hindi', 'Gujarati'],
  })),
})

export const breadcrumbJsonLd = (items: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: item.name,
    item: SITE.url + item.path,
  })),
})
