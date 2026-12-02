import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { FiArrowRight, FiSearch } from 'react-icons/fi'
import { SeoHead } from '../components/SeoHead'
import { productMainImageUrl } from '../lib/productImages'
import { productUrl } from '../lib/seo'
import { matchesSiteSearch } from '../lib/siteSearch'
import { apiGetProducts } from '../services/productService'
import { apiGetMicroscopes } from '../services/microscopeService'
import { apiGetForensicProducts } from '../services/forensicProductService'
import { apiGetPiccProducts } from '../services/piccProductService'
import { apiGetNews } from '../services/newsService'
import { newsHref } from '../data/news'
import type { NewsArticle } from '../data/news'
import type { Product } from '../lib/adminStore'
import type { Microscope } from '../data/microscopes'
import type { ForensicProduct } from '../data/forensicProducts'
import type { PiccProduct } from '../data/piccProducts'
import styles from './SearchPage.module.css'

type SearchGroup = 'equipment' | 'consumables' | 'chemicals' | 'news'
type SearchResult = {
  id: string
  group: SearchGroup
  title: string
  description: string
  imageUrl?: string
  href: string
  searchFields: string[]
}

const tabs: { key: SearchGroup; label: string }[] = [
  { key: 'equipment', label: 'Thiết bị' },
  { key: 'consumables', label: 'Vật tư tiêu hao' },
  { key: 'chemicals', label: 'Hóa chất & Kháng thể' },
  { key: 'news', label: 'Bài viết giải pháp' },
]
const popularSearches = ['Máy in lam kính', 'Máy xử lý mô', 'Bàn phẫu tích', 'Lam kính tích điện', 'Máy quét Huron', 'Kháng thể Ki-67']

function productGroup(product: Product): SearchGroup {
  const category = product.parentCategorySlug || product.category
  if (category === 'consumables') return 'consumables'
  if (category === 'chemicals' || category === 'antibodies') return 'chemicals'
  return 'equipment'
}

function toResults(products: Product[], microscopes: Microscope[], forensic: ForensicProduct[], picc: PiccProduct[], news: NewsArticle[]): SearchResult[] {
  return [
    ...products.filter((item) => (item.status || 'active') === 'active').map((item) => ({
      id: `product:${item.id}`, group: productGroup(item), title: item.title,
      description: item.shortDescription || item.description || '', imageUrl: productMainImageUrl(item), href: productUrl(item),
      searchFields: [item.title, item.sku || '', item.model || '', item.brand || '', item.origin || '', item.categoryLabel || '', item.shortDescription || '', item.description || ''],
    })),
    ...microscopes.filter((item) => item.status === 'active').map((item) => ({
      id: `microscope:${item.id}`, group: 'equipment' as const, title: item.name,
      description: item.shortDescription || '', imageUrl: item.imageUrl, href: productUrl(item, 'microscope'),
      searchFields: [item.name, item.model, item.brand || '', item.shortDescription || ''],
    })),
    ...forensic.filter((item) => item.status === 'active').map((item) => ({
      id: `forensic:${item.id}`, group: 'equipment' as const, title: item.name,
      description: item.shortDescription || '', imageUrl: item.imageUrl, href: productUrl(item, 'forensic'),
      searchFields: [item.name, item.model, item.shortDescription || ''],
    })),
    ...picc.filter((item) => item.status === 'active').map((item) => ({
      id: `picc:${item.id}`, group: 'equipment' as const, title: item.name,
      description: item.shortDescription || '', imageUrl: item.imageUrl, href: productUrl(item, 'picc'),
      searchFields: [item.name, item.model, item.shortDescription || ''],
    })),
    ...news.filter((item) => item.status === 'published').map((item) => ({
      id: `news:${item.id}`, group: 'news' as const, title: item.title,
      description: item.excerpt, imageUrl: item.imageUrl, href: newsHref(item),
      searchFields: [item.title, item.category, item.excerpt, item.content],
    })),
  ]
}

function ResultCard({ item }: { item: SearchResult }) {
  const content = <>
    <div className={styles.image}>{item.imageUrl ? <img src={item.imageUrl} alt="" loading="lazy" /> : <span aria-hidden="true">ECOLINK</span>}</div>
    <div className={styles.cardBody}>
      <span className={styles.kind}>{tabs.find((tab) => tab.key === item.group)?.label}</span>
      <h3>{item.title}</h3>
      {item.description && <p>{item.description}</p>}
      <span className={styles.view}>Xem chi tiết <FiArrowRight aria-hidden="true" /></span>
    </div>
  </>
  return /^https?:\/\//i.test(item.href)
    ? <a className={styles.card} href={item.href} target="_blank" rel="noopener noreferrer">{content}</a>
    : <Link className={styles.card} to={item.href}>{content}</Link>
}

