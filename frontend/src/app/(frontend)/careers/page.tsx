import CareerClient from './careersclient'
import { getSiteSettings } from '../../../lib/site-settings'
import { cmsGet, first, records, text, mediaUrl, FALLBACK_HERO } from '../../../lib/cms'
export const metadata = { title: 'Careers — The Prospective Interiors' }
export const dynamic = 'force-dynamic'
export default async function CareersPage() {
  const [page, stats, jobs, values, settings] = await Promise.all([
    cmsGet('/api/careers-pages?populate[0]=heroImage&populate[1]=sideImage&populate[2]=ctaImage'),
    cmsGet('/api/stats?sort=order:asc'), cmsGet('/api/job-openings?sort=order:asc'),
    cmsGet('/api/career-values?sort=order:asc'), getSiteSettings(),
  ])
  const data = first(page)
  const pageContent = {
    heroLabel: text(data.heroLabel, 'Careers'), heroHeading: text(data.heroHeading, 'Work with us'),
    heroSubtext: text(data.heroSubtext, 'Explore opportunities with The Prospective Interiors.'),
    heroImage: mediaUrl(data.heroImage) || FALLBACK_HERO, sideImage: mediaUrl(data.sideImage),
    ctaHeading: text(data.ctaHeading), ctaImage: mediaUrl(data.ctaImage), contactEmail: text(data.contactEmail),
    contactPhone: text(data.contactPhone), contactHours: text(data.contactHours),
  }
  return <CareerClient pageContent={pageContent} {...settings}
    stats={records(stats).map(s => ({ label: text(s.label), value: text(s.value) }))}
    openings={records(jobs).map(j => ({ id: Number(j.id), title: text(j.title), type: text(j.type), location: text(j.location), experience: text(j.experience), department: text(j.department) })).filter(j => j.title)}
    values={records(values).map(v => ({ icon: text(v.icon, '✦'), title: text(v.title), desc: text(v.description) }))}
    jobsAvailable={jobs.available} acceptingApplications={page.available && jobs.available} privateUploads={process.env.CAREERS_PRIVATE_UPLOADS_ENABLED === 'true'} />
}
