import { ArrowUpRight, Globe } from 'lucide-react'
import { SITE } from '@/config/site'

const GROUP_COMPANIES = [
  {
    name: 'Zapach International',
    url: 'https://zapachinternational.com',
    location: 'Kadi, Gujarat · Est. 2014',
    focus: 'Full aroma & botanical range: essential oils, spice oleoresins, flavours, fragrances, carrier oils & natural powders.',
  },
  {
    name: 'Green Herbal Extracts',
    url: 'https://greenherbalextracts.com',
    location: 'Kadi, Gujarat',
    focus: 'Steam-distilled essential oils, concentrated spice oleoresins & botanical herbal extracts for food, pharma & personal care.',
  },
  {
    name: 'Shree Gayatri Spice & Herbal Products',
    url: 'https://shreegayatrispice.com',
    location: 'Chhatral, Gujarat · Est. 2002',
    focus: 'Specialised spice seed essential oils (Cumin, Dill, Fennel & Ajwain), spice oleoresins & herbal products.',
  },
]

export default function GroupCompanies() {
  return (
    <section className="border-t border-line bg-paper py-12 md:py-14">
      <div className="container-site">
        <div className="flex flex-col justify-between gap-2 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Group Companies</p>
            <h2 className="mt-2 font-serif text-2xl text-ink md:text-3xl">Our specialist websites</h2>
          </div>
          <p className="max-w-md text-sm text-ink-soft">
            Each company website serves a dedicated product portfolio across our Gujarat manufacturing group.
          </p>
        </div>

        <div className="mt-7 grid gap-4 md:grid-cols-3">
          {GROUP_COMPANIES.map((company) => {
            const isCurrent = company.url === SITE.url
            const host = company.url.replace(/^https?:\/\//, '')
            return (
              <div
                key={company.url}
                className={`flex flex-col justify-between rounded-sm border p-5 transition-colors ${
                  isCurrent ? 'border-brass-500 bg-white shadow-sm' : 'border-line bg-white hover:border-brand-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                      {company.location}
                    </span>
                    {isCurrent && (
                      <span className="rounded-sm bg-brass-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-brass-700">
                        This site
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2.5 font-serif text-lg text-ink">{company.name}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">{company.focus}</p>
                </div>

                <div className="mt-4 border-t border-line pt-3">
                  {isCurrent ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brass-700">
                      <Globe size={13} aria-hidden /> {host}
                    </span>
                  ) : (
                    <a
                      href={company.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-800 hover:text-brass-700"
                    >
                      Visit {host} <ArrowUpRight size={13} aria-hidden />
                    </a>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
