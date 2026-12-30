import { usePlacements } from '../lib/placements'
import { PlacementGroups, PlacementCards } from '../components/Placements'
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
import { VitroAntibodyShowcase } from '../components/VitroAntibodyShowcase'
import { VITRO_ANTIBODY_DESCRIPTION, VITRO_ANTIBODY_PANELS } from '../data/vitroAntibodyPanels'
import { normalizeSiteSearch } from '../lib/siteSearch'
import {
  getChildCategoryLabel,
  getProductChildCategorySlug,
  isCategoryVisible,
  normalizeProductCategoryFields,
  visibleChildCategories,
  type AdminCategory,
} from '../data/categories'

export function AntibodiesPage() {
  const { categorySlug } = useParams()
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<AdminCategory[]>([])

  const childCategories = useMemo(() => visibleChildCategories(categories, 'antibodies'), [categories])
  const selectedGroup =
    categorySlug && childCategories.some((item) => item.slug === categorySlug) ? categorySlug : 'all'

  useEffect(() => {
    let alive = true
    Promise.all([apiGetProducts(), apiGetCategories()])
      .then(([list, categoryList]) => {
        if (!alive) return
        setCategories(categoryList)
        const visibleAntibodies = categoryList.find(
          (category) => category.slug === 'antibodies' && isCategoryVisible(category),
        )
        setProducts(
          list
            .map(normalizeProductCategoryFields)
            .filter((product) => (product.parentCategorySlug ?? product.category ?? 'equipment') === 'antibodies')
            .filter((product) => (product.status ?? 'active') === 'active')
            .filter((product) => {
              if (!visibleAntibodies) return false
              const childSlug = getProductChildCategorySlug(product)
              return !childSlug || visibleAntibodies.children.some((child) => child.slug === childSlug && isCategoryVisible(child))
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

  const antibodyDestination = (product: Product) => {
    const name = normalizeSiteSearch(product.title)
    const slug = product.slug === 'benh-ly-lympho' ? 'benh-ly-mo-lympho' : product.slug
    const panel = VITRO_ANTIBODY_PANELS.find((item) =>
      slug === item.slug || name.includes(normalizeSiteSearch(item.title)) || name.includes(normalizeSiteSearch(item.original)),
    )
    if (panel) return '/khang-the/khang-the-vitro/' + panel.slug
    return name.includes('vitro') || normalizeSiteSearch(product.brand || '').includes('vitro')
      ? '/khang-the/khang-the-vitro'
      : productUrl(product)
  }

  const selectedTitle =
    selectedGroup === 'all' ? 'Kháng thể' : getChildCategoryLabel(categories, 'antibodies', selectedGroup)
  const selectedCategory = childCategories.find((item) => item.slug === selectedGroup)
  const canonical = selectedGroup === 'all' ? '/khang-the' : `/khang-the/${selectedGroup}`
  const isVitroCategory = selectedGroup === 'khang-the-vitro'
  const breadcrumbs = [
    { label: 'Trang chủ', to: '/' },
    { label: 'Kháng thể', to: '/khang-the' },
    ...(selectedGroup === 'all' ? [] : [{ label: selectedTitle }]),
  ]

  const extra = usePlacements('antibodies',selectedGroup,groupCounts)
  const total = shownProducts.length + extra.cards.length
  return (
    <div className={styles.page}>
      <CategorySeo title={selectedTitle} description={selectedCategory?.description || (isVitroCategory ? VITRO_ANTIBODY_DESCRIPTION : undefined)} canonical={canonical} image={isVitroCategory ? '/assetsFull/vitro.png' : undefined} noindex={selectedGroup !== 'all' && !isVitroCategory && !total} breadcrumbs={breadcrumbs} />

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
          <div>{selectedTitle}</div>
          <div className={styles.heroTitleSmall}>Trang chủ / Kháng thể{selectedGroup === 'all' ? '' : ` / ${selectedTitle}`}</div>
        </div>
      </div>

      <main className={styles.container}>
        <Breadcrumb items={breadcrumbs} />
        {!isVitroCategory && <section className={styles.benefitBar}>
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
                </section>}
        <h1 className={styles.title}>{selectedTitle}</h1>
        <CategoryLandingIntro canonical={canonical} />

        <PlacementGroups groups={extra.groups}/>
        <div className={styles.categorypage}>
          <ProductCategorySidebar activeGroup="antibodies" selectedSlug={selectedGroup} subcategories={childCategories} subcategoryUrl={(slug) => `/khang-the/${slug}`} counts={extra.counts} categories={categories} />

          <section className={styles.content}>
            {selectedGroup === 'all' && childCategories.length > 0 && (
              <nav className={styles.categoryChoices} aria-label="Các nhóm kháng thể">
                {childCategories.map((category) => (
                  <Link key={category.slug} to={`/khang-the/${category.slug}`}>
                    <span>{category.label}</span><span aria-hidden="true">→</span>
                  </Link>
                ))}
              </nav>
            )}
            {isVitroCategory && <div className={styles.vitroShowcase}><VitroAntibodyShowcase /></div>}
            <div className={styles.groupHeader}>
              <h2>{isVitroCategory ? 'Sản phẩm Vitro hiện có tại Ecolink' : selectedTitle}</h2>
              <p>{total} sản phẩm</p>
            </div>

            {total > 0 ? (
              <div className={styles.productgrid}>
                {shownProducts.map((item) => {
                  const src = productMainImageUrl(item)
                  return (
                    <Link className={`${styles.productcard} ${styles.equipmentCard}`} key={item.id} to={antibodyDestination(item)}>
                      {src ? (
                        <img src={src} alt={item.title} loading="lazy" />
                      ) : (
                        <div className={styles.imagePlaceholder} aria-hidden />
                      )}
                      <div className={styles.productcardContent}>
                        <h3>{item.title}</h3>
                        {(item.shortDescription || item.description) && (
                          <p className={styles.antibodyDescription}>{item.shortDescription || item.description}</p>
                        )}
                        <dl className={styles.equipmentMeta}>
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
              <div className={styles.emptyState}>
                {isVitroCategory ? 'Chưa có mã kháng thể Vitro được đăng trong hệ thống Ecolink. Bạn có thể xem tài liệu Vitro ở trên hoặc liên hệ để hỏi sản phẩm cụ thể.' : 'Chưa có sản phẩm trong danh mục này.'}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  )
}

