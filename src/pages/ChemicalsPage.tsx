import { usePlacements } from '../lib/placements'
import { PlacementGroups, PlacementCards } from '../components/Placements'
import { ModelRow } from '../components/ModelRow'
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FigmaImage } from '../components/FigmaImage'
import styles from './ChemicalsPage.module.css'
import type { Product } from '../lib/adminStore'
import { apiGetProducts } from '../services/productService'
import { apiGetCategories } from '../services/categoryService'
import { productMainImageUrl } from '../lib/productImages'
import { compareByDisplayOrder } from '../lib/adminStore'
import { productUrl } from '../lib/seo'
import { CategorySeo } from '../components/CategorySeo'
import { CategoryLandingIntro } from '../components/CategoryLandingIntro'
import { Breadcrumb } from '../components/Breadcrumb'
import { ProductCategorySidebar } from '../components/ProductCategorySidebar'
import {
  getChildCategoryLabel,
  getProductChildCategorySlug,
  isCategoryVisible,
  normalizeProductCategoryFields,
  visibleChildCategories,
  type AdminCategory,
} from '../data/categories'

export function ChemicalsPage() {
  const { categorySlug } = useParams()
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<AdminCategory[]>([])

  const childCategories = useMemo(() => visibleChildCategories(categories, 'chemicals'), [categories])
  const selectedGroup =
    categorySlug && childCategories.some((item) => item.slug === categorySlug) ? categorySlug : 'all'

  useEffect(() => {
    let alive = true
    Promise.all([apiGetProducts(), apiGetCategories()])
      .then(([list, categoryList]) => {
        if (!alive) return
        setCategories(categoryList)
        const visibleChemicals = categoryList.find(
          (category) => category.slug === 'chemicals' && isCategoryVisible(category),
        )
        setProducts(
          list
            .map(normalizeProductCategoryFields)
            .filter((product) => (product.parentCategorySlug ?? product.category ?? 'equipment') === 'chemicals')
            .filter((product) => (product.status ?? 'active') === 'active')
            .filter((product) => {
              if (!visibleChemicals) return false
              const childSlug = getProductChildCategorySlug(product)
              return visibleChemicals.children.some((child) => child.slug === childSlug && isCategoryVisible(child))
            }),
        )
      })
      .catch(() => {
        if (!alive) return
        setProducts([])
        setCategories([])
      })
    return () => {
      alive = false
    }
  }, [])

  const groupCounts = useMemo(() => {
    const map = new Map<string, number>()
    for (const product of products) {
      const key = getProductChildCategorySlug(product)
      map.set(key, (map.get(key) ?? 0) + 1)
    }
    return map
  }, [products])

  const shownProducts = useMemo(() => {
    const list = selectedGroup === 'all'
      ? products
      : products.filter((product) => getProductChildCategorySlug(product) === selectedGroup)
    return [...list].sort(compareByDisplayOrder)
  }, [products, selectedGroup])

  const selectedTitle =
    selectedGroup === 'all'
      ? 'Hóa chất'
      : getChildCategoryLabel(categories, 'chemicals', selectedGroup)
  const selectedCategory = childCategories.find((item) => item.slug === selectedGroup)
  const canonical = selectedGroup === 'all' ? '/hoa-chat' : `/hoa-chat/${selectedGroup}`

  const extra = usePlacements('chemicals',selectedGroup,groupCounts)
  const total = shownProducts.length + extra.cards.length
  return (
    <div className={styles.page}>
      <CategorySeo title={selectedTitle} description={selectedCategory?.description} canonical={canonical} noindex={selectedGroup !== 'all' && !total} breadcrumbs={[{ label: 'Trang chủ', to: '/' }, { label: 'Hóa chất', to: '/hoa-chat' }, ...(selectedGroup === 'all' ? [] : [{ label: selectedTitle }])]} />

      <div className={styles.heroWrapper}>
        <FigmaImage
          className={styles.hero}
          src="/assetsFull/page-banner-dna.png"
          alt=""
          ariaHidden
          width={1920}
          height={461}
        />

        <div className={styles.heroTitle}>
          <div>Hóa chất</div>
          <div className={styles.heroTitleSmall}>Trang chủ / Hóa chất</div>
        </div>
      </div>

      <main className={styles.container}>
        <Breadcrumb items={[{ label: 'Trang chủ', to: '/' }, { label: 'Hóa chất', to: '/hoa-chat' }, ...(selectedGroup === 'all' ? [] : [{ label: selectedTitle }])]} />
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
        <CategoryLandingIntro canonical={canonical} />

        <PlacementGroups groups={extra.groups}/>
        <div className={styles.categorypage}>
          <ProductCategorySidebar activeGroup="chemicals" selectedSlug={selectedGroup} subcategories={childCategories} subcategoryUrl={(slug) => `/hoa-chat/${slug}`} counts={extra.counts} categories={categories} />

          <section className={styles.content}>
            <div className={styles.groupHeader}>
              <h2>{selectedTitle}</h2>
              <p>{total} sản phẩm</p>
            </div>

            {total > 0 ? (
              <div className={styles.productgrid}>
                {shownProducts.map((item) => {
                  const src = productMainImageUrl(item)
                  return (
                    <Link className={`${styles.productcard} ${styles.equipmentCard}`} key={item.id} to={productUrl(item)}>
                      {src ? (
                        <img src={src} alt={item.title} loading="lazy" />
                      ) : (
                        <div className={styles.imagePlaceholder} aria-hidden />
                      )}
                      <div className={styles.productcardContent}>
                        <h3>{item.title}</h3>
                        <dl className={styles.equipmentMeta}>
                          <ModelRow item={item} chemical />
                          <div><dt>Hãng sản xuất</dt><dd>{item.brand || 'Đang cập nhật'}</dd></div>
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
      </main>
    </div>
  )
}

