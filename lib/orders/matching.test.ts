import { test } from 'node:test'
import assert from 'node:assert/strict'
import { matchPayments } from './matching'

const order = { id: 'o1', reference: 'JA-261213-ABC1', totalCents: 18500, createdAt: '2026-12-13T01:00:00Z' }
const payment = (reference: string) => ({ id: 't1', accountId: 'a', amountCents: 18500, reference, receivedAt: '2026-12-13T05:00:00Z' })

test('a payment that quotes the order reference marks the order paid', () => {
  const plan = matchPayments([order], [payment('PAYNOW JA-261213-ABC1')])
  assert.equal(plan.matches.length, 1)
  assert.equal(plan.reviews.length, 0)
})

test('an amount-only payment goes to manual review instead of marking the order paid', () => {
  const plan = matchPayments([order], [payment('TRANSFER FROM J TAN')])
  assert.equal(plan.matches.length, 0)
  assert.equal(plan.reviews.length, 1)
  assert.match(plan.reviews[0].reason, /no order reference/)
})

test('a reference with the wrong amount is flagged, not matched', () => {
  const plan = matchPayments([order], [{ ...payment('JA-261213-ABC1'), amountCents: 100 }])
  assert.equal(plan.matches.length, 0)
  assert.equal(plan.reviews.length, 1)
})
