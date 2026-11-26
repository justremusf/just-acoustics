import { test } from 'node:test'
import assert from 'node:assert/strict'
import { displayProjectAlt, displayProjectTitle, PROJECT_TITLE_ALIASES } from './projectTitles'

// The Sanity titles that carry a client location (checked against the live dataset on 26 Nov 2026).
const SANITY_TITLES: Record<string, string> = {
  'rise-bakehouse-chinatown': 'Rise Bakehouse, Chinatown',
  'baconking-balestier': 'BaconKing Korean BBQ, Balestier',
  'acqua-e-farina': 'Acqua E Farina, Keong Saik',
  'ppp-coffee-new-bahru': 'PPP Coffee (New Bahru)',
  'schola-pilates-studio': 'Schola Pilates Studio, Sennett Estate',
  'drone-centre-grantral-mall': 'Drone Training Centre, Grantral Mall',
  'pasir-pajang-church-of-christ': 'Pasir Pajang Church of Christ',
}
const PLACES = /chinatown|balestier|keong saik|bahru|sennett|grantral|pajang|panjang|chijmes|marina|macpherson/i

const project = (slug: string, title: string, alt?: string) => ({ title, slug: { current: slug }, mainImage: alt ? { alt } : null })

test('every aliased project shows a title with no place in it', () => {
  for (const [slug, title] of Object.entries(SANITY_TITLES)) {
    const shown = displayProjectTitle(project(slug, title))
    assert.equal(shown, PROJECT_TITLE_ALIASES[slug])
    assert.doesNotMatch(shown, PLACES, slug)
  }
})

test('image alt text swaps the title for the alias, including before/after alts', () => {
  const p = project('rise-bakehouse-chinatown', 'Rise Bakehouse, Chinatown')
  assert.equal(displayProjectAlt(p, 'Rise Bakehouse, Chinatown: acoustic panels installed by Just Acoustics'), 'Rise Bakehouse: acoustic panels installed by Just Acoustics')
  assert.equal(displayProjectAlt(p, 'Rise Bakehouse, Chinatown before acoustic treatment'), 'Rise Bakehouse before acoustic treatment')
})

test('an alt that does not contain the title falls back to the alias', () => {
  assert.equal(displayProjectAlt(project('ppp-coffee-new-bahru', 'PPP Coffee (New Bahru)'), 'Dining area'), 'PPP Coffee')
})

test('projects without an alias are returned unchanged', () => {
  const p = project('dough-cafe', 'Dough Cafe', 'Dough Cafe')
  assert.equal(displayProjectTitle(p), 'Dough Cafe')
  assert.equal(displayProjectAlt(p), 'Dough Cafe')
  assert.equal(displayProjectAlt(project('x', 'Some Title')), 'Some Title')
})
