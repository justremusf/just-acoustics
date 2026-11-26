import type { PaidSearchPageConfig } from '@/components/ads/PaidSearchLandingPage'

export type SolutionKey = 'wall-panels' | 'ceiling-panels' | 'echo-reduction' | 'printed-panels' | 'soundproofing'

export type MatrixSpaceKey =
  | 'studios'
  | 'offices'
  | 'churches-halls'
  | 'schools'
  | 'homes'
  | 'restaurants'
  | 'gyms'
  | 'clinics'

/** A real number from a real job. `sourceProjectSlug` must be one of the page's `projectSlugs`. */
export type MatrixFact = {
  label: string
  value: string
  sourceProjectSlug: string
}

export type MatrixPage = {
  /** URL slug under /acoustic-treatment/, e.g. 'acoustic-ceiling-panels-for-restaurants'. */
  slug: string
  solution: SolutionKey
  space: MatrixSpaceKey
  /** 'draft' pages 404. 'live' pages still 404 if `matrixPageProblems` finds a reason (thin content). */
  status: 'live' | 'draft'
  metaTitle: string
  metaDescription: string
  primaryKeyword: string
  /** Same config the six hand-written landers use. `projectSlugs` must be set: the real jobs that prove this cell. */
  config: PaidSearchPageConfig
  /** Unique paragraphs for this cell only (e.g. how ceiling panels are fixed in a restaurant). 80+ words in total. */
  /** Heading above the intro. Defaults to a generic one. */
  introTitle?: string
  intro?: string[]
  /** Real numbers from real jobs. */
  facts?: MatrixFact[]
  relatedPosts?: Array<{ href: string; label: string }>
}
