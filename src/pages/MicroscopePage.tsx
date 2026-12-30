import { usePlacements } from '../lib/placements'
import { PlacementGroups, PlacementCards } from '../components/Placements'
import { cmsCategoryPath } from '../lib/publicCategoryPaths'
import { CategoryBuyingGuide } from '../components/CategoryBuyingGuide'
import { useEffect, useMemo, useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { FigmaImage } from '../components/FigmaImage'
import { MicroscopeCard } from '../components/microscope/MicroscopeCard'
import { ProductCategorySidebar } from '../components/ProductCategorySidebar'
import {
  getMicroscopeCategoryLabel,
  isActiveMicroscopeCategory,
  microscopeCategoryUrl,
  type Microscope,
  type MicroscopeCategory,
} from '../data/microscopes'
import { apiGetMicroscopeCategories } from '../services/microscopeCategoryService'
import { MicroscopeApplications, type Shortcut, type ApplicationGroup } from '../lib/MicroscopeApplications.js'
import { Link } from 'react-router-dom'
import { apiGetMicroscopeCatalog } from '../services/microscopeService'
import { scopeList, scopeSeo } from '../lib/microscopeCatalog.js'
import { CategorySeo } from '../components/CategorySeo'
import { CategoryLandingIntro } from '../components/CategoryLandingIntro'
import { Breadcrumb } from '../components/Breadcrumb'
import styles from './ConsumablesPage.module.css'

const MicroscopePage = () => {
  const params = useParams()
  const [, , categorySlug, subcategorySlug] = cmsCategoryPath('/kinh-hien-vi/' + (params.categorySlug || '') + (params.subcategorySlug ? '/' + params.subcategorySlug : '')).split('/')
  const [categories, setCategories] = useState<MicroscopeCategory[]>([])
  const [microscopes, setMicroscopes] = useState<Microscope[]>([])
  const [comparison, setComparison] = useState<Microscope[]>([])
  const [groups, setGroups] = useState<ApplicationGroup[]>([])
  const [quick, setQuick] = useState<Shortcut[]>([])
  const [techniques, setTechniques] = useState<ApplicationGroup['links']>([])
  const {hash,key} = useLocation()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    Promise.all([apiGetMicroscopeCategories(), apiGetMicroscopeCatalog()])
      .then(([categoryList, {items:microscopeList,comparison,groups,quick,techniques}]) => {
        if (!alive) return
        const activeCategories = categoryList.filter((category) =>
          isActiveMicroscopeCategory(category) &&
          (!category.parentSlug || categoryList.some((parent) => parent.slug === category.parentSlug && isActiveMicroscopeCategory(parent))),
        )
        const activeSlugs = new Set(activeCategories.map((item) => item.slug))
        setCategories(activeCategories)
        setComparison(comparison)
        setGroups(groups)
        setQuick(quick)
        setTechniques(techniques)
        setMicroscopes(
          microscopeList.filter(
            (item) => (item.status ?? 'active') === 'active' && activeSlugs.has(item.categorySlug),
          ),
        )
      })
      .catch(() => {
        if (!alive) return
        setCategories([])
        setMicroscopes([])
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [])

  const requestedCategory = subcategorySlug
    ? categories.find((category) => category.slug === subcategorySlug && category.parentSlug === categorySlug)
    : categories.find((category) => category.slug === categorySlug)
  const selectedSlug = requestedCategory?.slug ?? 'all'
  const parentCategory = requestedCategory?.parentSlug
    ? categories.find((category) => category.slug === requestedCategory.parentSlug)
    : undefined
  const sidebarCategories = useMemo(() => categories
    .filter((category) => !category.parentSlug)
    .map((category) => ({
      ...category,
      children: categories.filter((child) => child.parentSlug === category.slug),
    })), [categories])

  const counts = useMemo(() => new Map(categories.map(c =>
    [c.slug, scopeList(microscopes,comparison,categories,c.slug).length]
  )), [microscopes,comparison,categories])
  const shownMicroscopes = scopeList(microscopes,comparison,categories,selectedSlug)

  useEffect(() => {
    if (loading || !hash) return
    const target = document.getElementById(hash.slice(1))
    if (!target) return
    const details = target.closest('details')
    if (details) details.open = true
    target.setAttribute('data-scope-target','true')
    const frame = requestAnimationFrame(() => target.scrollIntoView({block:'start'}))
    return () => {
      target.removeAttribute('data-scope-target')
      cancelAnimationFrame(frame)
    }
  },[loading,hash,key,selectedSlug])

  const selectedTitle =
    selectedSlug === 'all' ? 'Kính hiển vi' : getMicroscopeCategoryLabel(categories, selectedSlug)
  const canonical = requestedCategory ? microscopeCategoryUrl(requestedCategory) : '/kinh-hien-vi'
  const extra = usePlacements('microscopes',selectedSlug,counts)
  const total = shownMicroscopes.length + extra.cards.length
  const meta = scopeSeo(canonical,[...shownMicroscopes,...extra.cards])
  const breadcrumbs = [
    { label: 'Trang chủ', to: '/' },
    { label: 'Kính hiển vi', to: '/kinh-hien-vi' },
    ...(parentCategory ? [{ label: parentCategory.label, to: microscopeCategoryUrl(parentCategory) }] : []),
    ...(selectedSlug === 'all' ? [] : [{ label: selectedTitle }]),
  ]

  return (
    <div className={styles.page}>
      <CategorySeo title={meta?.heading || selectedTitle} metadata={meta} items={[...shownMicroscopes,...extra.cards]} canonical={canonical} noindex={!loading && selectedSlug !== 'all' && total === 0} breadcrumbs={breadcrumbs} />

      <div className={styles.heroWrapper}>
        <FigmaImage className={styles.hero} src="/assetsFull/page-banner-dna.png" alt="" ariaHidden width={1920} height={461} />
        <div className={styles.heroOverlay} />
        <div className={styles.heroTitle}><div>Kính hiển vi</div><p>Trang chủ / Kính hiển vi</p></div>
      </div>

      <main className={styles.container}>
        <Breadcrumb items={breadcrumbs} />
                <section className={styles.benefitBar}>
                    <div className={styles.benefitItem}>
                        <span aria-hidden>&#9678;</span>
                        <div><strong>Chất lượng quốc tế</strong><small>Đạt tiêu chuẩn</small></div>
                    </div>
                    <div className={styles.benefitItem}>
                        <span aria-hidden>&#9673;</span>
                        <div><strong>Công nghệ tiên tiến</strong><small>Hiệu quả vượt trội</small></div>
                    </div>
                    <div className={styles.benefitItem}>
                        <span aria-hidden>&#9881;</span>
                        <div><strong>Đa dạng sản phẩm</strong><small>Đáp ứng mọi nhu cầu</small></div>
                    </div>
                    <div className={styles.benefitItem}>
                        <span aria-hidden>&#9742;</span>
                        <div><strong>Hỗ trợ kỹ thuật 24/7</strong><small>Đồng hành cùng bạn</small></div>
                    </div>
                </section>
        <h1 className={styles.title+" scope-heading"}>{meta?.heading || selectedTitle}</h1>
        {meta && categorySlug && <p className="scope-intro">{meta.description}</p>}
        <CategoryLandingIntro canonical={canonical} deferGuide names={new Map(microscopes.map(p=>[`/san-pham/${p.slug}`,p.name]))} />

        {!categorySlug && <MicroscopeApplications groups={groups} quick={quick} techniques={techniques} link={Link} />}

        <PlacementGroups groups={extra.groups}/>
        <div className={styles.categorypage}>
          <ProductCategorySidebar
            activeGroup="microscopes"
            selectedSlug={selectedSlug}
            subcategories={sidebarCategories}
            subcategoryUrl={(slug) => microscopeCategoryUrl(categories.find((category) => category.slug === slug) ?? { slug })}
            scopeShortcuts={quick}
            counts={extra.counts}
            microscopeCategories={categories}
          />

          <section id="danh-sach-kinh" className={styles.content}>
            <div className={styles.groupHeader+" scope-count"}>
              <h2>{selectedTitle}</h2>
              <p>{loading ? 'Đang tải…' : total+' kết quả'}</p>
            </div>

            {loading ? (
              <div className={styles.emptyState}>Đang tải kính hiển vi...</div>
            ) : total > 0 ? (
              <div className={styles.productgrid}>
                {shownMicroscopes.map((microscope) => (
                  <MicroscopeCard
                    key={microscope.slug}
                    microscope={microscope}
                  />
                ))}
                <PlacementCards cards={extra.cards} styles={styles}/>
              </div>
            ) : (
              <div className={styles.emptyState}>Chưa có kính hiển vi trong danh mục này.</div>
            )}
          </section>
        </div>
        <CategoryBuyingGuide canonical={canonical} />
      </main>
    </div>
  )
}

export default MicroscopePage

