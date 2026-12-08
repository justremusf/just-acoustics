/*
 * Internal links between the service landing pages, the /spaces pages and blog articles.
 * Plain module (no 'use client') so server and client components can both import it.
 */

import { findSpaceType } from '@/lib/priceGuide'

export type ServiceLink = {
  href: string
  label: string
}

export type ServicePage = ServiceLink & {
  /** Estimator space type in lib/priceGuide.ts, used for the "from" price in Service schema. */
  priceSpace?: string
}

// Ordered by won revenue (lib/spaceOrder.ts): studios, offices, churches, schools, homes, restaurants.
export const SERVICE_PAGES = {
  studio: { href: '/studio-acoustic-treatment', label: 'Studio acoustic treatment in Singapore', priceSpace: 'home-studio' },
  office: { href: '/office-acoustic-treatment', label: 'Office acoustic treatment in Singapore', priceSpace: 'office' },
  church: { href: '/church-acoustics', label: 'Church acoustic treatment in Singapore', priceSpace: 'church' },
  school: { href: '/school-acoustic-treatment', label: 'School and classroom acoustics in Singapore', priceSpace: 'school' },
  panels: { href: '/acoustic-panels-singapore', label: 'Acoustic panels in Singapore', priceSpace: 'home' },
  restaurant: { href: '/restaurant-echo-reduction', label: 'Restaurant echo reduction in Singapore', priceSpace: 'restaurant' },
} satisfies Record<string, ServicePage>

export type ServiceKey = keyof typeof SERVICE_PAGES

/** Money pages that are not a room-type lander: kept out of SERVICE_PAGES so lists of landers stay unchanged. */
export const MONEY_PAGES = {
  fitness: { href: '/acoustic-treatment/acoustic-panels-for-gyms-and-pilates-studios', label: 'Acoustic panels for gyms and pilates studios' },
  soundproofing: { href: '/soundproofing-singapore', label: 'Soundproofing in Singapore: doors, windows and panels' },
  pricing: { href: '/pricing', label: 'Acoustic panel prices in Singapore' },
} satisfies Record<string, ServicePage>

/** Footer "Services" group, in won-revenue order. */
export const FOOTER_SERVICE_LINKS: ServiceLink[] = [
  { href: SERVICE_PAGES.studio.href, label: 'Studio Acoustics' },
  { href: SERVICE_PAGES.office.href, label: 'Office Acoustics' },
  { href: SERVICE_PAGES.church.href, label: 'Church Acoustics' },
  { href: SERVICE_PAGES.school.href, label: 'School Acoustics' },
  { href: SERVICE_PAGES.panels.href, label: 'Acoustic Panels Singapore' },
  { href: SERVICE_PAGES.restaurant.href, label: 'Restaurant Echo Reduction' },
  { href: MONEY_PAGES.soundproofing.href, label: 'Soundproofing Singapore' },
  { href: MONEY_PAGES.pricing.href, label: 'Acoustic Panel Prices' },
  { href: '/acoustic-treatment', label: 'Acoustic Treatment by Room' },
  { href: '/acoustic-panel-calculator', label: 'Panel Calculator' },
]

/** /spaces/[slug] → matching service landing page. */
const SERVICE_BY_SPACE_SLUG: Record<string, ServiceKey> = {
  offices: 'office',
  restaurants: 'restaurant',
  education: 'school',
  churches: 'church',
  homes: 'panels',
  studios: 'studio',
  'clinics-and-healthcare': 'panels',
  'retail-and-showrooms': 'panels',
  'hotels-and-hospitality': 'restaurant',
  'event-venues': 'panels',
}

export function serviceForSpace(spaceSlug: string): ServicePage | null {
  const key = SERVICE_BY_SPACE_SLUG[spaceSlug]
  return key ? SERVICE_PAGES[key] : null
}

