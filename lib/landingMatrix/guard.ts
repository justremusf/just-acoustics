/*
 * Thin-content guard. A programmatic page only goes live when it carries real proof and unique copy.
 * `matrixPageProblems` returns the reasons a page must NOT be published; any reason means the page is
 * treated as a draft (no static params, no sitemap entry, so it 404s) whatever its `status` says.
 *
 * Plain module: no server-only imports, so scripts/check-matrix.mjs can run it offline under tsx.
 */
import type { Project } from '@/lib/types'
import { SPACE_TYPES } from '@/lib/priceGuide'
import { MATRIX_SPACES, SOLUTIONS } from './dimensions'
import type { MatrixPage } from './types'

export const MIN_REAL_PROJECTS = 2
export const MIN_INTRO_WORDS = 80
export const MIN_FAQ = 3
export const MAX_SIMILARITY = 0.6
export const MAX_META_TITLE = 70
export const MAX_META_DESCRIPTION = 165

/**
 * Every price figure (SGD) the matrix copy may quote: the owner-confirmed table in lib/priceGuide.ts,
 * plus figures already published on the six hand-written landers and the "from S$185" panel price.
 */
export const ALLOWED_PRICE_FIGURES: ReadonlySet<number> = new Set([
  ...SPACE_TYPES.flatMap((space) =>
    Object.values(space.prices).flatMap((entry) => (entry.high != null ? [entry.low, entry.high] : [entry.low])),
  ),
  1000, 1500, 2000, 2500, 3000, 3500, 4000, 6000, 15000, 40000, // landers
  185, // "from S$185 each" on /acoustic-panels-singapore
])

