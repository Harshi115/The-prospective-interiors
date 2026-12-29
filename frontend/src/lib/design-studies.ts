// Local portfolio preview using images already committed in frontend/media.
// These are design-study categories, not invented completed client projects.
const prefix = '/studies/'
export interface DesignStudy {
  id: string
  title: string
  slug: string
  client: string
  location: string
  year: number | null
  sector: string
  featured: boolean
  area: string
  description: string
  heroImage: string
  gallery: string[]
}
const make = (slug: string, title: string, sector: string, description: string, images: string[]): DesignStudy => ({
  id: slug, slug, title, sector, client: '', location: '', year: null, area: '', featured: true,
  description: description + ' This is a portfolio design study assembled from the project’s existing visual assets; it is not a claim of a completed client engagement.',
  heroImage: prefix + images[0], gallery: images.slice(1).map(image => prefix + image),
})
export const designStudies: DesignStudy[] = [
  make('study-penthouse', 'Penthouse living', 'Residential',
    'A design study exploring living, dining and kitchen arrangements in a penthouse setting.', ['penthouse-living.jpg', 'penthouse-dining.jpg', 'penthouse-kitchen.jpg']),
  make('study-workplace', 'Contemporary workplace', 'Commercial',
    'A workplace design study exploring office environments and the arrangement of shared and individual spaces.', ['workplace-1.png', 'workplace-2.png', 'workplace-3.png']),
  make('study-villa', 'Villa architecture', 'Architecture',
    'An architectural design study featuring villa exterior visualizations and a wider development view.', ['villa-exterior.jpg', 'villa-development.jpg']),
  make('study-apartment', 'Compact apartment living', 'Residential',
    'A residential design study exploring a compact living-room arrangement for an apartment.', ['apartment-living.jpg']),
]
