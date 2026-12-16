import type { Metadata } from 'next'
import dynamic from 'next/dynamic'
import Hero from '@/components/sections/Hero'
import BrandScroller from '@/components/sections/BrandScroller'
import ProductsGrid from '@/components/sections/ProductsGrid'
import Spaces from '@/components/sections/Spaces'
import ProcessSteps from '@/components/sections/ProcessSteps'
import ContactCTA from '@/components/sections/ContactCTA'
import HomeEstimator from '@/components/sections/HomeEstimator'
import ScrollToTopOnMount from '@/components/ScrollToTopOnMount'
import LazyInteractiveVSL from '@/components/LazyInteractiveVSL'
import { landingVslConfig } from '@/data/vslConfig'
import {
  getSiteSettings,
  getAllShopItems,
  getAllSpaces,
  getFeaturedTestimonials,
} from '@/sanity/lib/queries'
import { pageMetadata } from '@/lib/seo'

const HearTheDifference = dynamic(() => import('@/components/sections/HearTheDifference'))
const Testimonials = dynamic(() => import('@/components/sections/Testimonials'))
const FAQ = dynamic(() => import('@/components/sections/FAQ'))
export const revalidate = 86400

export const metadata: Metadata = pageMetadata({
  // Search Console, Nov 2026: the homepage is the page Google actually shows for "acoustic panel(s) singapore"
  // (position 5-6, ~500 impressions, 0 clicks) while /acoustic-panels-singapore sits at 37+. A title with only
  // "acoustic treatment" did not match what people typed, so the homepage names both terms; the panels page
  // targets "supplier / installer" and the spec and price detail.
  title: 'Acoustic Panels & Treatment Singapore, from S$185',
  description:
    'Echo in your office, studio, restaurant or home? We supply and install acoustic panels across Singapore from S$185 each. Free quote, reply within 1 hour.',
  path: '/',
  absoluteTitle: true,
})

export default async function HomePage() {
  const [settings, products, spaces, testimonials] = await Promise.all([
    getSiteSettings().catch(() => null),
    getAllShopItems().catch(() => []),
    getAllSpaces().catch(() => []),
    getFeaturedTestimonials().catch(() => []),
  ])

  return (
    <>
      <ScrollToTopOnMount />
      <Hero />
      <div data-home-reveal><BrandScroller logos={settings?.brandLogos} /></div>
      <div data-home-reveal><Spaces spaces={spaces} /></div>
      {/* After visitors see we handle their kind of space: what it costs. Before the shop, so the page reads as a service first. */}
      <HomeEstimator />
      <div data-home-reveal>
        <LazyInteractiveVSL
          config={landingVslConfig}
          pageLocation="/"
        />
      </div>
      <div data-home-reveal><HearTheDifference selection={settings?.homepageBeforeAfterVideos} /></div>
      <div data-home-reveal><ProcessSteps /></div>
      <div data-home-reveal><Testimonials testimonials={testimonials} /></div>
      <div data-home-reveal><ProductsGrid products={products} /></div>
      <div data-home-reveal><FAQ showLabel={false} /></div>
      <div data-home-reveal><ContactCTA showBadge={false} /></div>
    </>
  )
}