const BANNED_WORDS = /\b(factory|factories|overseas|china|cheap|cheaper|cheapest)\b/i
// Promises the panels cannot keep.
const PROMISE = /\b(will|can|to|we)\s+soundproof\b|\bsoundproofed\b|\b(fully|completely|totally)\s+soundproof|\bblocks?\s+(all\s+)?(the\s+)?(noise|sound)\b|\bguarantee/i
const NEGATION = /\b(not|no|never|don'?t|doesn'?t|won'?t|can'?t|cannot|isn'?t|need|needs|without|instead|rather|different|separate)\b/i
const PLACE_NAMES = [
  'Chinatown', 'Balestier', 'Bahru', 'Jurong', 'Tampines', 'Orchard', 'Bugis', 'Woodlands', 'Punggol', 'Sengkang',
  'Bishan', 'Toa Payoh', 'Clementi', 'Bukit', 'Serangoon', 'Pasir Ris', 'Pasir Panjang', 'Marina', 'Raffles',
  'Tanjong Pagar', 'Novena', 'Katong', 'Kallang', 'Yishun', 'Hougang', 'Changi', 'Ang Mo Kio', 'Queenstown',
  'Holland Village', 'Geylang', 'Paya Lebar', 'Buona Vista', 'Alexandra', 'Sentosa', 'Dempsey', 'Telok Ayer',
  'Boat Quay', 'Clarke Quay', 'Robertson', 'Kampong Glam', 'Tiong Bahru', 'Harbourfront', 'Outram', 'Lavender',
]
const PLACE_PATTERN = new RegExp(`\\b(${PLACE_NAMES.join('|')})\\b`, 'i')
const ADDRESS_PATTERNS: RegExp[] = [
  /\b\d{6}\b/, // postal code
  /#\d{1,3}-\d{1,4}\b/, // unit number
  /\b\d+[A-Za-z]?\s+(?:[A-Z][a-z]+\s+){1,3}(?:Road|Rd|Street|St|Avenue|Ave|Drive|Lane|Crescent|Boulevard|Way|Walk|Close|Link)\b/,
  /\b(?:Blk|Block)\s+\d+/i,
]

/** Every client-facing string on the page except the dedicated soundproofing explainer. */
export function pageCopy(page: MatrixPage): string[] {
  const c = page.config
  return [
    page.metaTitle, page.metaDescription, page.primaryKeyword,
    c.eyebrow, c.title, c.summary, c.whatsappText, c.heroAlt,
    c.problemTitle, ...c.problems,
    c.approachTitle, ...c.approach.flatMap((a) => [a.title, a.copy]),
    c.pricing, ...c.proof,
    ...c.faq.flatMap((f) => [f.q, f.a]),
    ...(page.intro ?? []),
    ...(page.facts ?? []).flatMap((f) => [f.label, f.value]),
    ...(page.relatedPosts ?? []).map((p) => p.label),
  ]
}

/** Text that decides whether two pages are "the same page": title, summary, problems, approach, intro, FAQ. */
export function similarityText(page: MatrixPage): string {
  const c = page.config
  return [
    c.title, c.summary, ...c.problems, ...c.approach.flatMap((a) => [a.title, a.copy]),
    ...(page.intro ?? []), ...c.faq.flatMap((f) => [f.q, f.a]),
  ].join(' ')
}

export function words(text: string): string[] {
  return text.toLowerCase().replace(/[^a-z0-9$\s]/g, ' ').split(/\s+/).filter(Boolean)
}

export function wordCount(text: string): number {
  return words(text).length
}

export function shingles(text: string, size = 3): Set<string> {
  const w = words(text)
  const out = new Set<string>()
  for (let i = 0; i + size <= w.length; i += 1) out.add(w.slice(i, i + size).join(' '))
  return out
}

export function jaccard(a: Set<string>, b: Set<string>): number {
  if (!a.size || !b.size) return 0
  let shared = 0
  for (const item of a) if (b.has(item)) shared += 1
  return shared / (a.size + b.size - shared)
}

/** Share of A's shingles that also appear in B (used against the big hand-written landers). */
export function containment(a: Set<string>, b: Set<string>): number {
  if (!a.size) return 0
  let shared = 0
  for (const item of a) if (b.has(item)) shared += 1
  return shared / a.size
}

export function maxSimilarity(page: MatrixPage, others: MatrixPage[]): { slug: string; score: number } | null {
  const mine = shingles(similarityText(page))
  let best: { slug: string; score: number } | null = null
  for (const other of others) {
    if (other === page || other.slug === page.slug) continue
    const score = jaccard(mine, shingles(similarityText(other)))
    if (!best || score > best.score) best = { slug: other.slug, score }
  }
  return best
}

function priceProblems(texts: string[]): string[] {
  const bad = new Set<string>()
  for (const text of texts) {
    for (const match of text.matchAll(/S?\$\s?(\d[\d,]*)/g)) {
      const amount = Number(match[1].replace(/,/g, ''))
      if (!ALLOWED_PRICE_FIGURES.has(amount)) bad.add(match[0])
    }
  }
  return [...bad].map((figure) => `price figure ${figure} is not in lib/priceGuide.ts or the existing landers`)
}

function soundproofProblems(page: MatrixPage): string[] {
  const out: string[] = []
  // The soundproofing explainer (config.soundproofing) is the one place the word is allowed freely.
  for (const text of pageCopy(page)) {
    if (PROMISE.test(text)) out.push(`promises soundproofing: "${text.slice(0, 80)}"`)
    for (const sentence of text.split(/(?<=[.!?])\s+/)) {
      if (/soundproof/i.test(sentence) && !NEGATION.test(sentence) && !isSoundproofingPage(page)) {
        out.push(`"soundproof" used outside the soundproofing explainer: "${sentence.slice(0, 80)}"`)
      }
    }
  }
  return out
}

function isSoundproofingPage(page: MatrixPage) {
  return page.solution === 'soundproofing'
}

/** Copy rules that need no project data: banned words, promises, locations, prices. */
export function copyProblems(page: MatrixPage): string[] {
  const texts = pageCopy(page)
  const out: string[] = []
  for (const text of texts) {
    const banned = text.match(BANNED_WORDS)
    if (banned) out.push(`banned word "${banned[0]}" in: "${text.slice(0, 80)}"`)
    const place = text.match(PLACE_PATTERN)
    if (place) out.push(`names a place "${place[0]}" in: "${text.slice(0, 80)}"`)
    for (const pattern of ADDRESS_PATTERNS) {
      const hit = text.match(pattern)
      if (hit) out.push(`looks like an address "${hit[0]}" in: "${text.slice(0, 80)}"`)
    }
  }
  out.push(...soundproofProblems(page))
  out.push(...priceProblems([...texts, page.config.soundproofing.fixes, page.config.soundproofing.doesNot]))
  return [...new Set(out)]
}

function present(value: unknown): boolean {
  return typeof value === 'string' ? value.trim().length > 0 : Boolean(value)
}

/** Everything that can be checked offline (no Sanity): required fields, duplicates, copy rules, similarity. */
export function structuralProblems(page: MatrixPage, allPages: MatrixPage[]): string[] {
  const out: string[] = []
  const c = page.config

  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(page.slug ?? '')) out.push('slug must be lower-case kebab-case')
  if (!(page.solution in SOLUTIONS)) out.push(`unknown solution "${page.solution}"`)
  if (!(page.space in MATRIX_SPACES)) out.push(`unknown space "${page.space}"`)
  for (const field of ['metaTitle', 'metaDescription', 'primaryKeyword'] as const) {
    if (!present(page[field])) out.push(`${field} is missing`)
  }
  if (page.metaTitle && page.metaTitle.length > MAX_META_TITLE) out.push(`metaTitle is ${page.metaTitle.length} characters (max ${MAX_META_TITLE})`)
  if (page.metaDescription && page.metaDescription.length > MAX_META_DESCRIPTION) out.push(`metaDescription is ${page.metaDescription.length} characters (max ${MAX_META_DESCRIPTION})`)

  const requiredConfig = ['eyebrow', 'title', 'summary', 'projectCategory', 'spaceLabel', 'whatsappText', 'heroImage', 'heroAlt', 'problemTitle', 'approachTitle', 'pricing'] as const
  for (const field of requiredConfig) if (!present(c?.[field])) out.push(`config.${field} is missing`)
  if (!present(c?.soundproofing?.fixes) || !present(c?.soundproofing?.doesNot)) out.push('config.soundproofing needs both fixes and doesNot')
  if (!c?.projectSlugs?.length) out.push('config.projectSlugs must list the real projects that prove this cell')
  if ((c?.problems?.length ?? 0) < 2) out.push('config.problems needs at least 2 items')
  if ((c?.approach?.length ?? 0) !== 3) out.push('config.approach needs exactly 3 steps')
  if ((c?.proof?.length ?? 0) < 2) out.push('config.proof needs at least 2 items')

  // Distinct per page.
  const others = allPages.filter((other) => other !== page)
  for (const field of ['slug', 'metaTitle', 'metaDescription', 'primaryKeyword'] as const) {
    const value = page[field]?.trim().toLowerCase()
    if (value && others.some((other) => other[field]?.trim().toLowerCase() === value)) out.push(`${field} is duplicated on another page`)
  }

  if ((c?.faq?.length ?? 0) < MIN_FAQ) out.push(`FAQ has ${c?.faq?.length ?? 0} items (need ${MIN_FAQ}+)`)
  const introWords = wordCount((page.intro ?? []).join(' '))
  if (introWords < MIN_INTRO_WORDS) out.push(`intro is ${introWords} words (need ${MIN_INTRO_WORDS}+)`)

  for (const fact of page.facts ?? []) {
    if (!c?.projectSlugs?.includes(fact.sourceProjectSlug)) out.push(`fact "${fact.label}" cites ${fact.sourceProjectSlug}, which is not in projectSlugs`)
  }

  if (c) out.push(...copyProblems(page))

  const similar = maxSimilarity(page, others)
  if (similar && similar.score > MAX_SIMILARITY) {
    out.push(`copy is ${Math.round(similar.score * 100)}% similar to ${similar.slug} (max ${Math.round(MAX_SIMILARITY * 100)}%)`)
  }
  return out
}

/** Projects named in `projectSlugs` that exist in Sanity and have a photo. */
export function resolveProofProjects(page: MatrixPage, projects: Project[]): Project[] {
  const wanted = new Set(page.config.projectSlugs ?? [])
  return projects.filter((project) => wanted.has(project.slug?.current) && project.mainImage?.asset)
}

/**
 * Reasons this page must NOT be published (empty array = safe to publish).
 * `projects` are the real Sanity projects; pass the full MATRIX_PAGES as `allPages` for duplicate checks.
 */
export function matrixPageProblems(page: MatrixPage, projects: Project[], allPages: MatrixPage[]): string[] {
  const out = structuralProblems(page, allPages)
  const proof = resolveProofProjects(page, projects)
  if (proof.length < MIN_REAL_PROJECTS) {
    out.unshift(`only ${proof.length} real project(s) with a photo resolved from projectSlugs (need ${MIN_REAL_PROJECTS}+)`)
  }
  const found = new Set(projects.map((project) => project.slug?.current))
  for (const fact of page.facts ?? []) {
    if (!found.has(fact.sourceProjectSlug)) out.push(`fact "${fact.label}" cites ${fact.sourceProjectSlug}, which is not a real project`)
  }
  return out
}
