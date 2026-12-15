'use client'

// Client module: SHIMMER_BUTTON_CLASS comes from a 'use client' file, so a server component
// importing it directly would get a reference instead of the class string.
import Link from 'next/link'
import { twMerge } from 'tailwind-merge'
import WhatsAppLink from '@/components/analytics/WhatsAppLink'
import { SHIMMER_BUTTON_CLASS } from '@/components/ui/shimmer-button'

/**
 * Which button leads on the home page. Aug–Oct 2026 Bigin data: website WhatsApp chats (with a lead
 * ref) won 3 of 11 deals vs 3 of 20 for the form, and outnumber forms. Google Ads bids on WhatsApp
 * clicks as well as forms since 22 Oct 2026.
 */
export const HOME_PRIMARY_CTA: 'form' | 'whatsapp' = 'whatsapp'

// The site's original orange shimmer button, as the hero always had it.
const PRIMARY_CLASS = twMerge(
  SHIMMER_BUTTON_CLASS,
  'h-auto w-full px-7 py-4 text-[14px] font-semibold no-underline sm:min-w-[212px] sm:w-auto',
)

// The other way in stays a quiet text link, so the hero keeps one button.
const SECONDARY_CLASS =
  'text-[14px] font-semibold text-white/82 underline decoration-white/40 underline-offset-4 transition-colors hover:text-[var(--color-brand-orange)]'

/** The home page's main button plus a text link for the other channel (hero and closing section). */
export default function HomeCtaButtons({ source, className }: { source: string; className?: string }) {
  const whatsappFirst = HOME_PRIMARY_CTA === 'whatsapp'

  const whatsapp = (
    <WhatsAppLink key="whatsapp" source={source} className={whatsappFirst ? PRIMARY_CLASS : SECONDARY_CLASS}>
      {whatsappFirst ? 'WhatsApp us for a free quote' : 'Or WhatsApp us'}
    </WhatsAppLink>
  )

  const form = (
    <Link key="form" href="/contact" className={whatsappFirst ? SECONDARY_CLASS : PRIMARY_CLASS}>
      {whatsappFirst ? 'Or fill in a short form' : 'Free Acoustic Consultation'}
    </Link>
  )

  return (
    <div className={twMerge('flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-6', className)}>
      {whatsappFirst ? [whatsapp, form] : [form, whatsapp]}
    </div>
  )
}
