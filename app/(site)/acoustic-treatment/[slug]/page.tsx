import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import PaidSearchLandingPage from '@/components/ads/PaidSearchLandingPage'
import PriceEstimator from '@/components/estimator/LazyPriceEstimator'
import {
  MATRIX_SPACES, SOLUTIONS, findPublishablePage, matrixMinPrice, matrixPagePath, matrixRelated, publishableMatrixPages,
} from '@/lib/landingMatrix'
import { getPaidSearchData } from '@/lib/paidSearchData'
import { breadcrumbJsonLd, pageMetadata, serializeJsonLd, serviceJsonLd } from '@/lib/seo'
import { SERVICE_PAGES, SPACE_LINKS_BY_SERVICE } from '@/lib/serviceLinks'
import { getAllProjects } from '@/sanity/lib/queries'
import type { Project } from '@/lib/types'

// Only pages that pass the thin-content guard (lib/landingMatrix/guard.ts) exist; everything else 404s.
export const dynamicParams = false
export const revalidate = 86400

type Params = { slug: string }

export async function generateStaticParams(): Promise<Params[]> {
  const projects = ((await getAllProjects().catch(() => [])) ?? []) as Project[]
  return publishableMatrixPages(projects).map((page) => ({ slug: page.slug }))
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params
  const projects = ((await getAllProjects().catch(() => [])) ?? []) as Project[]
  const page = findPublishablePage(slug, projects)
  if (!page) return {}
  return pageMetadata({ title: page.metaTitle, description: page.metaDescription, path: matrixPagePath(page) })
}

export default async function Page({ params }: { params: Promise<Params> }) {
  const { slug } = await params
  const data = await getPaidSearchData()
  const page = findPublishablePage(slug, data.projects)
  if (!page) notFound()

  const space = MATRIX_SPACES[page.space]
  const solution = SOLUTIONS[page.solution]
  const path = matrixPagePath(page)
  const live = publishableMatrixPages(data.projects)
  const related = matrixRelated(page, live)
  // Always point to the room's main guide, so the block is useful before more matrix pages exist.
  related.sameSpace.unshift({ href: SERVICE_PAGES[space.serviceKey].href, label: SERVICE_PAGES[space.serviceKey].label })

  // The FAQPage schema is emitted by the FAQ component inside PaidSearchLandingPage, as on the
  // six hand-written landers, so it is not added here.
  const jsonLd = [
    serviceJsonLd({
      name: `${solution.label} for ${space.label.toLowerCase()} in Singapore`,
      description: page.config.summary,
      path,
      minPrice: matrixMinPrice(page),
    }),
    breadcrumbJsonLd([
      { name: 'Acoustic treatment', path: '/acoustic-treatment' },
      { name: page.metaTitle, path },
    ]),
  ]

  return (
    <>
      {jsonLd.map((item) => (
        <script key={item['@type']} type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(item) }} />
      ))}
      <PaidSearchLandingPage
        config={page.config}
        {...data}
        relatedLinks={SPACE_LINKS_BY_SERVICE[space.serviceKey]}
        estimator={space.estimatorSpace ? <PriceEstimator defaultSpace={space.estimatorSpace} compact id="estimator" /> : undefined}
        intro={page.intro?.length ? { title: page.introTitle ?? 'How it works on a real job', paragraphs: page.intro } : undefined}
        facts={page.facts}
        related={related}
        hideProjectLocation
        polish
      />
    </>
  )
}
