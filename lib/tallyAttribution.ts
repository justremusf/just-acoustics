import { readAnalyticsConsent } from '@/lib/analyticsConsent'

export const ATTRIBUTION_STORAGE_KEY = 'ja_attribution_v1'

export const ATTRIBUTION_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'utm_id',
  'gclid',
  'gbraid',
  'wbraid',
  'fbclid',
  'ttclid',
  'campaign_id',
  'ad_group_id',
  'ad_id',
  'landing_page',
  'first_landing_page',
  'referrer',
  'first_touch_at',
  'last_touch_at',
  'consent_state',
] as const

const CLICK_ID_KEYS = ['gclid', 'gbraid', 'wbraid', 'fbclid', 'ttclid'] as const
const GOOGLE_ENTITY_KEYS = ['campaign_id', 'ad_group_id', 'ad_id'] as const
const UTM_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'utm_id',
] as const

/** Google's own click identifiers. They only leave the browser while ad consent is on. */
const GOOGLE_AD_PARAMS = ['gclid', 'gbraid', 'wbraid', 'gclsrc', 'gad_source', 'gad_campaignid'] as const
const URL_KEYS = ['landing_page', 'first_landing_page', 'referrer'] as const

export type AttributionKey = (typeof ATTRIBUTION_KEYS)[number]
export type Attribution = Partial<Record<AttributionKey, string>> & {
  lead_ref?: string
}

function isBrowser() {
  return typeof window !== 'undefined'
}

function createLeadRef() {
  const random =
    typeof crypto !== 'undefined' && 'getRandomValues' in crypto
      ? Array.from(crypto.getRandomValues(new Uint8Array(4)))
          .map((value) => value.toString(36).padStart(2, '0'))
          .join('')
      : Math.random().toString(36).slice(2, 10)

  return `JA-${random.slice(0, 6).toUpperCase()}`
}

function hasPersistentConsent() {
  return readAnalyticsConsent() !== 'unset'
}

function getConsentState() {
  return readAnalyticsConsent() === 'all' ? 'all' : 'analytics_only'
}

function withoutGoogleAdParams(value: string) {
  try {
    const url = new URL(value)
    GOOGLE_AD_PARAMS.forEach((key) => url.searchParams.delete(key))
    return url.toString()
  } catch {
    // Not a URL we can clean, so don't pass on something that may still hold a click ID.
    return /[?&](?:gclid|gbraid|wbraid)=/i.test(value) ? '' : value
  }
}

/**
 * What we hand to WhatsApp and Tally. JA OS reports good leads back to Google Ads by click ID, and treats a click ID
 * on a lead as permission, so a visitor who hasn't allowed ad cookies must never have one attached.
 */
export function attributionForLead(attribution: Attribution, consent = readAnalyticsConsent()): Attribution {
  if (consent === 'all') return attribution
  const safe: Attribution = { ...attribution }
  // Keep the plain source, so the team still sees the lead came from Google.
  if (!safe.utm_source && (safe.gclid || safe.gbraid || safe.wbraid)) {
    safe.utm_source = 'google'
    safe.utm_medium = 'cpc'
  }
  delete safe.gclid
  delete safe.gbraid
  delete safe.wbraid
  URL_KEYS.forEach((key) => {
    const value = safe[key]
    if (value) safe[key] = withoutGoogleAdParams(value)
  })
  return safe
}

