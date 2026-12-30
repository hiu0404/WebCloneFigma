import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { FiArrowRight, FiClock, FiSearch, FiX } from 'react-icons/fi'
import { SeoHead } from '../components/SeoHead'
import { productMainImageUrl } from '../lib/productImages'
import { productUrl } from '../lib/seo'
import { microscopeTerms, matchesSiteSearch, normalizeSiteSearch, siteSearchRank } from '../lib/siteSearch'
import { matchesVitroAntibodySearch, vitroAntibodySearchItems } from '../lib/vitroAntibodySearch'
import { addSearchHistory, clearSearchHistory, removeSearchHistory, useSearchHistory } from '../lib/searchHistory'
import { selectSearchRecommendations } from '../lib/searchRecommendations'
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
  heading?: string
  id: string
  group: SearchGroup
  title: string
  description: string
  imageUrl?: string
  href: string
  searchFields: string[]
  identifiers?: string[]
  brand?: string
  kindLabel?: string
  antibodyName?: string
}

const tabs: { key: SearchGroup; label: string }[] = [
  { key: 'equipment', label: 'Thiết bị' },
  { key: 'consumables', label: 'Vật tư tiêu hao' },
  { key: 'chemicals', label: 'Hóa chất & Kháng thể' },
  { key: 'news', label: 'Bài viết & tin tức' },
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
      identifiers: [item.sku || '', item.model || ''], brand: item.brand || '',
      heading: item.seoName,
      searchFields: [item.title, item.seoName || '', item.sku || '', item.model || '', item.brand || '', item.origin || '', item.categoryLabel || '', item.shortDescription || '', item.description || ''],
    })),
    ...microscopes.filter((item) => item.status === 'active').map((item) => ({
      id: `microscope:${item.id}`, group: 'equipment' as const, title: item.name,
      description: item.shortDescription || '', imageUrl: item.imageUrl, href: productUrl(item, 'microscope'),
      identifiers: [item.model], brand: item.brand || '',
      heading: item.seoName,
      searchFields: [microscopeTerms(item), item.shortDescription || ''],
    })),
    ...forensic.filter((item) => item.status === 'active').map((item) => ({
      id: `forensic:${item.id}`, group: 'equipment' as const, title: item.name,
      description: item.shortDescription || '', imageUrl: item.imageUrl, href: productUrl(item, 'forensic'),
      identifiers: [item.model],
      heading: item.seoName,
      searchFields: [microscopeTerms(item), item.shortDescription || ''],
    })),
    ...picc.filter((item) => item.status === 'active').map((item) => ({
      id: `picc:${item.id}`, group: 'equipment' as const, title: item.name,
      description: item.shortDescription || '', imageUrl: item.imageUrl, href: productUrl(item, 'picc'),
      identifiers: [item.model],
      heading: item.seoName,
      searchFields: [item.name, item.seoName || '', item.model, item.shortDescription || ''],
    })),
    ...news.filter((item) => item.status === 'published').map((item) => ({
      id: `news:${item.id}`, group: 'news' as const, title: item.title,
      description: item.excerpt, imageUrl: item.imageUrl, href: newsHref(item),
      searchFields: [item.title, item.category, item.excerpt, item.content],
    })),
    ...vitroAntibodySearchItems.map((item) => ({
      id: `vitro-antibody:${item.fullName}`, group: 'chemicals' as const,
      title: `Kháng thể ${item.fullName} – Vitro`,
      description: `Có trong danh sách ${item.panel} của Vitro. Mã hàng, quy cách và khả năng cung cấp cần được xác nhận khi báo giá.`,
      imageUrl: '/assetsFull/vitro-antibody-hero-original.webp', href: item.href, kindLabel: 'Kháng thể Vitro',
      identifiers: [item.name, item.clone], brand: 'Vitro', antibodyName: item.fullName,
      searchFields: [item.fullName],
    })),
  ]
}

