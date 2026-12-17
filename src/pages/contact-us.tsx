import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import Seo, { breadcrumbJsonLd } from '@/components/Seo'
import PageHeader from '@/components/PageHeader'
import LeadForm from '@/components/LeadForm'
import WhatsAppIcon from '@/components/WhatsAppIcon'
import { SITE, fullAddress, whatsappLink } from '@/config/site'

export default function ContactUs() {
  const details = [
    { icon: MapPin, label: 'Registered office & works', content: <span>{fullAddress()}</span> },
    {
      icon: Phone,
      label: 'Telephone',
      content: (
        <span className="flex flex-col">
          {SITE.phones.map((p) => (
            <a key={p.tel} href={`tel:${p.tel}`} className="hover:text-brand-700">
              {p.display}
            </a>
          ))}
        </span>
      ),
    },
    {
      icon: Mail,
      label: 'Email',
      content: (
        <a href={`mailto:${SITE.email}`} className="break-all hover:text-brand-700">
          {SITE.email}
        </a>
      ),
    },
    {
      icon: WhatsAppIcon,
      label: 'WhatsApp',
      content: (
        <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="hover:text-brand-700">
          {SITE.phones[0].display}
        </a>
      ),
    },
    { icon: Clock, label: 'Business hours', content: <span>{SITE.businessHours}</span> },
  ]

  return (
    <>
      <Seo
        title="Contact Us"
        description={`Contact ${SITE.name}, Kadi, Gujarat, India. Telephone ${SITE.phones[0].display}, email ${SITE.email}.`}
        jsonLd={breadcrumbJsonLd([{ name: 'Contact Us', path: '/contact-us' }])}
      />
      <PageHeader
        eyebrow="Contact"
        title="Contact Us"
        intro="For product enquiries, quotations, samples or general correspondence, please use the details below."
        breadcrumbs={[{ name: 'Contact Us' }]}
        photo="port"
      />

      <section className="section">
        <div className="container-site grid gap-12 lg:grid-cols-[380px_1fr]">
          <div>
            <p className="eyebrow">Contact details</p>
            <h2 className="section-heading">{SITE.name}</h2>
            <dl className="mt-8 divide-y divide-line border-y border-line">
              {details.map(({ icon: Icon, label, content }) => (
                <div key={label} className="flex gap-4 py-5">
                  <Icon size={20} className="mt-0.5 shrink-0 text-brass-600" aria-hidden />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">{label}</dt>
                    <dd className="mt-1 text-[15px] text-ink">{content}</dd>
                  </div>
                </div>
              ))}
            </dl>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={`mailto:${SITE.email}`} className="btn btn-primary">
                <Mail size={16} aria-hidden /> Send Email
              </a>
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                <WhatsAppIcon size={16} /> WhatsApp
              </a>
            </div>
          </div>
          <div>
            <LeadForm variant="contact" />
          </div>
        </div>
      </section>

      <section className="border-t border-line">
        <iframe
          title={`Map showing the location of ${SITE.name}`}
          src={`https://maps.google.com/maps?q=${encodeURIComponent(SITE.mapQuery)}&z=13&output=embed`}
          className="block h-[420px] w-full border-0 grayscale-[30%]"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </section>
    </>
  )
}
