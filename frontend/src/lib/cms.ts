// Server-side CMS access. Do not import this module into a client component.
// Production is a portfolio preview until a persistent CMS is explicitly configured.
export function demoMode(): boolean {
  return process.env.CMS_MODE === 'demo' || (process.env.NODE_ENV === 'production' && process.env.CMS_MODE !== 'live')
}
export function serverCmsUrl(): string {
  if (demoMode()) return ''
  const raw = process.env.STRAPI_INTERNAL_URL || process.env.NEXT_PUBLIC_STRAPI_URL ||
    (process.env.NODE_ENV !== 'production' ? 'http://localhost:1337' : '')
  try {
    const url = new URL(raw)
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password
      ? url.toString().replace(/\/$/, '') : ''
  } catch { return '' }
}
export function publicCmsUrl(): string {
  const raw = process.env.NEXT_PUBLIC_STRAPI_URL ||
    (process.env.NODE_ENV !== 'production' ? 'http://localhost:1337' : '')
  try {
    const url = new URL(raw)
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password
      ? url.toString().replace(/\/$/, '') : ''
  } catch { return '' }
}
export function cmsHeaders(): Record<string, string> {
  const token = process.env.STRAPI_API_TOKEN
  return token ? { Authorization: `Bearer ${token}` } : {}
}
export function unwrap(record: any): Record<string, any> {
  if (!record || typeof record !== 'object') return {}
  return record.attributes && typeof record.attributes === 'object'
    ? { id: record.id, ...record.attributes } : record
}
export function text(value: unknown, fallback = ''): string {
  if (typeof value === 'string') return value.trim() || fallback
  if (typeof value === 'number') return String(value)
  if (Array.isArray(value)) return value.map(v => text(v)).filter(Boolean).join('\n') || fallback
  if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>
    if (typeof obj.text === 'string') return obj.text
    if (Array.isArray(obj.children)) return obj.children.map(v => text(v)).join('').trim() || fallback
  }
  return fallback
}
export function mediaList(media: any): Record<string, any>[] {
  const raw = media?.data ?? media
  return (Array.isArray(raw) ? raw : raw ? [raw] : []).map(unwrap)
}
export function mediaUrl(media: any): string {
  const raw = mediaList(media)[0]?.url
  if (typeof raw !== 'string' || !raw.trim()) return ''
  try {
    const base = publicCmsUrl()
    const url = new URL(raw, base || undefined)
    if (url.username || url.password || !['http:', 'https:'].includes(url.protocol)) return ''
    if (process.env.NODE_ENV === 'production' && url.protocol !== 'https:') return ''
    return url.toString()
  } catch { return '' }
}
export function mediaUrls(media: any): string[] {
  return [...new Set(mediaList(media).map(mediaUrl).filter(Boolean))]
}
export type CMSResult = { available: boolean; data: unknown }
export async function cmsGet(path: string): Promise<CMSResult> {
  const base = serverCmsUrl()
  if (!base || !path.startsWith('/api/')) return { available: false, data: null }
  try {
    const res = await fetch(base + path, { headers: cmsHeaders(), next: { revalidate: 60 }, signal: AbortSignal.timeout(7000) })
    if (!res.ok) return { available: false, data: null }
    const json = await res.json()
    if (!json || !Object.hasOwn(json, 'data')) return { available: false, data: null }
    return { available: true, data: json.data }
  } catch { return { available: false, data: null } }
}
export function records(result: CMSResult): Record<string, any>[] {
  if (!result.available) return []
  return (Array.isArray(result.data) ? result.data : result.data ? [result.data] : []).map(unwrap)
}
export function first(result: CMSResult): Record<string, any> { return records(result)[0] || {} }
export function mapProject(p: Record<string, any>) {
  return {
    id: String(p.id), title: text(p.title, 'Untitled project'), slug: text(p.slug, String(p.id)),
    client: text(p.client), location: text(p.location), year: typeof p.year === 'number' ? p.year : null,
    sector: text(p.sector), featured: p.featured === true, area: text(p.area), description: text(p.description),
    heroImage: mediaUrl(p.heroImage), gallery: mediaUrls(p.gallery)
  }
}
export const FALLBACK_HERO = '/projects/building-night.jpg'
export const FALLBACK_DETAIL = '/projects/villa-section.jpg'
