import { usePlacements } from '../lib/placements'
import { PlacementGroups, PlacementCards } from '../components/Placements'
import { ModelRow } from '../components/ModelRow'
import { CategoryBuyingGuide } from '../components/CategoryBuyingGuide'
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FigmaImage } from '../components/FigmaImage'
import styles from './ChemicalsPage.module.css'
import { apiGetCategories } from '../services/categoryService'
import { apiGetForensicProducts } from '../services/forensicProductService'
import { apiGetMicroscopes } from '../services/microscopeService'
import type { ForensicProduct } from '../data/forensicProducts'
import type { Microscope } from '../data/microscopes'
import { compareByDisplayOrder } from '../lib/adminStore'
import { productUrl } from '../lib/seo'
import { CategorySeo } from '../components/CategorySeo'
import { Breadcrumb } from '../components/Breadcrumb'
import { ProductCategorySidebar } from '../components/ProductCategorySidebar'
import {
  getChildCategoryLabel,
  isCategoryVisible,
  visibleChildCategories,
  type AdminCategory,
} from '../data/categories'

const PARENT_SLUG = 'forensic-science'
const COMPARISON_SLUG = 'kinh-hien-vi-so-sanh-leica'
const MICROSCOPY_SLUG = 'kinh-hien-vi-giam-dinh-vi-the-leica'

function leicaForensicGroup(item: Pick<ForensicProduct | Microscope, 'name' | 'model'>) {
  const model = `${item.model} ${item.name}`.toUpperCase()
  if (/\bFS[\s-]*(?:CB|C|M)\b/.test(model)) return COMPARISON_SLUG
  if (/\bDM[\s-]*2000\b/.test(model)) return MICROSCOPY_SLUG
  return undefined
}

const legacyCategorySlugs = {
  traditional: 'giam-dinh-truyen-thong-co-hoc-sung-dan',
  documents: 'giam-dinh-tai-lieu-chu-viet-tien-tem',
  biology: 'giam-dinh-sinh-hoc',
  dna: 'giam-dinh-adn',
} as const

type ForensicPageProps = {
  categoryKey?: keyof typeof legacyCategorySlugs
}

function categoryPath(slug: string) {
  return `/giam-dinh-hinh-su/${encodeURIComponent(slug)}`
}

