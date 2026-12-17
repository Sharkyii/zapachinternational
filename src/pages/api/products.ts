import type { NextApiRequest, NextApiResponse } from 'next'
import { fetchCategoryProducts } from '../../utils/googleSheets'
import { getCategory } from '../../config/categories'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ error: 'Method not allowed' })
  }
  const category = typeof req.query.category === 'string' ? getCategory(req.query.category) : undefined
  if (!category) return res.status(400).json({ error: 'Valid category parameter is required' })

  const products = await fetchCategoryProducts(category)
  res.setHeader('Cache-Control', 'public, max-age=300')
  return res.status(200).json(products)
}
