'use client'
import Link from 'next/link'
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return <section style={{ minHeight: '75vh', display: 'grid', placeItems: 'center', color: '#111315', background: '#FAF7F1', padding: 32 }}>
    <div style={{ maxWidth: 560, textAlign: 'center' }}><h1>Something went wrong.</h1><p style={{ margin: '18px 0' }}>This section could not load. Please try again or return to the homepage.</p><button type="button" onClick={reset} style={{ padding: '12px 20px', border: 0, background: '#D8C3A5', color: '#111315', cursor: 'pointer' }}>Try again</button><p style={{ marginTop: 20 }}><Link href="/">← Back to home</Link></p></div>
  </section>
}
