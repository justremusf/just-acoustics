import posthog from 'posthog-js'
import { isStrictConsentRegion, readConsentChoice } from '@/lib/analyticsConsent'

const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim()
const optOutCookie = 'ja_posthog_opt_out'
const privateRoute = /^\/(?:orders|checkout|thank-you|studio|api|link)(?:\/|$)/
const marketingProperties = [
  'source', 'method', 'space', 'size', 'cta', 'calculator', 'product_slug',
  'product_name', 'option_id', 'option_value', 'item_count', 'quantity', 'value',
  'currency', 'form_name', 'price_low', 'price_high', 'page_path', 'source_page', 'clip_id',
]

let initialized = false

export function postHogOptedOut() {
  return typeof document !== 'undefined' && document.cookie.split('; ').includes(`${optOutCookie}=1`)
}

export function postHogAllowed() {
  if (typeof document === 'undefined') return false
  if (postHogOptedOut()) return false
  return !isStrictConsentRegion() || readConsentChoice() === 'all'
}

export function savePostHogOptOut(optOut: boolean) {
  document.cookie = `${optOutCookie}=1; Path=/; Max-Age=${optOut ? 31536000 : 0}; SameSite=Lax; Secure`
  syncPostHogConsent()
}

function safePath(path: string) {
  return /^\/orders(?:\/|$)/.test(path) ? '/orders/status' : path
}

export function safePostHogUrl(value: string, origin: string) {
  if (!value || value === '$direct') return value
  try {
    const url = new URL(value, origin)
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return ''
    // External referrals need only their origin. Keep private access tokens out of all URL properties.
    return url.origin === origin ? url.origin + safePath(url.pathname) : url.origin
  } catch {
    return ''
  }
}

function scrubUrlProperties(properties: Record<string, unknown>) {
  for (const [key, value] of Object.entries(properties)) {
    if ((key === '$set' || key === '$set_once') && value && typeof value === 'object') {
      scrubUrlProperties(value as Record<string, unknown>)
    }
    if (typeof value !== 'string') continue
    if (/(?:_url|referrer)$/.test(key)) properties[key] = safePostHogUrl(value, location.origin)
    if (/(?:pathname|page_path|source_page)$/.test(key) && value.startsWith('/')) {
      properties[key] = safePath(value.split(/[?#]/, 1)[0])
    }
  }
}

export function syncPostHogConsent() {
  if (!token || typeof window === 'undefined') return
  if (!postHogAllowed()) {
    if (initialized && !posthog.has_opted_out_capturing()) posthog.opt_out_capturing()
    return
  }

  if (initialized) {
    if (posthog.has_opted_out_capturing()) posthog.opt_in_capturing({ captureEventName: false })
    return
  }

  if (/^\/(?:studio|api|link)(?:\/|$)/.test(location.pathname)) return

  posthog.init(token, {
    api_host: 'https://us.i.posthog.com',
    ui_host: 'https://us.posthog.com',
    defaults: '2026-08-30',
    person_profiles: 'never',
    persistence: 'localStorage',
    capture_pageview: 'history_change',
    capture_pageleave: true,
    autocapture: {
      url_ignorelist: [/^https?:\/\/[^/]+\/(?:orders|checkout|thank-you|studio|api|link)(?:[/?#]|$)/],
      css_selector_ignorelist: ['.ph-no-autocapture', '[data-ph-no-autocapture]', '.ph-no-capture', 'form'],
      capture_copied_text: false,
    },
    mask_all_element_attributes: true,
    mask_all_text: true,
    mask_personal_data_properties: true,
    disable_capture_url_hashes: true,
    property_denylist: ['$fbp', '$fbc', '$device_advertising_id'],
    enable_heatmaps: true,
    capture_dead_clicks: true,
    capture_performance: { web_vitals: true, network_timing: false, web_vitals_attribution: false },
    capture_exceptions: false,
    enable_recording_console_log: false,
    disable_surveys: true,
    session_recording: {
      maskAllInputs: true,
      maskTextSelector: 'body',
      blockSelector: '.ph-no-capture, form, iframe',
      recordHeaders: false,
      recordBody: false,
      maskCapturedNetworkRequestFn: (request) => ({
        ...request,
        name: safePostHogUrl(request.name || '', location.origin),
      }),
      maskAttributeFn: (name, value) => {
        if (name === 'href' || name === 'src' || name === 'action') {
          // Keep public asset paths available to the replay player.
          if (name === 'src' && value.startsWith('https://cdn.sanity.io/')) return value.split(/[?#]/, 1)[0]
          return safePostHogUrl(value, location.origin)
        }
        return /^(?:value|srcset|title|aria-label|data-)/i.test(name) ? '' : value
      },
    },
    before_send: (event) => {
      if (!postHogAllowed()) return null
      if (privateRoute.test(location.pathname) && !['begin_checkout', 'order_placed', 'purchase', 'generate_lead'].includes(event.event)) {
        return null
      }
      if (event.event === '$web_vitals') {
        for (const key of Object.keys(event.properties)) {
          if (/^\$web_vitals_.*_event$/.test(key)) delete event.properties[key]
        }
      }
      const heatmap = event.properties.$heatmap_data as Record<string, unknown> | undefined
      if (heatmap) {
        event.properties.$heatmap_data = Object.fromEntries(Object.entries(heatmap).flatMap(([url, points]) => {
          const safe = safePostHogUrl(url, location.origin)
          return safe && !privateRoute.test(new URL(safe).pathname) ? [[safe, points]] : []
        }))
      }
      scrubUrlProperties(event.properties)
      if (event.$set) scrubUrlProperties(event.$set)
      if (event.$set_once) scrubUrlProperties(event.$set_once)
      return event
    },
  })
  initialized = true
  if (posthog.has_opted_out_capturing()) posthog.opt_in_capturing({ captureEventName: false })
}

export function capturePostHogEvent(
  name: string,
  params: Record<string, unknown>,
  options?: Parameters<typeof posthog.capture>[2],
) {
  if (!token || !postHogAllowed()) return
  try {
    if (!initialized) syncPostHogConsent()
    const properties: Record<string, string | number> = {}
    for (const key of marketingProperties) {
      const value = params[key]
      if (typeof value === 'string') properties[key] = value.slice(0, 160)
      if (typeof value === 'number' && Number.isFinite(value)) properties[key] = value
    }
    posthog.capture(name, properties, options)
  } catch {
    // Analytics delivery must never interrupt the site's controls or checkout.
  }
}
