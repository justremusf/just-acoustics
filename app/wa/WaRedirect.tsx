'use client'

import { useEffect, useState } from 'react'
import { buildWhatsAppUrlWithAttribution, captureAttribution, getAttributionEventParams } from '@/lib/tallyAttribution'
import { trackEvent } from '@/components/analytics/trackEvent'
import { WHATSAPP_URL } from '@/lib/contentView'

export default function WaRedirect() {
  const [href, setHref] = useState(WHATSAPP_URL)

  useEffect(() => {
    captureAttribution() // the link's utm_* replace any older visit, so the block says this link
    const params = new URLSearchParams(window.location.search)
    const text = params.get('text')?.slice(0, 500)
    const base = text ? `${WHATSAPP_URL}?text=${encodeURIComponent(text)}` : WHATSAPP_URL
    const target = buildWhatsAppUrlWithAttribution(base)
    setHref(target)
    trackEvent('whatsapp_click', { source: 'wa_redirect', link_url: target.slice(0, 100), ...getAttributionEventParams() })
    // a beat for the analytics beacons, then go
    const timer = window.setTimeout(() => window.location.replace(target), 350)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, fontFamily: 'inherit', background: '#fff', color: '#1a1a1a' }}>
      <div style={{ textAlign: 'center', maxWidth: 360 }}>
        <p style={{ fontSize: 18, marginBottom: 16 }}>Opening WhatsApp…</p>
        <a href={href} style={{ display: 'inline-block', padding: '14px 24px', borderRadius: 12, background: '#25D366', color: '#fff', fontWeight: 600, textDecoration: 'none' }}>
          Tap here if it doesn’t open
        </a>
      </div>
    </main>
  )
}
