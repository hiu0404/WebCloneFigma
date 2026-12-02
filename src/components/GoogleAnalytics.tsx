import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { ANALYTICS_CONSENT_EVENT, ANALYTICS_CONSENT_KEY, readAnalyticsChoice } from '../lib/analyticsConsent'

// A GA4 Measurement ID is public in the browser bundle. Allow deployments to override it.
const measurementId = String(import.meta.env.VITE_GA_MEASUREMENT_ID || 'G-JF10P3GNXS').trim()
const isConfigured = import.meta.env.PROD && /^G-[A-Z0-9]+$/i.test(measurementId)

let initialized = false
let lastTrackedLocation = ''

const gtag: (...args: unknown[]) => void = function () {
  const analyticsWindow = window as Window & { dataLayer?: unknown[] }
  analyticsWindow.dataLayer ??= []
  // gtag.js expects the function's Arguments object, not a plain array.
  // eslint-disable-next-line prefer-rest-params
  analyticsWindow.dataLayer.push(arguments)
}

function initializeAnalytics() {
  if (initialized) return
  initialized = true

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`
  document.head.appendChild(script)

  gtag('js', new Date())
  // React Router sends page views below. Disable the initial automatic view.
  gtag('config', measurementId, { send_page_view: false })
}

export function GoogleAnalytics() {
  const { pathname, search } = useLocation()
  const [choice, setChoice] = useState(readAnalyticsChoice)

  useEffect(() => {
    const update = () => setChoice(readAnalyticsChoice())
    const onStorage = (event: StorageEvent) => { if (event.key === ANALYTICS_CONSENT_KEY) update() }
    window.addEventListener(ANALYTICS_CONSENT_EVENT, update)
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener(ANALYTICS_CONSENT_EVENT, update)
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  useEffect(() => {
    if (!isConfigured) return
    const analyticsWindow = window as unknown as Record<string, boolean>
    analyticsWindow[`ga-disable-${measurementId}`] = choice !== 'accepted'
    if (choice !== 'accepted') {
      lastTrackedLocation = ''
      if (initialized) gtag('consent', 'update', { analytics_storage: 'denied' })
      return
    }
    if (initialized) gtag('consent', 'update', { analytics_storage: 'granted' })

    // Never collect admin/login pages.
    if (pathname.startsWith('/admin')) {
      lastTrackedLocation = ''
      return
    }
    // Redirect targets should count once, not once for each URL in the chain.
    if (pathname === '/san-pham-chi-tiet' || pathname === '/san-pham') return

    initializeAnalytics()
    const pageLocation = `${window.location.origin}${pathname}${search}`
    const timeout = window.setTimeout(() => {
      if (pageLocation === lastTrackedLocation) return

      gtag('event', 'page_view', {
        send_to: measurementId,
        page_title: document.title,
        page_location: pageLocation,
        page_referrer: lastTrackedLocation || document.referrer,
      })
      lastTrackedLocation = pageLocation
    }, 0)

    return () => window.clearTimeout(timeout)
  }, [pathname, search, choice])

  return null
}
