import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { safePostHogUrl } from './sitePostHog'

test('PostHog URLs omit private order links and query values', () => {
  const origin = 'https://www.justacoustics.co'
  assert.equal(safePostHogUrl('/orders/access/example-secret?token=secret', origin), origin + '/orders/status')
  assert.equal(safePostHogUrl('/thank-you?submission_id=secret#private', origin), origin + '/thank-you')
  assert.equal(safePostHogUrl('https://wa.me/12345?text=private', origin), 'https://wa.me')
  assert.equal(safePostHogUrl('mailto:person@example.com', origin), '')
  assert.equal(safePostHogUrl('/pricing', origin), origin + '/pricing')
})
