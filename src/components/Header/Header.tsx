import { scopeMenu } from '../../lib/scopeMenu'
import { productGroups as productMenu } from '../../data/productGroups'
import { useEffect, useMemo, useRef, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  FaChevronDown,
  FaEnvelope,
  FaPhoneAlt,
  FaSearch,
} from 'react-icons/fa'
import { FiClock, FiX } from 'react-icons/fi'
import { FigmaImage } from '../FigmaImage'
import { apiGetProducts } from '../../services/productService'
import { productUrl } from '../../lib/seo'
import { apiGetMicroscopes } from '../../services/microscopeService'
import { apiGetForensicProducts } from '../../services/forensicProductService'
import { apiGetPiccProducts } from '../../services/piccProductService'
import { apiGetBrands } from '../../services/brandService'
import type { Brand } from '../../data/brands'
import { productMainImageUrl } from '../../lib/productImages'
import styles from './Header.module.css'
import { useLanguage } from '../../i18n/language'
import { microscopeTerms, matchesSiteSearch, siteSearchRank } from '../../lib/siteSearch'
import { matchesVitroAntibodySearch, vitroAntibodySearchItems } from '../../lib/vitroAntibodySearch'
import { addSearchHistory, clearSearchHistory, removeSearchHistory, useSearchHistory } from '../../lib/searchHistory'
import { selectSearchRecommendations } from '../../lib/searchRecommendations'


type SearchItem = {
  heading?: string
  id: string
  title: string
  searchText: string
  subtitle?: string
  identifiers?: string[]
  imageUrl?: string
  updatedAt: number
  target: string
  antibodyName?: string
}

const popularSearches = ['Máy in lam kính', 'Máy xử lý mô', 'Bàn phẫu tích', 'Lam kính tích điện', 'Máy quét Huron', 'Kháng thể Ki-67']

