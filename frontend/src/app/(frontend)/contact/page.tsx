import ContactClient from './contactclient'
import { getSiteSettings } from '../../../lib/site-settings'
import { cmsGet, first, text, mediaUrl, FALLBACK_HERO } from '../../../lib/cms'
export const metadata = { title: 'Contact — The Prospective Interiors', description: 'Get in touch with The Prospective Interiors.' }
export const dynamic = 'force-dynamic'
export default async function ContactPage() {
  const [page, settings] = await Promise.all([cmsGet('/api/contact-pages?populate[0]=heroImage&populate[1]=studioImage'), getSiteSettings()])
  const data = first(page)
  const pageContent = {
    heroLabel: text(data.heroLabel, 'Get in touch'), heroHeading: text(data.heroHeading, 'Let’s talk about your space.'),
    heroImage: mediaUrl(data.heroImage) || FALLBACK_HERO,
    phone: text(data.phone), email: text(data.email), whatsappNumber: text(data.whatsappNumber).replace(/\D/g, ''),
    studioLabel: text(data.studioLabel, 'Our studio'), studioHeading: text(data.studioHeading, 'The Prospective Interiors'),
    studioText: text(data.studioText, 'Interior design and architecture, Pune, India.'),
    studioAddress: text(data.studioAddress), studioHours: text(data.studioHours),
    studioImage: mediaUrl(data.studioImage), studioImageCaption: text(data.studioImageCaption),
  }
  return <ContactClient pageContent={pageContent} acceptingInquiries={page.available} {...settings} />
}