function searchRank(query: string, item: SearchResult): number {
  const phrase = normalizeSiteSearch(query)
  const compact = phrase.replace(/ /g, '')
  const score = (value: string, weight: number) => {
    const normalized = normalizeSiteSearch(value)
    if (!normalized) return 0
    const condensed = normalized.replace(/ /g, '')
    if (normalized === phrase || condensed === compact) return weight + 100
    if (normalized.includes(phrase) || condensed.includes(compact)) return weight + 60
    return phrase.split(' ').every((term) => normalized.includes(term)) ? weight + 20 : 0
  }
  return siteSearchRank(query, item.title, item.identifiers, item.heading) * 1000 + Math.max(score(item.title, 400), ...((item.identifiers || []).map((value) => score(value, 350))), score(item.brand || '', 150), score(item.description, 20))
}

function isSpecificModelQuery(query: string): boolean {
  const parts = normalizeSiteSearch(query).split(' ')
  const compact = parts.join('')
  return parts.length <= 2 && compact.length >= 4 && /[a-z]/.test(compact) && /\d/.test(compact)
}

function ResultCard({ item }: { item: SearchResult }) {
  const content = <>
    <div className={styles.image}>{item.imageUrl ? <img src={item.imageUrl} alt="" loading="lazy" /> : <span aria-hidden="true">ECOLINK</span>}</div>
    <div className={styles.cardBody}>
      <span className={styles.kind}>{item.kindLabel || tabs.find((tab) => tab.key === item.group)?.label}</span>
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
  const inputRef = useRef<HTMLInputElement>(null)
  const searchHistory = useSearchHistory()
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

  const filtered = useMemo(() => query ? items.filter((item) => {
    if (item.antibodyName) return matchesVitroAntibodySearch(query, item.antibodyName)
    if (item.group === 'equipment' && isSpecificModelQuery(query)) return matchesSiteSearch(query, item.title, ...(item.identifiers || []))
    return matchesSiteSearch(query, ...item.searchFields)
  }).sort((a, b) => searchRank(query, b) - searchRank(query, a)) : [], [items, query])
  const recommended = useMemo(() => selectSearchRecommendations(
    items.filter((item) => item.group !== 'news' && !item.antibodyName),
    (item) => [item.title, ...(item.identifiers || []), item.brand || ''],
  ), [items])
  const counts = useMemo(() => Object.fromEntries(tabs.map((tab) => [tab.key, filtered.filter((item) => item.group === tab.key).length])) as Record<SearchGroup, number>, [filtered])
  const defaultTab = useMemo(() => tabs.find((tab) => counts[tab.key] > 0)?.key || 'equipment', [counts])
  const activeTab = tabs.some((tab) => tab.key === requestedTab) ? requestedTab as SearchGroup : defaultTab
  const shown = filtered.filter((item) => item.group === activeTab)

  function updateQuery(value: string) {
    const next = new URLSearchParams()
    if (value.trim()) {
      next.set('q', value.trim())
      addSearchHistory(value)
    }
    setParams(next)
  }

  function clearQuery() {
    setInput('')
    setParams(new URLSearchParams())
    inputRef.current?.focus()
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    updateQuery(input)
  }

  return <div className={styles.page}>
    <SeoHead title={query ? `Kết quả tìm kiếm “${query}” | Ecolink` : 'Tìm kiếm | Ecolink'} description="Tìm thiết bị, vật tư tiêu hao, hóa chất, kháng thể và bài viết giải pháp tại Ecolink." canonical="/tim-kiem" robots="noindex,follow" />
    <main className={styles.content}>
      <nav className={styles.breadcrumb} aria-label="Đường dẫn trang"><Link to="/">Trang chủ</Link><span>›</span><span>Tìm kiếm</span></nav>
      <h1>Tìm kiếm sản phẩm và giải pháp</h1>
      <form className={styles.searchForm} onSubmit={submit} role="search">
        <label className={styles.visuallyHidden} htmlFor="site-search-page">Tên thiết bị, model, hãng hoặc chủ đề</label>
        <FiSearch aria-hidden="true" />
        <input ref={inputRef} id="site-search-page" type="search" enterKeyHint="search" value={input} onChange={(event) => setInput(event.target.value)} placeholder="Nhập tên thiết bị, model, hãng hoặc chủ đề..." />
        {input && <button className={styles.clearButton} type="button" aria-label="Xóa nội dung tìm kiếm" onClick={clearQuery}><FiX aria-hidden="true" /></button>}
        <button className={styles.submitButton} type="submit">Tìm kiếm</button>
      </form>
      {!query ? <div className={styles.discovery}>
        {searchHistory.length > 0 && <section className={styles.history} aria-label="Lịch sử tìm kiếm">
          <div className={styles.historyHeading}><h2>Lịch sử tìm kiếm</h2><button type="button" onClick={clearSearchHistory}>Xóa lịch sử</button></div>
          <ul>{searchHistory.map((term) => <li data-no-translate key={term}>
            <button className={styles.historyTerm} type="button" onClick={() => updateQuery(term)}><FiClock aria-hidden="true" /><span>{term}</span></button>
            <button className={styles.historyRemove} type="button" aria-label={`Xóa ${term} khỏi lịch sử`} onClick={() => removeSearchHistory(term)}><FiX aria-hidden="true" /></button>
          </li>)}</ul>
        </section>}
        <section className={styles.suggestions} aria-label="Từ khóa đề xuất"><h2>Từ khóa đề xuất</h2><div>{popularSearches.map((term) => <button type="button" key={term} onClick={() => updateQuery(term)}>{term}</button>)}</div></section>
        <section className={styles.recommendations} aria-label="Gợi ý sản phẩm">
          <h2>Gợi ý dành cho bạn</h2>
          {loading ? <p className={styles.state}>Đang tải sản phẩm gợi ý...</p> : recommended.length ? <div className={styles.recommendationList}>{recommended.map((item) => <Link key={item.id} to={item.href} className={styles.recommendationCard}>
            <span className={styles.recommendationImage}><img src={item.imageUrl} alt="" loading="lazy" /></span>
            <span className={styles.recommendationText}><strong>{item.title}</strong><span>{[item.identifiers?.find(Boolean), item.brand].filter(Boolean).join(' · ') || tabs.find((tab) => tab.key === item.group)?.label}</span></span>
            <FiArrowRight className={styles.recommendationArrow} aria-hidden="true" />
          </Link>)}</div> : <p className={styles.state}>Chưa có sản phẩm gợi ý lúc này.</p>}
        </section>
      </div> : <>
        <p className={styles.summary}>Kết quả cho <strong data-no-translate>“{query}”</strong>: {loading ? 'đang tìm...' : `${filtered.length} nội dung`}</p>
        <div className={styles.tabs} role="tablist" aria-label="Loại kết quả">
          {tabs.map((tab) => <button type="button" key={tab.key} role="tab" aria-selected={activeTab === tab.key} className={activeTab === tab.key ? styles.activeTab : ''} onClick={() => setParams((previous) => { const next = new URLSearchParams(previous); if (tab.key === 'equipment') next.delete('tab'); else next.set('tab', tab.key); return next })}>{tab.label} <span>({counts[tab.key]})</span></button>)}
        </div>
        {loading ? <p className={styles.state}>Đang tìm kiếm...</p> : error && !shown.length ? <p className={styles.state} role="alert">Không tải được dữ liệu. Vui lòng thử lại sau.</p> : shown.length ? <section className={styles.grid} aria-label={`Kết quả ${tabs.find((tab) => tab.key === activeTab)?.label}`}>{shown.map((item) => <ResultCard key={item.id} item={item} />)}</section> : <p className={styles.state}>{filtered.length ? 'Chưa có kết quả trong nhóm này. Hãy chọn nhóm khác.' : 'Không tìm thấy nội dung phù hợp. Hãy thử tên hoặc mã model khác, hoặc liên hệ Ecolink để được tư vấn.'}</p>}
      </>}
    </main>
  </div>
}
