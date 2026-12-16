import { syncPostHogConsent } from '@/lib/sitePostHog'

window.addEventListener('ja-consent-change', syncPostHogConsent)
syncPostHogConsent()