/** Service landing page → matching /spaces pages. */
export const SPACE_LINKS_BY_SERVICE: Record<ServiceKey, ServiceLink[]> = {
  studio: [{ href: '/spaces/studios', label: 'Music and home studios' }],
  office: [{ href: '/spaces/offices', label: 'Offices and meeting rooms' }],
  restaurant: [{ href: '/spaces/restaurants', label: 'Restaurants, cafés and bars' }],
  school: [{ href: '/spaces/education', label: 'Education spaces' }],
  church: [{ href: '/spaces/churches', label: 'Churches and event spaces' }],
  panels: [{ href: '/spaces/homes', label: 'Homes' }],
}

/** Lowest typical installed price for a service page, from the owner-confirmed price guide. */
export function minPriceForService(key: ServiceKey): number | undefined {
  const space = findSpaceType(SERVICE_PAGES[key].priceSpace)
  if (!space) return undefined
  return Math.min(...Object.values(space.prices).map((entry) => entry.low))
}

/** Topic (lib/resourceTopics.ts) → service page. */
const SERVICE_BY_TOPIC: Record<string, ServiceKey> = {
  'office-acoustics': 'office',
  'restaurant-noise': 'restaurant',
  'worship-spaces': 'church',
}

/** Articles on the panels head term; they get a prominent link to /acoustic-panels-singapore near the top. */
export const PANELS_HEAD_TERM = /acoustic-panels?-singapore|sound-absorbing-panels?|acoustic-panels?-price/

/** Slug keywords take precedence over the broad topic so e.g. a classroom guide links to schools. */
const SERVICE_BY_SLUG_KEYWORD: Array<[RegExp, ServiceKey]> = [
  [/church|worship|sanctuar/, 'church'],
  [/home-studio|recording|podcast|piano|drum|music-studio|music-room/, 'studio'],
  [/home-office|hdb|condo/, 'panels'],
  [/classroom|school|tuition|training-room/, 'school'],
  [/restaurant|cafe|f-and-b|bar-/, 'restaurant'],
  [/office|meeting-room|conference/, 'office'],
  // Head-term articles ("acoustic panels singapore price", "sound absorbing panels singapore") point at
  // the panels page so Google sees one page for the head term, not three competing ones.
  [PANELS_HEAD_TERM, 'panels'],
]

/** Slugs routed to a money page that is not a room-type lander (checked before the room-type keywords). */
const MONEY_PAGE_BY_SLUG_KEYWORD: Array<[RegExp, ServicePage]> = [
  [/soundproof|neighbou?r|noise-from|sound-insulation|sound-transmission|acoustic-doors?|door-seal/, MONEY_PAGES.soundproofing],
  [/gym|fitness|pilates|yoga|dance-studio|spin-studio/, MONEY_PAGES.fitness],
]

/** The one commercial page a blog article should point to. */
export function serviceForArticle(slug: string, topic?: string): ServicePage {
  const money = MONEY_PAGE_BY_SLUG_KEYWORD.find(([pattern]) => pattern.test(slug))?.[1]
  if (money) return money
  const byKeyword = SERVICE_BY_SLUG_KEYWORD.find(([pattern]) => pattern.test(slug))?.[1]
  const key = byKeyword ?? (topic ? SERVICE_BY_TOPIC[topic] : undefined) ?? 'panels'
  return SERVICE_PAGES[key]
}

/** Cost-intent articles (price, cost, "how much") get a lead link to the pricing page, the page that ranks for money searches. */
export const PRICE_INTENT = /price|pricing|cost|how-much|expensive|cheap|budget|quote/

/** Lead link shown under an article's header: the panels page for head terms, the pricing page for cost questions. */
export function leadServiceForArticle(slug: string): ServicePage | undefined {
  if (PRICE_INTENT.test(slug)) return MONEY_PAGES.pricing
  if (PANELS_HEAD_TERM.test(slug)) return SERVICE_PAGES.panels
  return undefined
}
