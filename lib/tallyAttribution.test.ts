import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { attributionForLead, type Attribution } from './tallyAttribution'

const page = 'https://www.justacoustics.co/?utm_source=google&utm_medium=cpc&gad_source=1&gad_campaignid=2&gbraid=GB&gclid=GC'
const lead: Attribution = { gclid: 'GC', gbraid: 'GB', wbraid: 'WB', utm_source: 'google', utm_medium: 'cpc', landing_page: page, first_landing_page: page, referrer: page, lead_ref: 'JA-TEST1' }

test('ad consent on: the lead is untouched', () => {
  assert.deepEqual(attributionForLead(lead, 'all'), lead)
})

for (const consent of ['analytics_only', 'unset'] as const) {
  test(`${consent}: no Google click ID leaves the browser, the source stays`, () => {
    const safe = attributionForLead(lead, consent)
    assert.doesNotMatch(JSON.stringify(safe), /gclid|gbraid|wbraid|gad_|"GC"|"GB"|"WB"/)
    assert.equal(safe.landing_page, 'https://www.justacoustics.co/?utm_source=google&utm_medium=cpc')
    assert.equal(safe.utm_source, 'google')
    assert.equal(safe.lead_ref, 'JA-TEST1')
    assert.equal(lead.gclid, 'GC')
  })
}

test('an auto-tagged click with no UTMs still reads as google / cpc', () => {
  const safe = attributionForLead({ gclid: 'GC', landing_page: 'https://www.justacoustics.co/?gclid=GC' }, 'analytics_only')
  assert.equal(`${safe.utm_source} / ${safe.utm_medium}`, 'google / cpc')
  assert.equal(safe.landing_page, 'https://www.justacoustics.co/')
})

test('a broken URL holding a click ID is dropped', () => {
  assert.equal(attributionForLead({ landing_page: '/x?gclid=GC' }, 'unset').landing_page, '')
})
