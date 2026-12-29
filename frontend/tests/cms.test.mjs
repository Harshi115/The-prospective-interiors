import test from 'node:test'
import assert from 'node:assert/strict'
import { demoMode, serverCmsUrl, publicCmsUrl, cmsHeaders, cmsGet, unwrap, text, mediaUrl, mediaUrls, records, mapProject } from '../src/lib/cms.ts'

import { designStudies } from '../src/lib/design-studies.ts'

test('production preview does not contact a stale hosted CMS', async () => {
  process.env.NODE_ENV = 'production'
  delete process.env.CMS_MODE
  process.env.NEXT_PUBLIC_STRAPI_URL = 'https://stale.example.org'
  assert.equal(demoMode(), true)
  assert.equal(serverCmsUrl(), '')
  const originalFetch = globalThis.fetch
  try {
    let called = false
    globalThis.fetch = async () => { called = true; throw Error('network must not be called') }
    assert.equal((await cmsGet('/api/projects')).available, false)
    assert.equal(called, false)
  } finally { globalThis.fetch = originalFetch }
})
test('design studies have stable routes, local assets and no invented client metadata', () => {
  assert.equal(new Set(designStudies.map(p => p.slug)).size, designStudies.length)
  assert.ok(designStudies.length >= 4)
  for (const p of designStudies) {
    assert.match(p.slug, /^study-/)
    assert.equal(p.client, '')
    assert.equal(p.location, '')
    assert.equal(p.year, null)
    assert.ok(p.heroImage.startsWith('/studies/'))
    assert.ok(p.gallery.every(url => url.startsWith('/studies/')))
    assert.match(p.description, /not a claim of a completed client engagement/)
  }
})

test('production does not assume a local CMS and credentials stay server-side', () => {
  process.env.NODE_ENV = 'production'
  process.env.CMS_MODE = 'live'
  delete process.env.STRAPI_INTERNAL_URL
  delete process.env.NEXT_PUBLIC_STRAPI_URL
  delete process.env.STRAPI_API_TOKEN
  assert.equal(serverCmsUrl(), '')
  assert.equal(publicCmsUrl(), '')
  assert.deepEqual(cmsHeaders(), {})
  process.env.NEXT_PUBLIC_STRAPI_URL = 'https://example.org/'
  process.env.STRAPI_INTERNAL_URL = 'https://internal.example.org/'
  process.env.STRAPI_API_TOKEN = 'test-token'
  assert.equal(serverCmsUrl(), 'https://internal.example.org')
  assert.equal(publicCmsUrl(), 'https://example.org')
  assert.deepEqual(cmsHeaders(), { Authorization: 'Bearer test-token' })
})
test('Strapi v4/v5 project data and media are normalized', () => {
  const wrapped = { id: 1, attributes: { title: 'Example', slug: 'example', heroImage: { data: { attributes: { url: '/uploads/example.jpg' } } } } }
  assert.equal(mapProject(unwrap(wrapped)).heroImage, 'https://example.org/uploads/example.jpg')
  assert.equal(mapProject({ id: 2, title: 'Second', heroImage: { url: 'https://cdn.example.org/image.jpg' } }).title, 'Second')
  assert.equal(mediaUrl({ url: 'javascript:alert(1)' }), '')
  assert.equal(mediaUrl({ url: 'http://example.org/image.jpg' }), '')
  assert.deepEqual(mediaUrls([{ url: '/uploads/x.jpg' }, { url: '/uploads/x.jpg' }]), ['https://example.org/uploads/x.jpg'])
  assert.equal(text([{ children: [{ text: 'Hello ' }, { text: 'world' }] }]), 'Hello world')
  assert.equal(text(42), '42')
})
test('CMS errors are distinct from a successful empty listing', async () => {
  const originalFetch = globalThis.fetch
  try {
    globalThis.fetch = async () => new Response(JSON.stringify({ data: [] }), { status: 200 })
    const result = await cmsGet('/api/projects')
    assert.equal(result.available, true)
    assert.deepEqual(records(result), [])
    globalThis.fetch = async () => new Response('', { status: 503 })
    assert.equal((await cmsGet('/api/projects')).available, false)
    globalThis.fetch = async () => { throw new Error('unavailable') }
    assert.equal((await cmsGet('/api/projects')).available, false)
    delete process.env.STRAPI_INTERNAL_URL
    delete process.env.NEXT_PUBLIC_STRAPI_URL
    assert.equal((await cmsGet('/api/projects')).available, false)
  } finally { globalThis.fetch = originalFetch }
})
