/**
 * Company facts used across the website.
 * Edit this file to update contact details, certifications, etc.
 * Items marked "CONFIRM" were written from the old website's wording and
 * should be checked by the company before relying on them.
 */

export const SITE = {
  name: 'Zapach International',
  shortName: 'Zapach',
  url: 'https://zapachinternational.com',
  tagline: 'Essential Oils, Oleoresins & Aroma Ingredients',
  businessType: 'Manufacturer, Exporter & Supplier',
  established: 2014,
  leadership: 'Mr. Hardik Kansagara',

  address: {
    line1: 'Gate No. 2, 21/A, GIDC Budasan',
    line2: 'Taluka Kadi, District Mahesana',
    region: 'Gujarat',
    country: 'India',
    postalCode: '', // add PIN code if desired
  },
  mapQuery: 'Zapach International Kadi',

  /** Shown on the site. First number is used for WhatsApp. CONFIRM WhatsApp number. */
  phones: [
    { display: '+91 99782 64123', tel: '+919978264123' },
    { display: '+91 99250 13037', tel: '+919925013037' },
  ],
  whatsapp: '919978264123',
  email: 'zapachinternational@yahoo.com',
  businessHours: 'Monday to Saturday, 9:30 AM to 6:30 PM IST', // CONFIRM

  /** Optional registration details shown in the footer when filled in. */
  gstin: '',
  iec: '',

  /**
   * Certifications and registrations. The certification section only appears
   * when this list has entries, e.g. { name: 'ISO 9001:2015', detail: 'Quality Management System' }
   */
  certifications: [] as { name: string; detail?: string }[],

  /** Export destinations. Shown on the site only when filled in, e.g. ['United States', 'UAE'] */
  exportMarkets: [] as string[],

  /** Product prices from the Google Sheet are hidden; buyers see "Price on request". */
  showPrices: false,

  /** CONFIRM: documents the company can provide on request. */
  documents: [
    'Certificate of Analysis (COA)',
    'Material Safety Data Sheet (MSDS / SDS)',
    'Technical Specification Sheet',
    'GC-MS Report (where applicable)',
  ],

  /** CONFIRM: packaging statement. */
  packaging:
    'Packed to buyer specification, from sample quantities to bulk containers. Private labelling is available on request.',

  social: {
    linkedin: '',
    instagram: '',
    facebook: '',
  },
}

export const whatsappLink = (text?: string) =>
  `https://wa.me/${SITE.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`

export const fullAddress = () =>
  [
    SITE.address.line1,
    SITE.address.line2,
    `${SITE.address.region}${SITE.address.postalCode ? ' ' + SITE.address.postalCode : ''}`,
    SITE.address.country,
  ].join(', ')

export const yearsInBusiness = () => new Date().getFullYear() - SITE.established
