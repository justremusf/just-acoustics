import type { Metadata } from 'next'
import dynamic from 'next/dynamic'
import Hero from '@/components/sections/Hero'
import BrandScroller from '@/components/sections/BrandScroller'
import Spaces from '@/components/sections/Spaces'
import ProcessSteps from '@/components/sections/ProcessSteps'
import ContactCTA from '@/components/sections/ContactCTA'
import HomeEstimator from '@/components/sections/HomeEstimator'
import ScrollToTopOnMount from '@/components/ScrollToTopOnMount'
import LazyInteractiveVSL from '@/components/LazyInteractiveVSL'
import { landingVslConfig } from '@/data/vslConfig'
import { HOME_FAQS } from '@/data/homeFaqs'
import {
  getSiteSettings,
  getAllSpaces,
  getFeaturedTestimonials,
} from '@/sanity/lib/queries'
import { pageMetadata } from '@/lib/seo'

const HearTheDifference = dynamic(() => import('@/components/sections/HearTheDifference'))
const Testimonials = dynamic(() => import('@/components/sections/Testimonials'))
const FAQ = dynamic(() => import('@/components/sections/FAQ'))
export const revalidate = 86400

export const metadata: Metadata = pageMetadata({
  // The homepage leads with "acoustic treatment" (ranks ~2nd); "acoustic panels singapore" belongs to
  // /acoustic-panels-singapore so the two pages stop splitting the same query.
  title: 'Acoustic Treatment Singapore, Installed from S$185 | Just Acoustics',
  description:
    'Echo in your office, studio, restaurant or home? We supply and install acoustic panels across Singapore from S$185 each. Free quote, reply within 1 hour.',
  path: '/',
  absoluteTitle: true,
})

export default async function HomePage() {
  const [settings, spaces, testimonials] = await Promise.all([
    getSiteSettings().catch(() => null),
    getAllSpaces().catch(() => []),
    getFeaturedTestimonials().catch(() => []),
  ])

  // Order follows the questions a paid visitor has: right place? trustworthy? does it work?
  // for my kind of room? how much? what happens next? last doubts, then reviews and the ask.
  // The shop stays in the menu; it is off this page so paid visitors see an installer, not a store.
  return (
    <>
      <ScrollToTopOnMount />
      <Hero />
      <div data-home-reveal><BrandScroller logos={settings?.brandLogos} /></div>
      {/* Echo is invisible, so hearing the before and after is the fastest proof it works. */}
      <div data-home-reveal><HearTheDifference /></div>
      <div data-home-reveal><Spaces spaces={spaces} /></div>
      <HomeEstimator />
      <div data-home-reveal>
        <LazyInteractiveVSL
          config={landingVslConfig}
          pageLocation="/"
        />
      </div>
      <div data-home-reveal><ProcessSteps /></div>
      <div data-home-reveal>
        <FAQ
          items={HOME_FAQS}
          title="Questions people ask us"
          subtitle="The ones we hear most, answered straight."
          showLabel={false}
        />
      </div>
      <div data-home-reveal><Testimonials testimonials={testimonials} /></div>
      <div data-home-reveal><ContactCTA showBadge={false} variant="home" /></div>
    </>
  )
}
