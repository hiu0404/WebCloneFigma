import { attachmentPreview } from '../lib/articleSeoSchema'
import { newsPages } from '../lib/catalogDisplay.js'
import { filterNewsListing, installationNewsDescription, installationNewsHeading, newsListingHref } from '../lib/newsListing.js'
import { useEffect, useState } from 'react'
import { FiChevronDown, FiSearch } from 'react-icons/fi'
import { Link, useSearchParams } from 'react-router-dom'
import { FigmaImage } from '../components/FigmaImage'
import { SeoHead } from '../components/SeoHead'
import { newsDate, newsHref, type NewsArticle } from '../data/news'
import { apiGetNews } from '../services/newsService'
import styles from './NewsPage.module.css'

const ARTICLES_PER_PAGE = 6

function NewsCard({ article, priority }: { priority:boolean; article: NewsArticle }) {
  const image = article.imageUrl || attachmentPreview(article)
  const body = <>
    <div className={styles.imageFrame}>
      {image ? <FigmaImage className={styles.newsImage} src={image} alt={article.editorial?.imageAlt?.trim() || article.title} priority={priority} /> :
        <div className={styles.imagePlaceholder} aria-hidden="true">ECOLINK</div>}
    </div>
    <div className={styles.newsBody}>
      <span className={styles.category}>{article.category}</span>
      <h2>{article.title}</h2>
      <p className={styles.excerpt}>{article.excerpt}</p>
      <time dateTime={article.publishedAt}>{newsDate(article.publishedAt)}</time>
    </div>
  </>
  const url = newsHref(article)
  return /^https?:\/\//i.test(url) ?
    <a className={styles.newsCard} href={url} target="_blank" rel="noopener noreferrer" aria-label={`${article.title} (mở trang mới)`}>{body}</a> :
    <Link className={styles.newsCard} to={url} aria-label={article.title}>{body}</Link>
}

export default function NewsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [items, setItems] = useState<NewsArticle[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    apiGetNews().then((articles) => {
      if (alive) setItems(articles)
    }).catch((cause) => {
      if (alive) setError(cause instanceof Error ? cause.message : 'Không tải được tin tức')
    }).finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [])

  const categories = ['Tất cả', ...new Set(items.map((item) => item.category))]
  const categoryParam = searchParams.get('category')
  const selectedCategory = categoryParam && categories.includes(categoryParam) ? categoryParam : 'Tất cả'
  const query = searchParams.get('q') || ''
  const installationNews = searchParams.get('chu-de') === 'lap-dat'
  const filtered = Boolean(query || categoryParam || installationNews)
  const visible = filterNewsListing(items, searchParams)
  const totalPages = Math.max(1, Math.ceil(visible.length / ARTICLES_PER_PAGE))
  const pageParam = Number(searchParams.get('page'))
  const currentPage = Math.min(Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1, totalPages)
  const seoPage = loading && Number.isInteger(pageParam) && pageParam > 1 ? pageParam : currentPage
  const pageItems = visible.slice((currentPage - 1) * ARTICLES_PER_PAGE, currentPage * ARTICLES_PER_PAGE)

  function changeCategory(category: string) {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous)
      if (category === 'Tất cả') next.delete('category')
      else next.set('category', category)
      next.delete('page')
      return next
    })
  }

  function pageHref(page: number) {
    return newsListingHref(page, searchParams)
  }

  function changeQuery(value: string) {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous)
      if (value.trim()) next.set('q', value)
      else next.delete('q')
      next.delete('page')
      return next
    }, { replace: true })
  }

  const canonicalPage = filtered ? 1 : seoPage
  const title = installationNews ? installationNewsHeading + ' | Ecolink' : canonicalPage > 1 ? `Tin tức và cập nhật - Trang ${canonicalPage} | Ecolink` : 'Tin tức và cập nhật | Ecolink'
  const description = installationNews ? installationNewsDescription : canonicalPage > 1 ? `Trang ${canonicalPage} của mục tin tức Ecolink: thông tin về thiết bị, sản phẩm và giải pháp khoa học, y tế.` : 'Tin tức về sản phẩm, thiết bị và giải pháp được Ecolink giới thiệu trong lĩnh vực khoa học và y tế.'
  return <div className={styles.page}>
    <SeoHead robots={filtered ? 'noindex,follow' : undefined} title={title} description={description} canonical={canonicalPage === 1 ? '/tin-tuc' : `/tin-tuc?page=${canonicalPage}`} />
    <main className={styles.content}>
      <nav className={styles.breadcrumb} aria-label="Đường dẫn trang">
        <Link to="/">Trang chủ</Link><span aria-hidden="true">›</span>
        {installationNews ? <><Link to="/tin-tuc">Tin tức</Link><span aria-hidden="true">›</span><span aria-current="page">Hình ảnh lắp đặt</span></> : <span aria-current="page">Tin tức</span>}
      </nav>
      <h1 className={installationNews ? styles.installationHeading : styles.visuallyHidden}>
        {installationNews ? installationNewsHeading : 'Tin tức và cập nhật từ Ecolink'}{seoPage > 1 ? ' - Trang ' + seoPage : ''}
      </h1>
      <div className={styles.filterBar}>
        <div className={styles.filterGroup}>
          <label htmlFor="news-category">Lọc theo danh mục:</label>
          <div className={styles.selectWrap}>
            <select id="news-category" value={selectedCategory} onChange={(event) => changeCategory(event.target.value)}>
              {categories.map((category) => <option key={category} value={category}>{category === 'Tất cả' ? 'Chọn danh mục' : category}</option>)}
            </select>
            <FiChevronDown aria-hidden="true" />
          </div>
        </div>
        <div className={styles.searchWrap}>
          <label className={styles.visuallyHidden} htmlFor="news-search">Tìm bài viết theo tên sản phẩm hoặc chủ đề</label>
          <FiSearch aria-hidden="true" />
          <input id="news-search" type="search" value={query} onChange={(event) => changeQuery(event.target.value)} placeholder="Tìm thiết bị, model hoặc chủ đề..." />
        </div>
      </div>
      {loading ? <p className={styles.state}>Đang tải tin tức...</p> : error ?
        <p className={styles.state} role="alert">{error}</p> : visible.length === 0 ?
          <p className={styles.state}>Không tìm thấy bài viết phù hợp. Hãy thử tên thiết bị hoặc chủ đề khác.</p> :
          <>
            <section className={styles.newsGrid} aria-label="Danh sách tin tức">
              {pageItems.map((article,i) => <NewsCard priority={i === 0} article={article} key={article.id} />)}
            </section>
            {totalPages > 1 && <nav className={styles.pagination} aria-label="Phân trang tin tức">
              {currentPage === 1 ? <span aria-disabled="true" aria-label="Trang trước">‹</span> : <Link to={pageHref(currentPage - 1)} onClick={() => window.scrollTo({ top: 0, behavior: 'auto' })} aria-label="Trang trước">‹</Link>}
              {newsPages(currentPage,totalPages).map((page) =>
                <Link key={page} to={pageHref(page)} onClick={() => window.scrollTo({ top: 0, behavior: 'auto' })} aria-label={`Trang ${page}`}
                  aria-current={page === currentPage ? 'page' : undefined} className={page === currentPage ? styles.activePage : undefined}>
                  {page}
                </Link>)}
              {currentPage === totalPages ? <span aria-disabled="true" aria-label="Trang sau">›</span> : <Link to={pageHref(currentPage + 1)} onClick={() => window.scrollTo({ top: 0, behavior: 'auto' })} aria-label="Trang sau">›</Link>}
            </nav>}
          </>}
    </main>
  </div>
}
