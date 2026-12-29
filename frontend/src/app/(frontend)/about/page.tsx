import AboutClient from './AboutClient'
import { getSiteSettings } from '../../../lib/site-settings'
import { cmsGet, first, records, text, mediaUrl, mediaUrls, FALLBACK_HERO, FALLBACK_DETAIL } from '../../../lib/cms'
export const metadata = { title: 'About — The Prospective Interiors' }
export const dynamic = 'force-dynamic'
export default async function AboutPage() {
  const [page, services, values, faqs, stats, settings] = await Promise.all([
    cmsGet('/api/aboutpages?populate[0]=storyImage&populate[1]=philosophyImage&populate[2]=heroimage&populate[3]=gallery&populate[4]=ctaImage'),
    cmsGet('/api/services?sort=order:asc&pagination[limit]=100'), cmsGet('/api/values?sort=order:asc&pagination[limit]=100'),
    cmsGet('/api/faqs?sort=order:asc&pagination[limit]=100'), cmsGet('/api/stats?sort=order:asc&pagination[limit]=100'), getSiteSettings(),
  ])
  const data = first(page), gallery = mediaUrls(data.gallery)
  const pageContent = {
    heroHeading: text(data.heroHeading, 'About our studio'),
    heroSubHeading: text(data.herosubHeading, 'Thoughtful interior design and architecture, based in Pune.'),
    heroImage: mediaUrl(data.heroimage) || FALLBACK_HERO,
    storyLabel: text(data.storyLabel, 'Our story'), storyHeading: text(data.storyHeading, 'The Prospective Interiors'),
    storyPara1: text(data.storyPara1, 'Established in 2004, The Prospective Interiors is an interior design and architecture studio in Pune.'),
    storyPara2: text(data.storyPara2), storyPara3: text(data.storyPara3), storyImage: mediaUrl(data.storyImage) || FALLBACK_DETAIL,
    philosophyImage: mediaUrl(data.philosophyImage), philosophyLabel: text(data.philosophyLabel),
    philosophyQuote: text(data.philosophyQuote), philosophyAttribution: text(data.philosophyAttribution),
    valuesLabel: text(data.valuesLabel), servicesLabel: text(data.servicesLabel), faqLabel: text(data.faqLabel),
    galleryImage1: gallery[0] || '', galleryImage2: gallery[1] || '', galleryImage3: gallery[2] || '', galleryImage4: gallery[3] || '',
    ctaImage: mediaUrl(data.ctaImage) || FALLBACK_DETAIL, ctaHeading: text(data.ctaheading || data.ctaHeading, 'Let’s discuss your next project.'),
  }
  return <AboutClient pageContent={pageContent} {...settings} team={[]}
    services={records(services).map(s => ({ id: String(s.id), title: text(s.title), description: text(s.description) }))}
    values={records(values).map(v => ({ id: String(v.id), title: text(v.title), description: text(v.description) }))}
    faqs={records(faqs).map(f => ({ id: String(f.id), q: text(f.question), a: text(f.answer) }))}
    stats={records(stats).map(s => ({ label: text(s.label), value: text(s.value) }))} />
}
