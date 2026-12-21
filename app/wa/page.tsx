import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo'
import WaRedirect from './WaRedirect'

export const metadata: Metadata = pageMetadata({
  title: 'WhatsApp Just Acoustics',
  description: 'Opening WhatsApp to chat with Just Acoustics.',
  path: '/wa',
  // A tracked hop to WhatsApp for links outside the site (Google Maps, Instagram, Carousell, email...). Not a page to rank.
  noindex: true,
})

/**
 * /wa?utm_source=google&utm_medium=organic&utm_campaign=gbp  ->  WhatsApp, with the lead-source block in the message.
 * Every WhatsApp link we put anywhere outside the website should point here, so the chat says where the person came from.
 * Optional ?text= replaces the opening sentence. See docs/TRACKING.md, "Tracked links".
 */
export default function WaPage() {
  return <WaRedirect />
}
