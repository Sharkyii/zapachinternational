import type { GetServerSideProps } from 'next'
import { SITE } from '@/config/site'
import { CATEGORIES } from '@/config/categories'
import { fetchAllProducts } from '@/utils/googleSheets'

const STATIC_PATHS = ['', '/about-us', '/products', '/quality', '/request-quote', '/contact-us']

const escapeXml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const paths = [...STATIC_PATHS, ...CATEGORIES.map((c) => `/categories/${c.slug}`)]
  const lists = await fetchAllProducts()
  for (const { category, products } of lists) {
    for (const p of products) paths.push(`/categories/${category.slug}/${p.slug}`)
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${escapeXml(SITE.url + p)}</loc></url>`).join('\n')}
</urlset>`

  res.setHeader('Content-Type', 'application/xml; charset=utf-8')
  res.setHeader('Cache-Control', 'public, max-age=3600')
  res.write(xml)
  res.end()
  return { props: {} }
}

export default function Sitemap() {
  return null
}
