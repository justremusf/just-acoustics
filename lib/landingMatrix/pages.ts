// One file per space keeps ~40 entries readable. Order here is only the file order; the hub sorts by
// lib/spaceOrder.ts (won revenue).
import type { MatrixPage } from './types'
import { PAGES as studios } from './studios'
import { PAGES as offices } from './offices'
import { PAGES as churchesHalls } from './churches-halls'
import { PAGES as schools } from './schools'
import { PAGES as homes } from './homes'
import { PAGES as restaurants } from './restaurants'
import { PAGES as gyms } from './gyms'
import { PAGES as clinics } from './clinics'

export const MATRIX_PAGES: MatrixPage[] = [
  ...studios,
  ...offices,
  ...churchesHalls,
  ...schools,
  ...homes,
  ...restaurants,
  ...gyms,
  ...clinics,
]
