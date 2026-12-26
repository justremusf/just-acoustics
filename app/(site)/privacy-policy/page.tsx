import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo'
import Link from 'next/link'
import TrackedAnchor from '@/components/analytics/TrackedAnchor'

export const metadata: Metadata = pageMetadata({
  title: 'Privacy Policy',
  description: 'Privacy Policy for Just Acoustics — how we collect, use and protect your personal data.',
  path: '/privacy-policy',
  noindex: true,
})

export default function PrivacyPolicyPage() {
  return (
    <div className="page-wrap page-stack max-w-[940px]">
      <section className="home-shell page-hero-shell flex flex-col gap-5">
        <span className="soft-pill">Legal</span>
        <h1 className="page-title">Privacy Policy</h1>
        <p className="page-subtitle">Last updated: 26 December 2026</p>
      </section>

      <section className="home-shell page-hero-shell">
        <div className="rich-content max-w-none">
          <p>
            Just Acoustics (&ldquo;we&rdquo;, &ldquo;us&rdquo;, &ldquo;our&rdquo;) is committed to protecting your personal data in accordance with Singapore&apos;s <strong>Personal Data Protection Act 2012 (PDPA)</strong>.
          </p>
          <h2>1. Data We Collect</h2>
          <p>When you contact us or submit an enquiry form, we may collect:</p>
          <ul>
            <li>Name, email address, phone number</li>
            <li>Information about your space and acoustic needs</li>
            <li>Photos or files you choose to share with us</li>
          </ul>
          <p>We use Google Analytics and PostHog to understand how people use the website. PostHog records visits, interactions and conversion events under a randomly generated browser identifier. We use heatmaps and masked session recordings to see where visitors get stuck. We exclude form contents, private order links and customer contact details from PostHog.</p>
          <h2>2. How We Use Your Data</h2>
          <ul>
            <li>To respond to your enquiry and provide consultation</li>
            <li>To send you a project proposal or quote</li>
            <li>To contact you regarding your acoustic treatment project</li>
            <li>To send marketing communications, only with your consent</li>
          </ul>
          <h2>3. Data Sharing</h2>
          <p>We do not sell your personal data. We may share data with trusted service providers strictly for the purpose of fulfilling your request.</p>
          <p>If you reach us through a Google ad and advertising cookies are on, we may tell Google Ads when your enquiry moves forward, such as a site visit or a first payment. We send only the ad click reference, the type of step, its date and, for a payment, the amount. We do not send your name, phone number, email address or messages. You can turn this off for future enquiries in our <Link href="/cookie-policy#settings">cookie settings</Link>.</p>
          <h2>4. Data Retention</h2>
          <p>We retain your data for as long as necessary to fulfil the purposes above, or as required by law.</p>
          <h2>5. Your Rights</h2>
          <p>Under the PDPA, you have the right to access your personal data, correct inaccurate personal data, and withdraw consent for marketing communications at any time.</p>
          <p>To exercise these rights, email <TrackedAnchor href="mailto:info@justacoustics.co">info@justacoustics.co</TrackedAnchor>.</p>
          <h2>6. Cookies</h2>
          <p>We use cookies for analytics and to measure our advertising. See our <Link href="/cookie-policy">Cookie Policy</Link> for details.</p>
          <h2>7. Contact</h2>
          <p>For privacy-related queries, contact our Data Protection Officer at <TrackedAnchor href="mailto:info@justacoustics.co">info@justacoustics.co</TrackedAnchor>.</p>
        </div>
      </section>
    </div>
  )
}
