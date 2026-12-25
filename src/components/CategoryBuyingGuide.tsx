import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { buyingGuides, type BuyingGuide } from '../data/category-buying-guides.js'
import { initialDetail } from '../lib/initialDetail'
import { apiUrl } from '../lib/apiClient'
import styles from './CategoryLandingIntro.module.css'

export function CategoryBuyingGuide({ canonical }: {canonical: string}) {
  const [loaded, setLoaded] = useState<{path: string; guide: BuyingGuide} | null>(null)
  useEffect(() => {
    if (!Object.hasOwn(buyingGuides, canonical)) return
    const controller = new AbortController()
    fetch(apiUrl('/api/public/category-guide?path=' + encodeURIComponent(canonical)), {signal: controller.signal})
      .then(response => response.ok ? response.json() : null)
      .then(guide => {if (guide) setLoaded({path: canonical, guide})})
      .catch(() => {})
    return () => controller.abort()
  }, [canonical])
  const guide = loaded?.path === canonical ? loaded.guide : initialDetail<{guide: BuyingGuide}>('category-guide', canonical)?.guide
  if (!guide) return null
  return <section className={styles.intro} aria-label={guide.heading}>
    <h2>{guide.heading}</h2>
    <p>{guide.intro}</p>
    {guide.points?.map(point => <p key={point}>{point}</p>)}
    {guide.comparison && <div className={styles.tableScroll} role="region" tabIndex={0} aria-label={guide.comparison.caption}>
      <table>
        <caption>{guide.comparison.caption}</caption>
        <thead><tr><th scope="col">Tiêu chí</th>{guide.comparison.columns.map(link => <th scope="col" key={link.href}><Link to={link.href}>{link.label}</Link></th>)}</tr></thead>
        <tbody>{guide.comparison.rows.map(([label, ...cells]) => <tr key={label}><th scope="row">{label}</th>{cells.map((value, index) => <td key={index}>{value}</td>)}</tr>)}</tbody>
      </table>
    </div>}
    {guide.faqs?.map(faq => <details key={faq.question}><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}
    <nav aria-label="Tài liệu liên quan">{guide.links.map(link => link.href.startsWith('/') ?
      <Link key={link.href} to={link.href}>{link.label}</Link> :
      <a key={link.href} href={link.href}>{link.label}</a>)}</nav>
  </section>
}
