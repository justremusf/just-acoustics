import type { ServiceLink } from '@/lib/serviceLinks'
import { findSpaceType } from '@/lib/priceGuide'
import { sortBySpacePriority } from '@/lib/spaceOrder'
import type { Project } from '@/lib/types'
import { MATRIX_SPACES, SOLUTIONS } from './dimensions'
import { matrixPageProblems } from './guard'
import { MATRIX_PAGES } from './pages'
import type { MatrixPage } from './types'

export * from './types'
export * from './dimensions'
export * from './guard'
export { MATRIX_PAGES } from './pages'

export const MATRIX_BASE_PATH = '/acoustic-treatment'

export function matrixPagePath(page: MatrixPage) {
  return `${MATRIX_BASE_PATH}/${page.slug}`
}

export function matrixPageLabel(page: MatrixPage) {
  return `${SOLUTIONS[page.solution].label} for ${MATRIX_SPACES[page.space].label.toLowerCase()}`
}

/**
 * Pages that may be published: `status: 'live'` AND no guard problems. Everything else 404s and stays
 * out of the sitemap. If Sanity returned no projects at all (an outage), the project proof check is
 * skipped rather than 404ing every page until the next deploy; all other guard checks still apply.
 */
export function publishableMatrixPages(projects: Project[]): MatrixPage[] {
  const outage = projects.length === 0
  return MATRIX_PAGES.filter((page) => {
    if (page.status !== 'live') return false
    const problems = matrixPageProblems(page, projects, MATRIX_PAGES)
    const relevant = outage ? problems.filter((problem) => !/real project/.test(problem)) : problems
    if (relevant.length) {
      console.warn(`[matrix] ${page.slug} held back: ${relevant.join('; ')}`)
      return false
    }
    return true
  })
}

export function findPublishablePage(slug: string, projects: Project[]) {
  return publishableMatrixPages(projects).find((page) => page.slug === slug)
}

export function matrixRelated(page: MatrixPage, live: MatrixPage[]) {
  const toLink = (p: MatrixPage): ServiceLink => ({ href: matrixPagePath(p), label: matrixPageLabel(p) })
  return {
    sameSolution: live.filter((p) => p.slug !== page.slug && p.solution === page.solution).map(toLink),
    sameSpace: live.filter((p) => p.slug !== page.slug && p.space === page.space).map(toLink),
    posts: page.relatedPosts ?? [],
  }
}

/** Live pages grouped by space, in won-revenue order (lib/spaceOrder.ts). */
export function groupBySpace(live: MatrixPage[]) {
  const spaces = sortBySpacePriority(Object.values(MATRIX_SPACES), (space) => space.spaceSlug)
  return spaces
    .map((space) => ({ space, pages: live.filter((page) => page.space === space.key) }))
    .filter((group) => group.pages.length > 0)
}

/** Lowest typical installed price for the page's space, from lib/priceGuide.ts (undefined when the space has no entry). */
export function matrixMinPrice(page: MatrixPage): number | undefined {
  const type = findSpaceType(MATRIX_SPACES[page.space].estimatorSpace)
  if (!type) return undefined
  return Math.min(...Object.values(type.prices).map((entry) => entry.low))
}
