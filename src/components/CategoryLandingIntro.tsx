import { cmsCategoryPath } from '../lib/publicCategoryPaths'
import { publicLink } from '../lib/publicLinks'
import { Link } from 'react-router-dom'
import { categoryLandingCopy } from '../data/categoryLandingCopy'
import { CategoryBuyingGuide } from './CategoryBuyingGuide'
import styles from './CategoryLandingIntro.module.css'

export function CategoryLandingIntro({ canonical, deferGuide, names }: { canonical: string; deferGuide?: boolean; names?: Map<string,string> }) {
  const copy = categoryLandingCopy[cmsCategoryPath(canonical)]
  if (!copy) return deferGuide ? null : <CategoryBuyingGuide canonical={canonical} />

  return <section className={styles.intro} aria-label="Hướng dẫn chọn sản phẩm">
    {copy.intro && <p>{copy.intro}</p>}
    <nav aria-label="Xem sản phẩm nổi bật">
      {copy.links.map((link) => <Link key={link.to} to={publicLink(link.to)}>{names?.get(link.to) || link.label}<span aria-hidden="true"> →</span></Link>)}
    </nav>
    {copy.guide && <div className={styles.guide}>
      <h2>{copy.guide.title}</h2>
      <ul>{copy.guide.points.map((point) => <li key={point}>{point}</li>)}</ul>
    </div>}
  </section>
}