export function SearchPage() {
  const [params, setParams] = useSearchParams()
  const query = (params.get('q') || '').trim()
  const requestedTab = params.get('tab')
  const [input, setInput] = useState(query)
  const [items, setItems] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => { setInput(query) }, [query])
  useEffect(() => {
    let alive = true
    Promise.allSettled([apiGetProducts(), apiGetMicroscopes(), apiGetForensicProducts(), apiGetPiccProducts(), apiGetNews()])
      .then(([products, microscopes, forensic, picc, news]) => {
        if (!alive) return
        const value = <T,>(result: PromiseSettledResult<T[]>) => result.status === 'fulfilled' ? result.value : []
        setItems(toResults(value(products), value(microscopes), value(forensic), value(picc), value(news)))
        setError([products, microscopes, forensic, picc, news].every((result) => result.status === 'rejected'))
        setLoading(false)
      })
    return () => { alive = false }
  }, [])

  const filtered = useMemo(() => query ? items.filter((item) => matchesSiteSearch(query, ...item.searchFields)) : [], [items, query])
  const counts = useMemo(() => Object.fromEntries(tabs.map((tab) => [tab.key, filtered.filter((item) => item.group === tab.key).length])) as Record<SearchGroup, number>, [filtered])
  const defaultTab = useMemo(() => tabs.find((tab) => counts[tab.key] > 0)?.key || 'equipment', [counts])
  const activeTab = tabs.some((tab) => tab.key === requestedTab) ? requestedTab as SearchGroup : defaultTab
  const shown = filtered.filter((item) => item.group === activeTab)

  function updateQuery(value: string) {
    const next = new URLSearchParams()
    if (value.trim()) next.set('q', value.trim())
    setParams(next)
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    updateQuery(input)
  }

  return <div className={styles.page}>
    <SeoHead title={query ? `Kết quả tìm kiếm “${query}” | Ecolink` : 'Tìm kiếm | Ecolink'} description="Tìm thiết bị, vật tư tiêu hao, hóa chất, kháng thể và bài viết giải pháp tại Ecolink." canonical="/tim-kiem" />
    <main className={styles.content}>
      <nav className={styles.breadcrumb} aria-label="Đường dẫn trang"><Link to="/">Trang chủ</Link><span>›</span><span>Tìm kiếm</span></nav>
      <h1>Tìm kiếm sản phẩm và giải pháp</h1>
      <form className={styles.searchForm} onSubmit={submit} role="search">
        <label className={styles.visuallyHidden} htmlFor="site-search-page">Tên thiết bị, model, hãng hoặc chủ đề</label>
        <FiSearch aria-hidden="true" />
        <input id="site-search-page" type="search" value={input} onChange={(event) => setInput(event.target.value)} placeholder="Nhập tên thiết bị, model, hãng hoặc chủ đề..." />
        <button type="submit">Tìm kiếm</button>
      </form>
      {!query ? <section className={styles.suggestions} aria-label="Tìm kiếm phổ biến"><h2>Tìm kiếm phổ biến</h2><div>{popularSearches.map((term) => <button type="button" key={term} onClick={() => updateQuery(term)}>{term}</button>)}</div></section> : <>
        <p className={styles.summary}>Kết quả cho <strong>“{query}”</strong>: {filtered.length} nội dung</p>
        <div className={styles.tabs} role="tablist" aria-label="Loại kết quả">
          {tabs.map((tab) => <button type="button" key={tab.key} role="tab" aria-selected={activeTab === tab.key} className={activeTab === tab.key ? styles.activeTab : ''} onClick={() => setParams((previous) => { const next = new URLSearchParams(previous); if (tab.key === 'equipment') next.delete('tab'); else next.set('tab', tab.key); return next })}>{tab.label} <span>({counts[tab.key]})</span></button>)}
        </div>
        {loading ? <p className={styles.state}>Đang tìm kiếm...</p> : error ? <p className={styles.state} role="alert">Không tải được dữ liệu. Vui lòng thử lại sau.</p> : shown.length ? <section className={styles.grid} aria-label={`Kết quả ${tabs.find((tab) => tab.key === activeTab)?.label}`}>{shown.map((item) => <ResultCard key={item.id} item={item} />)}</section> : <p className={styles.state}>Chưa có kết quả trong nhóm này. Hãy thử từ khóa khác hoặc chọn nhóm khác.</p>}
      </>}
    </main>
  </div>
}
