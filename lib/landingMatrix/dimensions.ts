/*
 * The two axes of the solution x space matrix. Adding a page never needs a change here; adding a
 * new solution or space does (and a new file per space in this folder).
 */
import type { ServiceKey, ServiceLink } from '@/lib/serviceLinks'
import type { MatrixSpaceKey, SolutionKey } from './types'

export type Solution = {
  key: SolutionKey
  /** Capitalised, for headings and lists. */
  label: string
  /** Lower case, for running text. */
  noun: string
}

export const SOLUTIONS: Record<SolutionKey, Solution> = {
  'wall-panels': { key: 'wall-panels', label: 'Wall panels', noun: 'wall panels' },
  'ceiling-panels': { key: 'ceiling-panels', label: 'Ceiling panels', noun: 'ceiling panels' },
  'echo-reduction': { key: 'echo-reduction', label: 'Echo reduction', noun: 'echo reduction' },
  'printed-panels': { key: 'printed-panels', label: 'Printed panels', noun: 'printed panels' },
  soundproofing: { key: 'soundproofing', label: 'Soundproofing', noun: 'soundproofing' },
}

export type MatrixSpace = {
  key: MatrixSpaceKey
  /** Plural, for headings and lists. */
  label: string
  /** Singular, lower case, for running text ("in a restaurant"). */
  noun: string
  /** /spaces/[slug] page slug; also the key into lib/spaceOrder.ts (won-revenue order). */
  spaceSlug: string
  /** Estimator space type in lib/priceGuide.ts. null = no estimator and no "from" price for this space. */
  estimatorSpace: string | null
  /** The hand-written lander that covers this space (lib/serviceLinks.ts). */
  serviceKey: ServiceKey
  spacesLink: ServiceLink
}

export const MATRIX_SPACES: Record<MatrixSpaceKey, MatrixSpace> = {
  studios: {
    key: 'studios', label: 'Studios', noun: 'studio', spaceSlug: 'studios',
    estimatorSpace: 'home-studio', serviceKey: 'studio',
    spacesLink: { href: '/spaces/studios', label: 'Music and home studios' },
  },
  offices: {
    key: 'offices', label: 'Offices', noun: 'office', spaceSlug: 'offices',
    estimatorSpace: 'office', serviceKey: 'office',
    spacesLink: { href: '/spaces/offices', label: 'Offices and meeting rooms' },
  },
  'churches-halls': {
    key: 'churches-halls', label: 'Churches and halls', noun: 'hall', spaceSlug: 'churches',
    estimatorSpace: 'church', serviceKey: 'church',
    spacesLink: { href: '/spaces/churches', label: 'Churches and event spaces' },
  },
  schools: {
    key: 'schools', label: 'Schools', noun: 'classroom', spaceSlug: 'education',
    estimatorSpace: 'school', serviceKey: 'school',
    spacesLink: { href: '/spaces/education', label: 'Education spaces' },
  },
  homes: {
    key: 'homes', label: 'Homes', noun: 'home', spaceSlug: 'homes',
    estimatorSpace: 'home', serviceKey: 'panels',
    spacesLink: { href: '/spaces/homes', label: 'Homes' },
  },
  restaurants: {
    key: 'restaurants', label: 'Restaurants', noun: 'restaurant', spaceSlug: 'restaurants',
    estimatorSpace: 'restaurant', serviceKey: 'restaurant',
    spacesLink: { href: '/spaces/restaurants', label: 'Restaurants, cafés and bars' },
  },
  gyms: {
    key: 'gyms', label: 'Gyms and studios for movement', noun: 'gym', spaceSlug: 'gym-and-activity-spaces',
    estimatorSpace: null, serviceKey: 'panels',
    spacesLink: { href: '/spaces/gym-and-activity-spaces', label: 'Gyms and activity spaces' },
  },
  clinics: {
    key: 'clinics', label: 'Clinics', noun: 'clinic', spaceSlug: 'clinics-and-healthcare',
    estimatorSpace: 'office', serviceKey: 'panels',
    spacesLink: { href: '/spaces/clinics-and-healthcare', label: 'Clinics and healthcare' },
  },
}
