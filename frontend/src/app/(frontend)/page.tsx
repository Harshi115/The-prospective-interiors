import HomeClient from './homeclient'
import { designStudies } from '../../lib/design-studies'
import { getSiteSettings } from '../../lib/site-settings'
import { cmsGet, first, records, text, mediaUrl, mediaUrls, mapProject, FALLBACK_HERO, FALLBACK_DETAIL } from '../../lib/cms'

export const metadata = {
  title: 'The Prospective Interiors — Designing Spaces That Shape The Future',
  description: 'Pune-based interior design and architecture firm established in 2004.',
}
export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const [settings, pages, stats, services, team, projects, featured, galleries, journey] = await Promise.all([
    getSiteSettings(),
    cmsGet('/api/pages?pagination[limit]=1&populate[0]=testimonialImage&populate[1]=ctaimage&populate[2]=heroImages&populate[3]=journeyImage'),
    cmsGet('/api/stats?sort=order:asc'),
    cmsGet('/api/services?sort=order:asc'),
    cmsGet('/api/team-members?sort=order:asc&populate=photo'),
    cmsGet('/api/projects?pagination[limit]=10&populate=heroImage'),
    cmsGet('/api/projects?filters[featured][$eq]=true&pagination[limit]=3&populate=heroImage'),
    cmsGet('/api/galleries?populate=*'),
    cmsGet('/api/journey-steps?sort=order:asc'),
  ])
  const page = first(pages)
  const all = records(projects).map(mapProject)
  const selected = records(featured).map(mapProject)
  const preview = !projects.available && !featured.available
  const portfolio = preview ? designStudies : selected.length ? selected : all.slice(0, 3)
  // Honor the CMS hero gallery first; only use existing bundled photography as a safe general fallback.
  const cmsHero = mediaUrls(page.heroImages)
  const projectHero = all.map(p => p.heroImage).filter(Boolean)
  const heroImages = cmsHero.length ? cmsHero : projectHero.length ? projectHero : [FALLBACK_HERO, FALLBACK_DETAIL]
  return <HomeClient data={{
    ...settings,
    heroTagline: text(page.heroTagline, 'Interior Design & Architecture'),
    heroHeadline: text(page.heroHeadline, 'Spaces designed for the way you live and work.'),
    heroSubtext: text(page.heroSubtext, 'The Prospective Interiors is a Pune-based interior design and architecture studio. Discover our work and start a conversation about your space.'),
    philosophyText: text(page.philosophyText, 'Thoughtful design brings together function, detail and a sense of place.'),
    ctaLabel: text(page.ctalabel, 'Start a conversation'),
    ctaHeading: text(page.ctaHeading, 'Let’s discuss your next project.'),
    ctaImage: mediaUrl(page.ctaimage) || FALLBACK_DETAIL,
    testimonialImage: mediaUrl(page.testimonialImage),
    testimonialQuote: text(page.testimonialQuote),
    testimonialAuthor: text(page.testimonialAuthor),
    journeyLabel: text(page.journeyLabel), journeyHeading: text(page.journeyHeading, 'Our Design Journey'),
    journeySubtext: text(page.journeySubtext), journeyImage: mediaUrl(page.journeyImage),
    journeySteps: records(journey).map(j => ({ step: text(j.step || j.title), desc: text(j.description || j.desc) })).filter(j => j.step),
    heroImage: heroImages[0], heroImages,
    stats: records(stats).map(s => ({ label: text(s.label), value: text(s.value ?? s.valur) })).filter(s => s.label && s.value),
    services: records(services).map(s => ({ id: String(s.id), title: text(s.title), description: text(s.description) })),
    team: records(team).map(m => ({ id: String(m.id), name: text(m.name), role: text(m.role), bio: text(m.bio), photo: mediaUrl(m.photo) })),
    projects: portfolio,
    portfolioPreview: preview,
    gallery: records(galleries).map(g => ({ src: mediaUrl(g.image) })).filter(g => g.src),
  }} />
}