function readStoredAttribution(): Attribution | null {
  if (!isBrowser()) return null

  try {
    const raw = hasPersistentConsent()
      ? window.localStorage.getItem(ATTRIBUTION_STORAGE_KEY) || window.sessionStorage.getItem(ATTRIBUTION_STORAGE_KEY)
      : window.sessionStorage.getItem(ATTRIBUTION_STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function writeStoredAttribution(attribution: Attribution) {
  if (!isBrowser()) return

  try {
    const payload = JSON.stringify(attribution)
    window.sessionStorage.setItem(ATTRIBUTION_STORAGE_KEY, payload)
    if (hasPersistentConsent()) window.localStorage.setItem(ATTRIBUTION_STORAGE_KEY, payload)
  } catch {
    // Ignore storage failures; attribution should never block navigation.
  }
}

function hasExplicitAttribution(url: URL) {
  return [...UTM_KEYS, ...CLICK_ID_KEYS, ...GOOGLE_ENTITY_KEYS].some((key) => url.searchParams.has(key))
}

function getKnownReferrerSource(referrer: string) {
  if (!referrer) return null

  try {
    const referrerUrl = new URL(referrer)
    const hostname = referrerUrl.hostname.toLowerCase()

    if (hostname.includes('justacoustics.co')) return null
    if (hostname.includes('google.')) return { utm_source: 'google_organic', utm_medium: 'organic' }
    if (hostname.includes('facebook.com')) return { utm_source: 'facebook_organic', utm_medium: 'social' }
    if (hostname.includes('instagram.com')) return { utm_source: 'instagram_organic', utm_medium: 'social' }
    if (hostname.includes('tiktok.com')) return { utm_source: 'tiktok_organic', utm_medium: 'social' }
    if (hostname.includes('youtube.com') || hostname.includes('youtu.be')) {
      return { utm_source: 'youtube_organic', utm_medium: 'social' }
    }

    return { utm_source: hostname.replace(/^www\./, ''), utm_medium: 'referral' }
  } catch {
    return null
  }
}

// Campaign values end up in the WhatsApp lead text and the Tally URL: keep them short and printable.
function cleanParam(value: string | null) {
  if (!value) return ''
  return value.replace(/[\u0000-\u001f\u007f<>"`]/g, '').trim().slice(0, 150)
}

function attributionFromUrl(url: URL, referrer: string): Attribution {
  const capturedAt = new Date().toISOString()
  const attribution: Attribution = {
    landing_page: url.href,
    first_landing_page: url.href,
    referrer,
    first_touch_at: capturedAt,
    last_touch_at: capturedAt,
    consent_state: getConsentState(),
  }

  UTM_KEYS.forEach((key) => {
    const value = cleanParam(url.searchParams.get(key))
    if (value) attribution[key] = value
  })

  CLICK_ID_KEYS.forEach((key) => {
    const value = cleanParam(url.searchParams.get(key))
    if (value) attribution[key] = value
  })

  GOOGLE_ENTITY_KEYS.forEach((key) => {
    const value = cleanParam(url.searchParams.get(key))
    if (value) attribution[key] = value
  })

  return attribution
}

function attributionFromReferrer(url: URL, referrer: string): Attribution {
  const capturedAt = new Date().toISOString()
  const detected = getKnownReferrerSource(referrer)

  if (detected) {
    return {
      ...detected,
      landing_page: url.href,
      first_landing_page: url.href,
      referrer,
      first_touch_at: capturedAt,
      last_touch_at: capturedAt,
      consent_state: getConsentState(),
    }
  }

  return {
    utm_source: 'direct',
    utm_medium: 'none',
    landing_page: url.href,
    first_landing_page: url.href,
    referrer,
    first_touch_at: capturedAt,
    last_touch_at: capturedAt,
    consent_state: getConsentState(),
  }
}

export function captureAttribution() {
  if (!isBrowser()) return null

  const currentUrl = new URL(window.location.href)
  const referrer = document.referrer || ''
  const stored = readStoredAttribution()
  const shouldReplaceStored = hasExplicitAttribution(currentUrl)

  if (stored && !shouldReplaceStored) {
    stored.consent_state = getConsentState()
    writeStoredAttribution(stored)
    return stored
  }

  const nextAttribution = shouldReplaceStored
    ? attributionFromUrl(currentUrl, referrer)
    : attributionFromReferrer(currentUrl, referrer)

  if (stored?.lead_ref) {
    nextAttribution.lead_ref = stored.lead_ref
  } else {
    nextAttribution.lead_ref = createLeadRef()
  }

  if (stored) {
    nextAttribution.first_touch_at = stored.first_touch_at || nextAttribution.first_touch_at
    nextAttribution.first_landing_page = stored.first_landing_page || nextAttribution.first_landing_page
  }
  nextAttribution.last_touch_at = new Date().toISOString()

  writeStoredAttribution(nextAttribution)
  return nextAttribution
}

export function getAttribution() {
  return readStoredAttribution() || captureAttribution() || {}
}

export function getAttributionEventParams() {
  const attribution = getAttribution()
  return Object.fromEntries(
    Object.entries(attribution).filter(([, value]) => typeof value === 'string' && value.length > 0)
  )
}

export function buildUrlWithAttribution(baseUrl: string) {
  const url = new URL(baseUrl, isBrowser() ? window.location.origin : undefined)
  const attribution = attributionForLead(getAttribution())

  ATTRIBUTION_KEYS.forEach((key) => {
    const value = attribution[key]
    if (value) url.searchParams.set(key, value)
  })

  return url.toString()
}

/** The visitor's short lead reference (e.g. "JA-4K2P9X"), so a WhatsApp chat can be matched to its ad click. */
export function getLeadRef() {
  if (!isBrowser()) return ''
  return getAttribution().lead_ref || ''
}

const LEAD_BLOCK = /\n*Lead ref: JA-[A-Z0-9]+[\s\S]*$/

function hostOf(value?: string) {
  if (!value) return ''
  try {
    return new URL(value).hostname.replace(/^www\./, '')
  } catch {
    return value
  }
}

/** Where the visit came from, in plain words, even when the ad link had no UTM tags. */
function describeSource(attribution: Attribution) {
  if (attribution.utm_source) return [attribution.utm_source, attribution.utm_medium].filter(Boolean).join(' / ')
  if (attribution.gclid || attribution.gbraid || attribution.wbraid) return 'google / cpc'
  if (attribution.fbclid) return 'meta / paid social'
  if (attribution.ttclid) return 'tiktok / paid social'
  const referrer = hostOf(attribution.referrer)
  if (referrer && !referrer.includes('justacoustics.co')) return `${referrer} / referral`
  return 'direct'
}

/** The lead-source block the team reads in WhatsApp: ref, source, campaign, ad, keyword, landing page. */
function leadSourceLines(attribution: Attribution) {
  const lines = [`Lead ref: ${attribution.lead_ref || createLeadRef()}`, `Source: ${describeSource(attribution)}`]
  if (attribution.utm_campaign) lines.push(`Campaign: ${attribution.utm_campaign}`)
  else if (attribution.campaign_id) lines.push(`Campaign ID: ${attribution.campaign_id}`)
  if (attribution.utm_content) lines.push(`Ad: ${attribution.utm_content}`)
  if (attribution.utm_term) lines.push(`Keyword: ${attribution.utm_term}`)
  if (attribution.landing_page) lines.push(`Landing page: ${attribution.landing_page}`)
  return lines
}

/**
 * Keeps the link's own message (or a generic one) and adds the lead-source block underneath,
 * so the team always sees where a WhatsApp lead came from. Idempotent: an existing block is replaced.
 */
export function buildWhatsAppUrlWithAttribution(baseUrl: string) {
  const url = new URL(baseUrl)
  const own = (url.searchParams.get('text') || "Hi Just Acoustics, I'd like some advice on acoustic treatment.").replace(LEAD_BLOCK, '')
  const text = isBrowser() ? `${own}\n\n${leadSourceLines(attributionForLead(getAttribution())).join('\n')}` : own
  url.searchParams.delete('text')
  const rest = url.searchParams.toString()
  // encodeURIComponent (%20), not URLSearchParams ("+"), so every WhatsApp client shows spaces.
  return `${url.origin}${url.pathname}?${rest ? `${rest}&` : ''}text=${encodeURIComponent(text)}`
}

export function buildTallyUrlWithAttribution(baseTallyUrl: string) {
  const tallyUrl = new URL(baseTallyUrl)
  const attribution = attributionForLead(getAttribution())

  ATTRIBUTION_KEYS.forEach((key) => {
    const value = attribution[key]
    if (value) tallyUrl.searchParams.set(key, value)
  })

  if (attribution.lead_ref) {
    tallyUrl.searchParams.set('lead_ref', attribution.lead_ref)
  }

  return tallyUrl.toString()
}

/** Estimator context the contact page passes on to the form (e.g. /contact?space=office&size=medium). */
export const QUOTE_CONTEXT_KEYS = ['space', 'size'] as const

const QUOTE_CONTEXT_VALUE = /^[a-z0-9-]{1,40}$/

/** Copies safe estimator params from the current page URL onto a Tally URL. Not stored, so they never go stale. */
export function withQuoteContext(tallyUrlString: string) {
  if (!isBrowser()) return tallyUrlString

  try {
    const pageParams = new URLSearchParams(window.location.search)
    const tallyUrl = new URL(tallyUrlString)
    let changed = false

    QUOTE_CONTEXT_KEYS.forEach((key) => {
      const value = pageParams.get(key)?.toLowerCase()
      if (value && QUOTE_CONTEXT_VALUE.test(value)) {
        tallyUrl.searchParams.set(key, value)
        changed = true
      }
    })

    return changed ? tallyUrl.toString() : tallyUrlString
  } catch {
    return tallyUrlString
  }
}