export function Header() {
  const { language, setLanguage } = useLanguage()
  const navigate = useNavigate()
  const location = useLocation()
  const [query,setQuery] = useState('')
  const searchInput = useRef<HTMLInputElement>(null)
  const searchHistory = useSearchHistory()
  const [allProducts, setAllProducts] = useState<SearchItem[]>([])
  const [requested, requestSearch] = useState(false)
  const [searchLoading, setSearchLoading] = useState(true)
  const searchWrapRef = useRef<HTMLDivElement>(null)
  const [brands, setBrands] = useState<Brand[]>([])
  const routeKey = `${location.pathname}${location.search}`
  const [openForRoute, setOpenForRoute] = useState<string | null>(null)
  const [menuOpenForRoute, setMenuOpenForRoute] = useState<string | null>(null)
  const [mobileSubmenu, setMobileSubmenu] = useState<'products' | 'brands' | null>(null)
  const open = openForRoute === routeKey
  const menuOpen = menuOpenForRoute === routeKey

  useEffect(() => {
    if (!open) return
    const closeOutside = (event: PointerEvent) => {
      if (!searchWrapRef.current?.contains(event.target as Node)) setOpenForRoute(null)
    }
    const closeOnFocusOutside = (event: FocusEvent) => {
      if (!searchWrapRef.current?.contains(event.target as Node)) setOpenForRoute(null)
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenForRoute(null)
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('focusin', closeOnFocusOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('focusin', closeOnFocusOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  useEffect(() => {
    if (!requested) return
    let alive = true
    Promise.allSettled([apiGetProducts(), apiGetMicroscopes(), apiGetForensicProducts(), apiGetPiccProducts()])
      .then(([productsResult, microscopesResult, forensicResult, piccResult]) => {
        if (!alive) return
        const products = productsResult.status === 'fulfilled' ? productsResult.value : []
        const microscopes = microscopesResult.status === 'fulfilled' ? microscopesResult.value : []
        const forensicProducts = forensicResult.status === 'fulfilled' ? forensicResult.value : []
        const piccProducts = piccResult.status === 'fulfilled' ? piccResult.value : []
        setAllProducts([
          ...products
            .filter((item) => (item.status ?? 'active') === 'active')
            .map((item) => ({
              id: `product:${item.id}`,
              title: item.title,
              heading: item.seoName,
              searchText: [item.title, item.seoName, item.brand, item.sku, item.model, item.categoryLabel, item.shortDescription].filter(Boolean).join(' '),
              subtitle: [item.model || item.sku, item.brand].filter(Boolean).join(' · '),
              identifiers: [item.sku || '', item.model || ''],
              imageUrl: productMainImageUrl(item),
              updatedAt: item.updatedAt,
              target: productUrl(item),
            })),
          ...microscopes
            .filter((item) => (item.status ?? 'active') === 'active')
            .map((item) => ({
              id: `microscope:${item.id}`,
              title: item.name,
              heading: item.seoName,
              searchText: microscopeTerms(item),
              subtitle: [item.model, item.brand].filter(Boolean).join(' · '),
              identifiers: [item.model],
              imageUrl: item.imageUrl,
              updatedAt: item.updatedAt,
              target: productUrl(item, 'microscope'),
            })),
          ...forensicProducts
            .filter((item) => (item.status ?? 'active') === 'active')
            .map((item) => ({
              id: `forensic:${item.id}`,
              title: item.name,
              heading: item.seoName,
              searchText: [microscopeTerms(item), item.shortDescription].filter(Boolean).join(' '),
              subtitle: item.model,
              identifiers: [item.model],
              imageUrl: item.imageUrl,
              updatedAt: item.updatedAt,
              target: productUrl(item, 'forensic'),
            })),
          ...piccProducts
            .filter((item) => (item.status ?? 'active') === 'active')
            .map((item) => ({
              id: `picc:${item.id}`,
              title: item.name,
              heading: item.seoName,
              searchText: [item.name, item.seoName, item.model, item.shortDescription].filter(Boolean).join(' '),
              subtitle: item.model,
              identifiers: [item.model],
              imageUrl: item.imageUrl,
              updatedAt: item.updatedAt,
              target: productUrl(item, 'picc'),
            })),
          ...vitroAntibodySearchItems.map((item) => ({
            id: `vitro-antibody:${item.fullName}`,
            title: `Kháng thể ${item.fullName} – Vitro`,
            searchText: item.fullName,
            imageUrl: '/assetsFull/vitro-antibody-hero-original.webp',
            antibodyName: item.fullName,
            updatedAt: 0,
            target: item.href,
          })),
        ])
        setSearchLoading(false)
      })
    return () => {
      alive = false
    }
  }, [requested])

  useEffect(() => {
    let alive = true
    apiGetBrands().then((items) => {
      if (alive) setBrands(items.filter((item) => item.status === 'active'))
    })
    return () => { alive = false }
  }, [])

  const trimmed = query.trim()
  const matched = useMemo(() => {
    if (!trimmed) return []
    return allProducts
      .filter((p) => p.antibodyName ? matchesVitroAntibodySearch(trimmed, p.antibodyName) : matchesSiteSearch(trimmed, p.searchText))
      .sort((a, b) => {
        const rank = (item: SearchItem) => siteSearchRank(trimmed, item.title, item.identifiers, item.heading)
        return rank(b) - rank(a) || b.updatedAt - a.updatedAt
      })
      .slice(0, 6)
  }, [allProducts, trimmed])
  const recommended = useMemo(() => selectSearchRecommendations(
    allProducts.filter((item) => !item.antibodyName),
    (item) => [item.title, ...(item.identifiers || [])],
  ), [allProducts])

  const goDetail = (target: string) => {
    if (trimmed) addSearchHistory(trimmed)
    navigate(target)
    setOpenForRoute(null)
    setMenuOpenForRoute(null)
    setQuery('')
  }

  const onSearch = (submittedQuery: string) => {
    const term = submittedQuery.trim()
    if (!term) return
    addSearchHistory(term)
    navigate(`/tim-kiem?q=${encodeURIComponent(term)}`)
    setOpenForRoute(null)
    setMenuOpenForRoute(null)
  }

  const goSearch = (term: string) => {
    addSearchHistory(term)
    navigate(`/tim-kiem?q=${encodeURIComponent(term)}`)
    setOpenForRoute(null)
    setQuery(term)
  }

  const viewAllResults = () => {
    navigate('/san-pham')
    setOpenForRoute(null)
    setMenuOpenForRoute(null)
    setQuery('')
  }

  const clearSearch = () => {
    setQuery('')
    setOpenForRoute(routeKey)
    searchInput.current?.focus()
  }

  return (
    <header className={styles.header}>
      <div className={styles.top}>
        <NavLink to="/" className={styles.logo}>
          <FigmaImage src="/assetsFull/logo-trang 3.png" alt="Ecolink" loading="eager" />
        </NavLink>

        <div className={styles.searchWrap} ref={searchWrapRef}>
          <form className={styles.search} onSubmit={event => { event.preventDefault(); onSearch(query) }} role="search">
            <input
              ref={searchInput} name="query" value={query}
              onChange={event => { setQuery(event.target.value); requestSearch(true); setOpenForRoute(routeKey) }}
              onFocus={() => { requestSearch(true); setOpenForRoute(routeKey) }}
              type="search"
              enterKeyHint="search"
              autoComplete="off"
              placeholder="Tìm sản phẩm, mã máy…"
              aria-label="Tìm kiếm sản phẩm"
              aria-expanded={open}
              aria-controls="header-search-results"
            />
            {query && <button className={styles.clearSearch} type="button" aria-label="Xóa nội dung tìm kiếm" onClick={clearSearch}><FiX aria-hidden="true" /></button>}
            <button className={styles.submitSearch} type="submit" aria-label="Tìm kiếm">
              <FaSearch />
            </button>
          </form>
          {open ? (
            <div id="header-search-results" className={styles.searchResultBox}>
              {!trimmed ? <>
                {searchHistory.length > 0 && <section className={styles.searchHistory} aria-label="Lịch sử tìm kiếm">
                  <div className={styles.historyHeading}><strong>Lịch sử tìm kiếm</strong><button type="button" onClick={clearSearchHistory}>Xóa lịch sử</button></div>
                  <ul>{searchHistory.map((term) => <li data-no-translate key={term}>
                    <button className={styles.historyTerm} type="button" onClick={() => goSearch(term)}><FiClock aria-hidden="true" /><span>{term}</span></button>
                    <button className={styles.historyRemove} type="button" aria-label={`Xóa ${term} khỏi lịch sử`} onClick={() => removeSearchHistory(term)}><FiX aria-hidden="true" /></button>
                  </li>)}</ul>
                </section>}
                <div className={styles.popularSearches}>
                  <strong>Từ khóa đề xuất</strong>
                  {popularSearches.map((term) => <button key={term} type="button" onClick={() => goSearch(term)}>{term}</button>)}
                </div>
                {recommended.length > 0 && <section className={styles.recommendations} aria-label="Gợi ý sản phẩm">
                  <strong>Gợi ý dành cho bạn</strong>
                  {recommended.map((item) => <button className={styles.recommendationItem} key={item.id} type="button" onClick={() => goDetail(item.target)}>
                    <img src={item.imageUrl} alt="" loading="lazy" />
                    <span><b>{item.title}</b>{item.subtitle && <small>{item.subtitle}</small>}</span>
                  </button>)}
                </section>}
                <button className={styles.viewAllResults} type="button" onClick={viewAllResults}>Xem tất cả kết quả</button>
              </> : searchLoading ? (
                <div className={styles.searchEmpty} role="status">Đang tải sản phẩm...</div>
              ) : matched.length ? (
                matched.map((p) => (
                  <button key={p.id} className={styles.searchResultItem} onClick={() => goDetail(p.target)} type="button">
                    {p.imageUrl ? <img src={p.imageUrl} alt="" /> : <span />}
                    <strong>{p.title}</strong>
                  </button>
                ))
              ) : (
                <div className={styles.searchEmpty}>Không tìm thấy sản phẩm phù hợp</div>
              )}
              {trimmed && <button data-no-translate className={styles.searchAll} type="button" onClick={() => goSearch(trimmed)}>Xem tất cả kết quả cho “{trimmed}” →</button>}
            </div>
          ) : null}
        </div>

        <div className={styles.contactItem}>
          <FaPhoneAlt />
          <span>Hotline 24/7</span>
          <strong>+84 812 119 668</strong>
        </div>

        <div className={styles.contactItem}>
          <FaEnvelope />
          <span>Email</span>
          <strong>info.ecolinkvn@gmail.com</strong>
        </div>

        <div className={styles.languageSwitcher} role="group" aria-label="Language / Ngôn ngữ" data-no-translate>
          <button type="button" className={language === 'vi' ? styles.languageActive : ''} aria-label="Tiếng Việt" aria-pressed={language === 'vi'} onClick={() => setLanguage('vi')}>VI</button>
          <span aria-hidden="true">/</span>
          <button type="button" className={language === 'en' ? styles.languageActive : ''} aria-label="English" aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>EN</button>
        </div>

        <button
          className={styles.menuButton}
          type="button"
          aria-label={menuOpen ? 'Đóng menu' : 'Mở menu'}
          aria-expanded={menuOpen}
          onClick={() => {
            setMenuOpenForRoute((value) => value === routeKey ? null : routeKey)
            setMobileSubmenu(null)
          }}
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      <nav
        className={`${styles.nav} ${menuOpen ? styles.navOpen : ''}`}
        aria-label="Điều hướng chính"
        onClick={(event) => {
          if ((event.target as HTMLElement).closest('a')) {
            setMenuOpenForRoute(null)
            setMobileSubmenu(null)
          }
        }}
      >
        <NavLink to="/">Trang chủ</NavLink>
        <NavLink to="/gioi-thieu">Giới thiệu</NavLink>
        <div className={styles.dropdown}>
          <NavLink to="/san-pham">Sản phẩm <FaChevronDown aria-hidden /></NavLink>
          <button className={styles.dropdownToggle} type="button" aria-label="Hiển thị danh mục sản phẩm" aria-controls="mobile-product-menu" aria-expanded={mobileSubmenu === 'products'} onClick={() => setMobileSubmenu((value) => value === 'products' ? null : 'products')}><FaChevronDown aria-hidden /></button>
          <div id="mobile-product-menu" className={`${styles.dropdownMenu} ${mobileSubmenu === 'products' ? styles.dropdownMenuOpen : ''}`}>
            {productMenu.flatMap(item => [
              <NavLink key={item.to} to={item.to}>{item.label}</NavLink>,
              ...(item.key === 'microscopes' ? scopeMenu.map(entry =>
                <NavLink key={entry.href} to={entry.href}>↳ {entry.label} ({entry.count})</NavLink>
              ) : []),
            ])}
          </div>
        </div>
        <div className={styles.dropdown}>
          <NavLink to="/hang-dai-dien">Hãng đại diện <FaChevronDown aria-hidden /></NavLink>
          {brands.length > 0 && <button className={styles.dropdownToggle} type="button" aria-label="Hiển thị hãng đại diện" aria-controls="mobile-brand-menu" aria-expanded={mobileSubmenu === 'brands'} onClick={() => setMobileSubmenu((value) => value === 'brands' ? null : 'brands')}><FaChevronDown aria-hidden /></button>}
          {brands.length > 0 && (
            <div id="mobile-brand-menu" className={`${styles.dropdownMenu} ${styles.brandDropdownMenu} ${mobileSubmenu === 'brands' ? styles.dropdownMenuOpen : ''}`}>
              {brands.map((brand) => (
                <NavLink key={brand.id} to={`/hang-dai-dien#brand-${encodeURIComponent(brand.id)}`}>
                  {brand.name}
                </NavLink>
              ))}
            </div>
          )}
        </div>
        <NavLink to="/dich-vu-ho-tro">Dịch vụ hỗ trợ</NavLink>
        <NavLink to="/tin-tuc">Tin tức</NavLink>
        <NavLink to="/lien-he">Liên hệ</NavLink>

      </nav>
    </header>
  )
}