export default function ForensicPage({ categoryKey }: ForensicPageProps) {
  const { categorySlug } = useParams()
  const [products, setProducts] = useState<ForensicProduct[]>([])
  const [microscopes, setMicroscopes] = useState<Microscope[]>([])
  const [categories, setCategories] = useState<AdminCategory[]>([])

  const childCategories = useMemo(() => visibleChildCategories(categories, PARENT_SLUG), [categories])
  const requestedSlug = categoryKey ? legacyCategorySlugs[categoryKey] : categorySlug
  const selectedGroup =
    requestedSlug && childCategories.some((item) => item.slug === requestedSlug) ? requestedSlug : 'all'

  useEffect(() => {
    let alive = true
    Promise.all([apiGetForensicProducts(), apiGetMicroscopes(), apiGetCategories()])
      .then(([list, microscopeList, categoryList]) => {
        if (!alive) return
        setCategories(categoryList)
        const visibleParent = categoryList.find(
          (category) => category.slug === PARENT_SLUG && isCategoryVisible(category),
        )
        const visibleProducts = list
            .filter((product) => (product.status ?? 'active') === 'active')
            .filter((product) => {
              if (!visibleParent) return false
              const childSlug = product.categorySlug
              return !childSlug || visibleParent.children.some((child) => child.slug === childSlug && isCategoryVisible(child))
            })
        setProducts(visibleProducts)
        const existingModels = new Set(visibleProducts.map((item) => item.model.trim().toUpperCase()).filter(Boolean))
        setMicroscopes(visibleParent
          ? microscopeList.filter((item) =>
              (item.status ?? 'active') === 'active'
              && visibleParent.children.some((child) => child.slug === leicaForensicGroup(item) && isCategoryVisible(child))
              && !existingModels.has(item.model.trim().toUpperCase()),
            )
          : [])
      })
      .catch(() => {
        if (!alive) return
        setProducts([])
        setMicroscopes([])
        setCategories([])
      })
    return () => {
      alive = false
    }
  }, [])

  const groupCounts = useMemo(() => {
    const map = new Map<string, number>()
    for (const product of products) {
      const key = product.categorySlug
      map.set(key, (map.get(key) ?? 0) + 1)
      const leicaGroup = leicaForensicGroup(product)
      if (leicaGroup === COMPARISON_SLUG) map.set(leicaGroup, (map.get(leicaGroup) ?? 0) + 1)
    }
    for (const microscope of microscopes) {
      const leicaGroup = leicaForensicGroup(microscope)
      if (leicaGroup) map.set(leicaGroup, (map.get(leicaGroup) ?? 0) + 1)
    }
    return map
  }, [products, microscopes])

  const shownProducts = useMemo(() => {
    const forensic = products
      .filter((product) => selectedGroup === 'all' || product.categorySlug === selectedGroup || leicaForensicGroup(product) === selectedGroup)
      .map((item) => ({ item, kind: 'forensic' as const }))
    const leica = microscopes
      .filter((item) => selectedGroup === 'all' || leicaForensicGroup(item) === selectedGroup)
      .map((item) => ({ item, kind: 'microscope' as const }))
    return [...forensic, ...leica].sort((a, b) => compareByDisplayOrder(a.item, b.item))
  }, [products, microscopes, selectedGroup])

  const pageTitle = 'Giám định, khoa học, kỹ thuật, hình sự'
  const selectedTitle =
    selectedGroup === 'all' ? pageTitle : childCategories.find((item) => item.slug === selectedGroup)?.label ?? pageTitle
  const selectedCategory = childCategories.find((item) => item.slug === selectedGroup)
  const canonical = selectedGroup === 'all' ? '/giam-dinh-hinh-su' : categoryPath(selectedGroup)

  const extra = usePlacements('forensic-science',selectedGroup,groupCounts,shownProducts.map(({item})=>productUrl(item)))
  const total = shownProducts.length + extra.cards.length
  return (
    <div className={styles.page}>
      <CategorySeo title={selectedTitle} description={selectedCategory?.description} canonical={canonical} breadcrumbs={[{ label: 'Trang chủ', to: '/' }, { label: pageTitle, to: '/giam-dinh-hinh-su' }, ...(selectedGroup === 'all' ? [] : [{ label: selectedTitle }])]} />

      <div className={styles.heroWrapper}>
        <FigmaImage
          className={styles.hero}
          src="/assetsFull/Giamdinh.png"
          alt=""
          ariaHidden
          width={1920}
          height={461}
        />

        <div className={styles.heroTitle}>
          <div>{pageTitle}</div>
          <div className={styles.heroTitleSmall}>Trang chủ / {pageTitle}</div>
        </div>
      </div>

      <main className={styles.container}>
        <Breadcrumb items={[{ label: 'Trang chủ', to: '/' }, { label: pageTitle, to: '/giam-dinh-hinh-su' }, ...(selectedGroup === 'all' ? [] : [{ label: selectedTitle }])]} />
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
        <h1 className={styles.title}>{selectedTitle}</h1>

        <PlacementGroups groups={extra.groups}/>
        <div className={styles.categorypage}>
          <ProductCategorySidebar activeGroup="forensic-science" selectedSlug={selectedGroup} subcategories={childCategories} subcategoryUrl={categoryPath} counts={extra.counts} categories={categories} />

          <section className={styles.content}>
            <div className={styles.groupHeader}>
              <h2>{selectedTitle}</h2>
              <p>{total} sản phẩm</p>
            </div>

            {total > 0 ? (
              <div className={styles.productgrid}>
                {shownProducts.map(({ item, kind }) => {
                  return (
                    <Link className={`${styles.productcard} ${styles.equipmentCard}`} key={`${kind}-${item.id}`} to={productUrl(item, kind)}>
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.name} loading="lazy" />
                      ) : (
                        <div className={styles.imagePlaceholder} aria-hidden />
                      )}
                      <div className={styles.productcardContent}>
                        <h3>{item.name}</h3>
                        <dl className={styles.equipmentMeta}>
                          <ModelRow item={item} />
                          <div><dt>Danh mục</dt><dd>{kind === 'microscope' ? getChildCategoryLabel(categories, PARENT_SLUG, leicaForensicGroup(item)) : getChildCategoryLabel(categories, PARENT_SLUG, item.categorySlug)}</dd></div>
                        </dl>
                        <span className={styles.detailButton}>Xem chi tiết <b>→</b></span>
                      </div>
                    </Link>
                  )
                })}
                <PlacementCards cards={extra.cards} styles={styles}/>
              </div>
            ) : (
              <div className={styles.emptyState}>Chưa có sản phẩm trong danh mục này.</div>
            )}
          </section>
        </div>
        <CategoryBuyingGuide canonical={canonical} />
      </main>
    </div>
  )
}
