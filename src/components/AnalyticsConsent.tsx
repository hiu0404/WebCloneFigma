import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ANALYTICS_CONSENT_EVENT, ANALYTICS_CONSENT_KEY, readAnalyticsChoice, setAnalyticsChoice, type AnalyticsChoice } from '../lib/analyticsConsent'
import styles from './AnalyticsConsent.module.css'

function useAnalyticsChoice() {
  const [choice, setChoice] = useState<AnalyticsChoice>(readAnalyticsChoice)
  useEffect(() => {
    const update = () => setChoice(readAnalyticsChoice())
    window.addEventListener(ANALYTICS_CONSENT_EVENT, update)
    const onStorage = (event: StorageEvent) => { if (event.key === ANALYTICS_CONSENT_KEY) update() }
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener(ANALYTICS_CONSENT_EVENT, update)
      window.removeEventListener('storage', onStorage)
    }
  }, [])
  return choice
}

export function AnalyticsConsentBanner() {
  const choice = useAnalyticsChoice()
  if (choice !== null) return null

  return (
    <aside className={styles.banner} aria-label="Lựa chọn cookie phân tích">
      <p>Ecolink dùng cookie phân tích của Google Analytics để hiểu lượt truy cập và cải thiện website. Bạn có thể chọn cho phép hoặc từ chối. <Link to="/chinh-sach-bao-mat">Xem chính sách bảo mật</Link>.</p>
      <div className={styles.actions}>
        <button type="button" className={styles.secondary} onClick={() => setAnalyticsChoice('rejected')}>Từ chối</button>
        <button type="button" className={styles.primary} onClick={() => setAnalyticsChoice('accepted')}>Cho phép</button>
      </div>
    </aside>
  )
}

export function AnalyticsPreferenceControl() {
  const choice = useAnalyticsChoice()
  return (
    <div className={styles.preference}>
      <p>Cookie phân tích: <strong>{choice === 'accepted' ? 'Đã cho phép' : choice === 'rejected' ? 'Đã từ chối' : 'Chưa chọn'}</strong></p>
      <div className={styles.actions}>
        <button type="button" className={styles.secondary} onClick={() => setAnalyticsChoice('rejected')}>Từ chối</button>
        <button type="button" className={styles.primary} onClick={() => setAnalyticsChoice('accepted')}>Cho phép</button>
      </div>
    </div>
  )
}
