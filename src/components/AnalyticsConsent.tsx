import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ANALYTICS_CONSENT_EVENT, ANALYTICS_CONSENT_KEY, ANALYTICS_CONSENT_OPEN_EVENT, readAnalyticsChoice, setAnalyticsChoice, type AnalyticsChoice } from '../lib/analyticsConsent'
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
  const { pathname } = useLocation()
  const choice = useAnalyticsChoice()
  const [reopened, setReopened] = useState(false)
  const dialogRef = useRef<HTMLElement>(null)
  const visible = (choice === null && pathname !== '/chinh-sach-bao-mat') || reopened

  useEffect(() => {
    const open = () => setReopened(true)
    window.addEventListener(ANALYTICS_CONSENT_OPEN_EVENT, open)
    return () => window.removeEventListener(ANALYTICS_CONSENT_OPEN_EVENT, open)
  }, [])

  useEffect(() => {
    if (!visible) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialogRef.current?.focus({ preventScroll: true })
    return () => { document.body.style.overflow = previousOverflow }
  }, [visible])

  function choose(value: Exclude<AnalyticsChoice, null>) {
    setReopened(false)
    setAnalyticsChoice(value)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape' && choice !== null) setReopened(false)
    if (event.key !== 'Tab' || !dialogRef.current) return
    const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>('a[href], button:not(:disabled)'))
    const first = items[0]
    const last = items[items.length - 1]
    if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) { event.preventDefault(); last?.focus() }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
  }

  if (!visible) return null

  return (
    <div className={styles.backdrop} onMouseDown={(event) => { if (choice !== null && event.target === event.currentTarget) setReopened(false) }}>
      <section ref={dialogRef} tabIndex={-1} className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="cookie-dialog-title" onKeyDown={handleKeyDown}>
        <h2 id="cookie-dialog-title">Quyền riêng tư của bạn</h2>
        <p>Ecolink dùng cookie phân tích của Google Analytics để hiểu lượt truy cập và cải thiện website. Cookie này chỉ hoạt động khi bạn cho phép. Bạn có thể từ chối hoặc thay đổi lựa chọn sau này qua mục Cài đặt cookie ở footer.</p>
        <Link className={styles.policyLink} to="/chinh-sach-bao-mat" target="_blank" rel="noopener noreferrer">Xem chính sách bảo mật</Link>
        <div className={styles.actions}>
          <button type="button" className={styles.secondary} onClick={() => choose('rejected')}>Từ chối</button>
          <button type="button" className={styles.primary} onClick={() => choose('accepted')}>Cho phép cookie phân tích</button>
        </div>
      </section>
    </div>
  )
}
