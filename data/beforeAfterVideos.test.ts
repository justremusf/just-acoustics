import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getFeaturedBeforeAfterVideos } from './beforeAfterVideos'

test('the homepage always shows three distinct clips in editorial order', () => {
  const featured = (selection?: unknown) => getFeaturedBeforeAfterVideos(selection).map(({ id }) => id)
  assert.deepEqual(featured(), ['elim', 'techcov', 'cafe'])
  assert.deepEqual(featured(['capital-asia-blue-room', 'cafe', 'techcov']), ['capital-asia-blue-room', 'cafe', 'techcov'])
  assert.deepEqual(featured(['capital-asia-blue-room', 'capital-asia-blue-room', 'unknown']), ['capital-asia-blue-room', 'elim', 'techcov'])
  assert.deepEqual(featured(['cafe', 'elim', 'techcov', 'capital-asia-blue-room']), ['cafe', 'elim', 'techcov'])
})
