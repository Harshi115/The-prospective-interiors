import Link from 'next/link'
import { notFound } from 'next/navigation'
import ProjectDetailClient from './ProjectDetailClient'
import { designStudies } from '../../../../lib/design-studies'
import { getSiteSettings } from '../../../../lib/site-settings'
import { cmsGet, first, records, mapProject, text } from '../../../../lib/cms'
export const dynamic = 'force-dynamic'
const query = (slug: string) => new URLSearchParams({ 'filters[slug][$eq]': slug, 'populate[heroImage]': 'true', 'populate[gallery]': 'true' }).toString()
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const study = designStudies.find(p => p.slug === slug)
  if (study) return { title: `${study.title} — Design study`, description: study.description, robots: { index: false, follow: true } }
  const result = await cmsGet('/api/projects?' + query(slug))
  const p = first(result)
  return p.id ? { title: text(p.title, 'Project'), description: [text(p.sector), text(p.location)].filter(Boolean).join(' · ') } : { title: 'Project | The Prospective Interiors' }
}
export default async function ProjectDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const study = designStudies.find(p => p.slug === slug)
  if (study) {
    const siteSettings = await getSiteSettings()
    return <ProjectDetailClient project={study} related={designStudies.filter(p => p.slug !== slug).slice(0, 3)} portfolioPreview {...siteSettings} />
  }
  const result = await cmsGet('/api/projects?' + query(slug))
  if (!result.available) return <section style={{ minHeight: '75vh', display: 'grid', placeItems: 'center', padding: 32, background: '#FAF7F1', color: '#111315' }}>
    <div style={{ maxWidth: 640, textAlign: 'center' }}><h1>Project temporarily unavailable</h1><p style={{ margin: '20px 0' }}>We could not load the portfolio from our content service. Please check back shortly.</p><Link href="/projects">← Back to projects</Link></div>
  </section>
  const raw = first(result)
  if (!raw.id) notFound()
  const project = mapProject(raw)
  const relatedQuery = new URLSearchParams({ 'filters[sector][$eq]': project.sector, 'filters[slug][$ne]': slug, 'pagination[limit]': '3', 'populate[heroImage]': 'true' })
  const [related, siteSettings] = await Promise.all([project.sector ? cmsGet('/api/projects?' + relatedQuery) : Promise.resolve({ available: false, data: null }), getSiteSettings()])
  return <ProjectDetailClient project={project} related={records(related).map(mapProject)} {...siteSettings} />
}
