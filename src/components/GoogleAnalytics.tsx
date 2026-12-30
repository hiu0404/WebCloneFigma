import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { ANALYTICS_CONSENT_EVENT, ANALYTICS_CONSENT_KEY, readAnalyticsChoice } from '../lib/analyticsConsent'
import { analyticsMeasurementId, analyticsState, gtag, initializeAnalytics, isAnalyticsConfigured } from '../lib/analyticsTracking'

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
    if (!isAnalyticsConfigured) return
    const measurementId = analyticsMeasurementId()
    const analyticsWindow = window as unknown as Record<string, boolean>
    analyticsWindow[`ga-disable-${measurementId}`] = choice !== 'accepted'
    if (choice !== 'accepted') {
      analyticsState.lastTrackedLocation = ''
      if (analyticsState.initialized) gtag('consent', 'update', { analytics_storage: 'denied' })
      return
    }
    if (analyticsState.initialized) gtag('consent', 'update', { analytics_storage: 'granted' })

    // Never collect admin/login pages.
    if (pathname.startsWith('/admin')) {
      analyticsState.lastTrackedLocation = ''
      return
    }
    // Redirect targets should count once, not once for each URL in the chain.
    if (pathname === '/san-pham-chi-tiet') return

    initializeAnalytics()
    const params = new URLSearchParams(search)
    for (const key of ['q','query','search']) params.delete(key)
    const pageLocation = window.location.origin + pathname + (params.size ? '?' + params : '')
    const timeout = window.setTimeout(() => {
      if (pageLocation === analyticsState.lastTrackedLocation) return

      gtag('event', 'page_view', {
        send_to: measurementId,
        page_title: pathname === '/tim-kiem' ? 'Tìm kiếm | Ecolink' : document.title,
        page_location: pageLocation,
        page_referrer: analyticsState.lastTrackedLocation || document.referrer.split('?')[0],
      })
      analyticsState.lastTrackedLocation = pageLocation
    }, 0)

    return () => window.clearTimeout(timeout)
  }, [pathname, search, choice])

  return null
}
