import { cmsGet, first, mediaUrl, text } from './cms'
export interface SiteSettings { logoUrl: string; logoAlt: string }
export async function getSiteSettings(): Promise<SiteSettings> {
  const data = first(await cmsGet('/api/site-setting?populate=logo'))
  return { logoUrl: mediaUrl(data.logo), logoAlt: text(data.logoAltText, 'The Prospective Interiors') }
}
