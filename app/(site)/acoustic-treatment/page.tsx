import type { Metadata } from 'next'
import Link from 'next/link'
import { getPaidSearchData } from '@/lib/paidSearchData'
import { groupBySpace, matrixPageLabel, matrixPagePath, publishableMatrixPages } from '@/lib/landingMatrix'
import { breadcrumbJsonLd, pageMetadata, serializeJsonLd } from '@/lib/seo'
import { SERVICE_PAGES } from '@/lib/serviceLinks'

export const revalidate = 86400

export const metadata: Metadata = pageMetadata({
  title: 'Acoustic Treatment by Room and by Panel Type',
  description: 'Find the right acoustic treatment for your room in Singapore: studios, offices, halls, schools, homes and restaurants, by wall panels, ceiling panels and more.',
  path: '/acoustic-treatment',
})

export default async function Page() {
  const { projects } = await getPaidSearchData()
  const groups = groupBySpace(publishableMatrixPages(projects))
  const landers = Object.values(SERVICE_PAGES)

  return (
    <div className="page-wrap page-stack">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd([{ name: 'Acoustic treatment', path: '/acoustic-treatment' }])) }}
      />
      <section className="home-shell page-hero-shell">
        <h1 className="page-title !text-[clamp(32px,4.2vw,54px)] max-w-[22ch]">Acoustic treatment by room and by panel type</h1>
        <p className="page-subtitle mt-4 max-w-[60ch]">
          Pick the room you are treating, then the kind of panel. Each page shows real Singapore jobs, typical prices and what the panels will and will not fix.
        </p>
      </section>

      {groups.map(({ space, pages }) => (
        <section className="home-shell page-hero-shell" key={space.key} aria-labelledby={`space-${space.key}`}>
          <h2 id={`space-${space.key}`} className="page-card-title">{space.label}</h2>
          <ul className="m-0 mt-4 flex list-none flex-col gap-2 p-0 text-base">
            {pages.map((page) => (
              <li key={page.slug}>
                <Link href={matrixPagePath(page)} className="text-[var(--color-dark-100)] underline underline-offset-4">
                  {matrixPageLabel(page)}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section className="home-shell page-hero-shell" aria-labelledby="main-guides">
        <h2 id="main-guides" className="page-card-title">Main guides by room</h2>
        <ul className="m-0 mt-4 flex list-none flex-col gap-2 p-0 text-base">
          {landers.map((lander) => (
            <li key={lander.href}>
              <Link href={lander.href} className="text-[var(--color-dark-100)] underline underline-offset-4">{lander.label}</Link>
            </li>
          ))}
          <li>
            <Link href="/pricing" className="text-[var(--color-dark-100)] underline underline-offset-4">Pricing guide</Link>
          </li>
        </ul>
      </section>
    </div>
  )
}
