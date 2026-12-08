import type { ReactNode } from 'react'
import Image from '@/components/ui/Image'
import Link from 'next/link'
import Script from 'next/script'
import { ArrowRight, Check, MessageCircle, TriangleAlert, X } from 'lucide-react'
import TallyAttributionIframe from '@/components/TallyAttributionIframe'
import WhatsAppLink from '@/components/analytics/WhatsAppLink'
import FAQ, { type FaqItem } from '@/components/sections/FAQ'
import BrandScroller from '@/components/sections/BrandScroller'
import { TALLY_CONSULTATION_FORM_URL } from '@/lib/tally'
import { IMAGE_BLUR_DATA_URL } from '@/lib/imagePlaceholder'
import type { LandingTestimonial } from '@/lib/paidSearchData'
import type { ServiceLink } from '@/lib/serviceLinks'
import type { Project, SanityImage } from '@/lib/types'
import { urlFor } from '@/sanity/lib/image'
import { displayProjectAlt, displayProjectTitle } from '@/lib/landingMatrix/projectTitles'

export type PaidSearchPageConfig = {
  eyebrow: string
  /** Hero headline: name the pain and the outcome. */
  title: string
  /** One-line hero subhead. */
  summary: string
  /** Sanity project `category` used for the hero photo and the project strip, e.g. 'office-spaces'. */
  projectCategory: string
  /**
   * Optional: only these projects (Sanity slugs, in this order) count as this space's work. Use it
   * when a category mixes space types, e.g. 'studios-homes' holds both studios and homes.
   */
  projectSlugs?: string[]
  /** Optional: reviews from these companies are shown first (matched case-insensitively). */
  preferReviewsFrom?: string[]
  /**
   * The "echo vs soundproofing" note for people who searched "soundproofing". `fixes` is what panels
   * do here; `doesNot` is the noise they will not stop (neighbours, the next room…). Plain words.
   */
  soundproofing: { fixes: string; doesNot: string; /** Heading override for pages that sell soundproofing itself. */ title?: string }
  /** Short plural label for the space type, used in headings, e.g. 'office'. */
  spaceLabel: string
  /** WhatsApp message in the server HTML; after load the session-aware message from lib/whatsappContext replaces it. */
  whatsappText: string
  /** Real local photo used when Sanity has no project photo for this space type. */
  heroImage: string
  heroAlt: string
  problemTitle: string
  problems: string[]
  approachTitle: string
  approach: Array<{ title: string; copy: string }>
  /** Price sentence. Only figures already published on the site. */
  pricing: string
  proof: string[]
  faq: FaqItem[]
}

type Props = {
  config: PaidSearchPageConfig
  projects?: Project[]
  testimonials?: LandingTestimonial[]
  brandLogos?: SanityImage[]
  /** Optional price estimator, rendered just above the price guide card. */
  estimator?: ReactNode
  /** Matching /spaces pages, linked under the price guide. */
  relatedLinks?: ServiceLink[]
  /** Matrix pages only: heading + unique paragraphs for this exact solution and space. */
  intro?: { title: string; paragraphs: string[] }
  /** Matrix pages only: real numbers from real jobs, each tied to a project in `projects`. */
  facts?: Array<{ label: string; value: string; sourceProjectSlug: string }>
  /** Matrix pages only: the same solution in other spaces, other solutions for this space, related posts. */
  related?: { sameSolution: ServiceLink[]; sameSpace: ServiceLink[]; posts: ServiceLink[] }
  /** Optional extra content block rendered under the intro (e.g. a spec and price table). */
  afterIntro?: ReactNode
  /** Matrix pages only: do not print the project's location on the proof cards. */
  hideProjectLocation?: boolean
  /** Matrix pages only: quieter labels (no capital-letter pills, no warning icons). */
  polish?: boolean
}

