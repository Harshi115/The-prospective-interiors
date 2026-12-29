import ProjectsClient from './ProjectsClient'
import { designStudies } from '../../../lib/design-studies'
import { getSiteSettings } from '../../../lib/site-settings'
import { cmsGet, first, records, text, mediaUrl, mapProject, FALLBACK_HERO } from '../../../lib/cms'
export const metadata = { title: 'Projects — The Prospective Interiors' }
export const dynamic = 'force-dynamic'
export default async function ProjectsPage() {
  const [page, projectData, siteSettings] = await Promise.all([
    cmsGet('/api/projetspages?populate=heroImage'),
    cmsGet('/api/projects?populate[heroImage]=true&populate[gallery]=true&pagination[limit]=100'),
    getSiteSettings(),
  ])
  const data = first(page)
  const preview = !projectData.available
  const projects = preview ? designStudies : records(projectData).map(mapProject)
  const sectorsList = [...new Set([...text(data.sectorsList).split(',').map(s => s.trim()), ...projects.map(p => p.sector)].filter(Boolean))]
  const pageContent = {
    portfolioLabel: preview ? 'Design studies · Portfolio preview' : text(data.portfolioLabel, 'Our Portfolio'),
    portfolioHeading: text(data.portfolioheading, 'Spaces with purpose and character.'),
    portfolioSubtext: preview ? 'Explore sample design studies using existing project visualization assets. These are not verified completed client works.' : text(data.portfoliosubtext, 'Explore our interior design and architecture portfolio by sector.'),
    sectorsList, heroImage: mediaUrl(data.heroImage) || FALLBACK_HERO,
  }
  return <ProjectsClient projects={projects} pageContent={pageContent} cmsAvailable={projectData.available} portfolioPreview={preview} {...siteSettings} />
}
