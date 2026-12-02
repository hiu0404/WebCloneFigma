import { useEffect, useState } from 'react'
import { FaPhoneAlt } from 'react-icons/fa'
import { useLocation } from 'react-router-dom'
import styles from './FloatingHotline.module.css'

export function FloatingHotline() {
  const { pathname } = useLocation()
  const [footerVisible, setFooterVisible] = useState(false)

  useEffect(() => {
    const footer = document.querySelector('footer')
    if (!footer || pathname.startsWith('/admin')) return
    const observer = new IntersectionObserver(([entry]) => setFooterVisible(entry.isIntersecting), { rootMargin: '0px 0px -24px 0px' })
    observer.observe(footer)
    return () => observer.disconnect()
  }, [pathname])

  if (pathname === '/admin' || pathname.startsWith('/admin/') || footerVisible) return null

  return (
    <a className={styles.hotline} data-i18n-root href="tel:+84812119668" aria-label="Gọi Ecolink để tư vấn sản phẩm: 0812 119 668">
      <span className={styles.callGraphic} aria-hidden="true">
        <span className={styles.outerRing} />
        <span className={styles.innerRing} />
        <span className={styles.icon}><FaPhoneAlt /></span>
      </span>
      <span className={styles.label}>Tư vấn sản phẩm: <strong>0812 119 668</strong></span>
    </a>
  )
}