function CtaButtons({ whatsappText, dark = false }: { whatsappText: string; dark?: boolean }) {
  // WhatsApp is the first and main button: it is how most people get in touch. The form is the
  // second choice for people who would rather type it out.
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      {/* The server HTML keeps the page's own message; the client swaps in the session-aware one. */}
      <WhatsAppLink
        source={dark ? 'lander_footer' : 'lander_hero'}
        fallbackText={whatsappText}
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--color-brand-orange)] px-6 text-sm font-bold text-black no-underline"
      >
        <MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp us for a free quote
      </WhatsAppLink>
      <a
        href="#consultation"
        className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full border px-6 text-sm font-bold no-underline ${
          dark ? 'border-white/25 text-white' : 'border-black/15 text-black'
        }`}
      >
        Or fill in a short form <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </a>
    </div>
  )
}

function TrustLine({ dark = false, estimatorLink = false }: { dark?: boolean; estimatorLink?: boolean }) {
  return (
    <p className={`m-0 text-sm ${dark ? 'text-white/60' : 'text-[var(--color-gray-100)]'}`}>
      Free consultation. We reply within 1 hour.
      {estimatorLink ? (
        <>
          {' '}
          <a href="#estimator" className="font-semibold text-[var(--color-dark-100)] underline underline-offset-4">
            See typical prices
          </a>
        </>
      ) : null}
    </p>
  )
}

/** For people who searched "soundproofing": what panels do, and what they don't, in plain words. */
function SoundproofingNote({ fixes, doesNot, title }: PaidSearchPageConfig['soundproofing']) {
  return (
    <section className="home-shell rounded-[28px] p-5 sm:p-7" aria-labelledby="soundproofing-note">
      <h2 id="soundproofing-note" className="m-0 text-[clamp(20px,2vw,24px)] font-medium leading-tight text-[var(--color-dark-100)]" style={{ fontFamily: 'var(--font-heading)' }}>
        {title ?? 'Searched for soundproofing? Most rooms need echo fixed.'}
      </h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <p className="m-0 flex items-start gap-3 rounded-[18px] border border-black/8 bg-white/70 p-4 text-sm leading-6 text-black/75">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-700">
            <Check className="h-4 w-4" aria-hidden="true" />
          </span>
          <span>
            <strong className="text-[var(--color-dark-100)]">What our panels fix:</strong> {fixes}
          </span>
        </p>
        <p className="m-0 flex items-start gap-3 rounded-[18px] border border-black/8 bg-white/70 p-4 text-sm leading-6 text-black/75">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-black/5 text-black/60">
            <X className="h-4 w-4" aria-hidden="true" />
          </span>
          <span>
            <strong className="text-[var(--color-dark-100)]">What they don&rsquo;t stop:</strong> {doesNot} Not sure which one you have? Send us a short video and we will tell you honestly.
          </span>
        </p>
      </div>
    </section>
  )
}

function sortReviews<T extends { company?: string | null }>(items: T[], prefer: string[] = []) {
  if (!prefer.length) return items
  const wanted = prefer.map((name) => name.toLowerCase())
  const rank = (item: T) => {
    const index = wanted.indexOf((item.company ?? '').toLowerCase())
    return index === -1 ? wanted.length : index
  }
  return items.map((item, index) => ({ item, index })).sort((a, b) => rank(a.item) - rank(b.item) || a.index - b.index).map(({ item }) => item)
}

export default function PaidSearchLandingPage({ config, projects = [], testimonials = [], brandLogos, estimator, relatedLinks = [], intro, afterIntro, facts, related, hideProjectLocation = false, polish = false }: Props) {
  const withImage = projects.filter((project) => project?.mainImage?.asset && project.slug?.current)
  const slugs = config.projectSlugs
  const isMatch = (project: Project) =>
    slugs ? slugs.includes(project.slug.current) : project.category === config.projectCategory
  const matching = withImage
    .filter(isMatch)
    .sort((a, b) => (slugs ? slugs.indexOf(a.slug.current) - slugs.indexOf(b.slug.current) : 0))
  // Topping up with other work: never another space type from the same mixed category (a home
  // studio photo on the homes page would read as a mismatch).
  const others = withImage.filter((project) => !isMatch(project) && project.category !== config.projectCategory)
  const reviews = sortReviews(testimonials, config.preferReviewsFrom)

  // Hero: a real project photo of this space type, otherwise a real local photo.
  const heroProject = matching[0]
  const heroSrc = heroProject?.mainImage ? urlFor(heroProject.mainImage).width(1400).height(1050).url() : config.heroImage
  // Matrix pages (hideProjectLocation) show location-free titles and alt text from the alias map.
  const shownTitle = (project: Project) => (hideProjectLocation ? displayProjectTitle(project) : project.title)
  const shownAlt = (project: Project) => (hideProjectLocation ? displayProjectAlt(project) : project.mainImage?.alt || project.title)
  const heroAlt = heroProject
    ? hideProjectLocation
      ? shownAlt(heroProject)
      : heroProject.mainImage?.alt || `${heroProject.title}${heroProject.location ? `, ${heroProject.location}` : ''}`
    : config.heroAlt

  // Proof strip: this space type first, topped up with other recent work.
  const strip = [...matching, ...others].slice(0, 3)
  const stripAllMatching = strip.length > 0 && strip.every(isMatch)

  return (
    <>
      <div className="page-wrap page-stack !pb-6">
        {/* Hero */}
        <section className="home-shell overflow-hidden p-0">
          <div className="grid lg:grid-cols-[1.05fr_.95fr] lg:items-stretch">
            <div className="flex flex-col justify-center gap-4 p-5 sm:gap-5 sm:p-10 lg:p-12">
              {polish ? (
                <p className="m-0 text-sm font-medium text-[var(--color-gray-100)]">{config.eyebrow}</p>
              ) : (
                <span className="soft-pill w-fit">{config.eyebrow}</span>
              )}
              <h1 className="page-title !text-[clamp(34px,4.6vw,60px)] max-w-[18ch]">{polish ? config.title.replace(/\.$/, '') : config.title}</h1>
              <p className="page-subtitle !text-[16px] sm:!text-[17px]">{config.summary}</p>
              <CtaButtons whatsappText={config.whatsappText} />
              <TrustLine estimatorLink={Boolean(estimator)} />
            </div>
            <div className="relative h-[190px] sm:h-[320px] lg:h-auto lg:min-h-[520px]">
              <Image
                src={heroSrc}
                alt={heroAlt}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 48vw"
              />
            </div>
          </div>
        </section>

        <SoundproofingNote {...config.soundproofing} />

        {/* Form first on mobile; sticky right column on desktop. */}
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:items-start">
          <aside
            id="consultation"
            className="home-shell scroll-mt-28 overflow-hidden rounded-[28px] p-4 sm:p-6 lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto"
          >
            {polish ? null : <p className="page-kicker">Free quote</p>}
            <h2 className={`page-card-title ${polish ? '' : 'mt-2'}`}>Tell us about your {config.spaceLabel}</h2>
            <p className="page-card-copy mt-2 !text-sm">Takes about two minutes. We reply within 1 hour. Rather chat? WhatsApp us using the button above.</p>
            <div className="mt-4">
              <TallyAttributionIframe
                baseUrl={TALLY_CONSULTATION_FORM_URL}
                title={`${config.eyebrow} consultation`}
                style={{ overflow: 'hidden', display: 'block' }}
              />
            </div>
          </aside>

          <div className="flex min-w-0 flex-col gap-6 lg:col-start-1 lg:row-start-1">
            {intro && intro.paragraphs.length > 0 ? (
              <section className="home-shell page-hero-shell">
                <h2 className="page-card-title max-w-[28ch]">{intro.title}</h2>
                <div className="mt-5 flex max-w-[68ch] flex-col gap-4">
                  {intro.paragraphs.map((paragraph) => (
                    <p className="m-0 text-base leading-7 text-[var(--color-gray-100)]" key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </section>
            ) : null}

            {afterIntro}

            {/* Problems */}
            <section className="home-shell page-hero-shell">
              {polish ? null : <span className="soft-pill w-fit">Sound familiar?</span>}
              <h2 className={`page-card-title max-w-[24ch] ${polish ? '' : 'mt-5'}`}>{config.problemTitle}</h2>
              {polish ? (
                <ul className="m-0 mt-6 grid list-none gap-x-8 p-0 sm:grid-cols-2">
                  {config.problems.map((problem) => (
                    <li className="border-t border-black/10 py-4 text-[15px] leading-6 text-black/75" key={problem}>
                      {problem}
                    </li>
                  ))}
                </ul>
              ) : (
                <ul className="m-0 mt-6 grid list-none gap-3 p-0 sm:grid-cols-2">
                  {config.problems.map((problem) => (
                    <li className="flex items-start gap-3 rounded-[18px] border border-black/8 bg-white/70 p-4" key={problem}>
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-amber-100 text-amber-700">
                        <TriangleAlert className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="text-sm leading-6 text-black/70">{problem}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* How we fix it */}
            <section className="home-shell page-hero-shell">
              {polish ? null : <span className="soft-pill w-fit">How we fix it</span>}
              <h2 className={`page-card-title max-w-[26ch] ${polish ? '' : 'mt-5'}`}>{config.approachTitle}</h2>
              <ol className="m-0 mt-6 grid list-none gap-5 p-0 md:grid-cols-3">
                {config.approach.map((item, index) => (
                  <li className="border-t border-black/10 pt-5" key={item.title}>
                    <span className={polish ? 'text-sm font-medium tabular-nums text-[var(--color-gray-200)]' : 'text-xs font-bold text-[var(--color-brand-orange)]'}>{polish ? index + 1 : `Step ${index + 1}`}</span>
                    <h3 className="mt-2 mb-0 text-lg font-semibold text-[var(--color-dark-100)]">{item.title}</h3>
                    <p className="mt-2 mb-0 text-sm leading-6 text-[var(--color-gray-100)]">{item.copy}</p>
                  </li>
                ))}
              </ol>
            </section>

            {/* Proof: real projects */}
            {strip.length > 0 ? (
              <section className="flex flex-col gap-4">
                <div className="flex flex-wrap items-end justify-between gap-3 px-1">
                  <h2 className="page-card-title">{stripAllMatching ? `Recent ${config.spaceLabel} projects` : 'Recent projects'}</h2>
                  <Link href="/projects" className="page-link">
                    See all projects <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  {strip.map((project) => (
                    <Link
                      key={project._id}
                      href={`/projects/${project.slug.current}`}
                      className="glass-card group overflow-hidden no-underline"
                    >
                      <span className="relative block aspect-[4/3] bg-black/5">
                        <Image
                          src={urlFor(project.mainImage!).width(640).height(480).url()}
                          alt={shownAlt(project)}
                          fill
                          sizes="(max-width: 640px) 100vw, 30vw"
                          placeholder="blur"
                          blurDataURL={IMAGE_BLUR_DATA_URL}
                          className="object-cover"
                        />
                      </span>
                      <span className="flex flex-col gap-1 p-4">
                        <span className="text-[17px] font-medium leading-tight text-[var(--color-dark-100)]" style={{ fontFamily: 'var(--font-heading)' }}>
                          {shownTitle(project)}
                        </span>
                        {project.location && !hideProjectLocation ? <span className="text-xs text-[var(--color-gray-200)]">{project.location}</span> : null}
                      </span>
                    </Link>
                  ))}
                </div>
              </section>
            ) : null}

            {/* Proof: real numbers from real jobs (matrix pages) */}
            {facts && facts.length > 0 ? (
              <section className="flex flex-col gap-4" aria-labelledby="real-jobs-facts">
                <h2 id="real-jobs-facts" className="page-card-title px-1">From real jobs</h2>
                <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2">
                  {facts.map((fact) => {
                    const source = withImage.find((project) => project.slug.current === fact.sourceProjectSlug)
                    return (
                      <li className="glass-card flex flex-col gap-1 p-5" key={`${fact.label}-${fact.sourceProjectSlug}`}>
                        <span className="text-[26px] font-medium leading-tight text-[var(--color-dark-100)]" style={{ fontFamily: 'var(--font-heading)' }}>{fact.value}</span>
                        <span className="text-sm leading-6 text-[var(--color-gray-100)]">{fact.label}</span>
                        {source ? (
                          <Link href={`/projects/${source.slug.current}`} className="text-xs text-[var(--color-gray-200)] underline underline-offset-4">
                            {shownTitle(source)}
                          </Link>
                        ) : null}
                      </li>
                    )
                  })}
                </ul>
              </section>
            ) : null}

            {/* Proof: testimonials */}
            {reviews.length > 0 ? (
              <section className="flex flex-col gap-4">
                <h2 className="page-card-title px-1">What clients say</h2>
                <div className="grid gap-4 md:grid-cols-3">
                  {reviews.slice(0, 3).map((item) => (
                    <figure key={`${item.authorName}-${item.company ?? ''}`} className="glass-card m-0 flex flex-col gap-3 p-5">
                      <span className="text-sm text-[var(--color-brand-orange)]" aria-label={`${item.rating ?? 5} out of 5 stars`}>
                        {'★'.repeat(Math.min(5, Math.max(1, item.rating ?? 5)))}
                      </span>
                      <blockquote className="m-0 text-sm leading-6 text-[var(--color-gray-100)]">“{item.review}”</blockquote>
                      <figcaption className="mt-auto text-sm">
                        <span className="font-semibold text-[var(--color-dark-100)]">{item.authorName}</span>
                        {item.company ? <span className="text-[var(--color-gray-200)]"> · {item.company}</span> : null}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </section>
            ) : null}

            {estimator ? <div>{estimator}</div> : null}

            {/* Price guide */}
            <section className="rounded-[28px] bg-[var(--color-dark-100)] p-6 text-white sm:p-8">
              {polish ? null : <p className="page-kicker !text-white/50">Price guide</p>}
              <h2 className={`${polish ? 'mt-0' : 'mt-3'} mb-0 text-[clamp(24px,2.4vw,32px)] font-medium leading-tight`} style={{ fontFamily: 'var(--font-heading)' }}>
                What it usually costs
              </h2>
              <p className="mt-4 mb-0 max-w-[60ch] text-base leading-7 text-white/75">{config.pricing}</p>
              <ul className="m-0 mt-6 grid list-none gap-3 p-0 sm:grid-cols-2">
                {[...config.proof, 'Installs usually take 1–2 days', '1-year warranty on panels'].map((item) => (
                  <li className="flex gap-3 text-sm text-white/80" key={item}>
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-brand-orange)]" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
              <p className="mt-6 mb-0 text-sm text-white/55">Prices include supply and installation. Your exact price comes after a free consultation. No obligation.</p>
              {relatedLinks.length > 0 ? (
                <p className="mt-3 mb-0 flex flex-wrap gap-x-4 gap-y-1 text-sm text-white/55">
                  <span>More on:</span>
                  {relatedLinks.map((link) => (
                    <Link key={link.href} href={link.href} className="text-white/80 underline underline-offset-4 hover:text-white">
                      {link.label}
                    </Link>
                  ))}
                  <Link href="/pricing" className="text-white/80 underline underline-offset-4 hover:text-white">
                    Pricing guide
                  </Link>
                </p>
              ) : null}
            </section>
          </div>
        </div>
      </div>

      <BrandScroller logos={brandLogos} />

      <div className="page-wrap page-stack !pt-6">
        <FAQ items={config.faq} title="Common questions" subtitle="Quick answers before you get in touch." flush />

        {related && (related.sameSolution.length > 0 || related.sameSpace.length > 0 || related.posts.length > 0) ? (
          <section className="home-shell page-hero-shell" aria-labelledby="related-pages">
            <h2 id="related-pages" className="page-card-title">Related</h2>
            <div className="mt-5 grid gap-6 md:grid-cols-3">
              {[
                { title: 'The same panels in other rooms', links: related.sameSolution },
                { title: 'More for this room', links: related.sameSpace },
                { title: 'Worth reading', links: related.posts },
              ]
                .filter((group) => group.links.length > 0)
                .map((group) => (
                  <div key={group.title}>
                    <h3 className="m-0 text-base font-semibold text-[var(--color-dark-100)]">{group.title}</h3>
                    <ul className="m-0 mt-3 flex list-none flex-col gap-2 p-0 text-sm">
                      {group.links.map((link) => (
                        <li key={link.href}>
                          <Link href={link.href} className="text-[var(--color-gray-100)] underline underline-offset-4 hover:text-[var(--color-dark-100)]">
                            {link.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
            </div>
          </section>
        ) : null}

        {/* Final CTA */}
        <section className="rounded-[28px] bg-[var(--color-dark-100)] p-6 text-white sm:p-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col gap-3">
              <h2 className="m-0 text-[clamp(26px,3vw,40px)] font-medium leading-tight" style={{ fontFamily: 'var(--font-heading)' }}>
                Ready to fix the echo?
              </h2>
              <p className="m-0 max-w-[52ch] text-base leading-7 text-white/70">
                Send us a few photos or a short video of your {config.spaceLabel}. We will tell you what it needs, what it will cost, and we will install it for you.
              </p>
              <TrustLine dark />
            </div>
            <div className="shrink-0">
              <CtaButtons whatsappText={config.whatsappText} dark />
            </div>
          </div>
        </section>
      </div>

      <Script src="https://tally.so/widgets/embed.js" strategy="afterInteractive" />
    </>
  )
}
