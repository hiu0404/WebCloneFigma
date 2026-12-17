import { readAnalyticsChoice } from './analyticsConsent'

const measurementId = String(import.meta.env.VITE_GA_MEASUREMENT_ID || 'G-JF10P3GNXS').trim()
export const isAnalyticsConfigured = import.meta.env.PROD && /^G-[A-Z0-9]+$/i.test(measurementId)
export const analyticsState = { initialized: false, lastTrackedLocation: '' }

export const gtag: (...args: unknown[]) => void = function () {
  const analyticsWindow = window as Window & { dataLayer?: unknown[] }
  analyticsWindow.dataLayer ??= []
  // gtag.js expects the function's Arguments object, not a plain array.
  // eslint-disable-next-line prefer-rest-params
  analyticsWindow.dataLayer.push(arguments)
}

export function initializeAnalytics() {
  if (analyticsState.initialized) return
  analyticsState.initialized = true

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`
  document.head.appendChild(script)

  gtag('js', new Date())
  gtag('config', measurementId, { send_page_view: false })
}

export function analyticsMeasurementId() { return measurementId }

export type LeadFormType = 'contact' | 'quote' | 'product_question'

export function trackLeadSubmission(formType: LeadFormType) {
  if (!isAnalyticsConfigured || !analyticsState.initialized || readAnalyticsChoice() !== 'accepted') return
  if (window.location.pathname.startsWith('/admin')) return
  gtag('event', 'generate_lead', { send_to: measurementId, form_type: formType })
}
