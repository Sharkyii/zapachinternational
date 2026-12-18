import type { NextApiRequest, NextApiResponse } from 'next'
import { processLead } from '../../lib/inquiry'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const result = await processLead(req.body)
    if (!result.ok) return res.status(result.status).json({ error: result.error })
    return res
      .status(200)
      .json({ success: true, reference: result.reference, confirmationSent: result.confirmationSent })
  } catch (error) {
    console.error('Error processing enquiry:', error)
    return res.status(500).json({ error: 'an unexpected error occurred' })
  }
}
