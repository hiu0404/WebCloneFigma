export type AnalyticsChoice = 'accepted' | 'rejected' | null

export const ANALYTICS_CONSENT_KEY = 'ecolink-analytics-consent'
export const ANALYTICS_CONSENT_EVENT = 'ecolink-analytics-consent-change'
export const ANALYTICS_CONSENT_OPEN_EVENT = 'ecolink-analytics-consent-open'

let memoryChoice: AnalyticsChoice = null

export function readAnalyticsChoice(): AnalyticsChoice {
  try {
    const stored = window.localStorage.getItem(ANALYTICS_CONSENT_KEY)
    if (stored === 'accepted' || stored === 'rejected') return stored
  } catch { /* Storage may be unavailable. */ }
  return memoryChoice
}

export function setAnalyticsChoice(choice: Exclude<AnalyticsChoice, null>) {
  memoryChoice = choice
  try { window.localStorage.setItem(ANALYTICS_CONSENT_KEY, choice) } catch { /* Keep choice for this visit. */ }
  window.dispatchEvent(new Event(ANALYTICS_CONSENT_EVENT))
}

export function openAnalyticsPreferences() {
  window.dispatchEvent(new Event(ANALYTICS_CONSENT_OPEN_EVENT))
}
