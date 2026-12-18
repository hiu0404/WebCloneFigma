import { Link } from 'react-router-dom'
import { categoryLandingCopy } from '../data/categoryLandingCopy'
import styles from './CategoryLandingIntro.module.css'

export function CategoryLandingIntro({ canonical }: { canonical: string }) {
  const copy = categoryLandingCopy[canonical]
  if (!copy) return null

  return <section className={styles.intro} aria-label="Hướng dẫn chọn sản phẩm">
    <p>{copy.intro}</p>
    <nav aria-label="Xem sản phẩm nổi bật">
      {copy.links.map((link) => <Link key={link.to} to={link.to}>{link.label}<span aria-hidden="true"> →</span></Link>)}
    </nav>
  </section>
}
