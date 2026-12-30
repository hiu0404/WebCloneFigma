import { usePlacements } from '../lib/placements'
import { PlacementGroups, PlacementCards } from '../components/Placements'
import { cmsEquipmentSlug, publicCategoryPath } from '../lib/publicCategoryPaths'
import { initialPage, responsive } from '../lib/responsive'
import { pathologyOnly, histologyOnly, histologyDescription, histologyFilterUrl, histologyIntro, histologyNote, histologyPath, histologyTitle, visibleEquipment } from '../data/forensicHistology'
import { ModelRow } from '../components/ModelRow'
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { FigmaImage } from '../components/FigmaImage'
import type { Product } from '../lib/adminStore'
import { compareByDisplayOrder } from '../lib/adminStore'
import {
  getChildCategoryLabel,
  getProductChildCategorySlug,
  normalizeProductCategoryFields,
  visibleChildCategories,
  type AdminCategory,
} from '../data/categories'
import { productMainImageUrl } from '../lib/productImages'
import { apiGetCategories } from '../services/categoryService'
import { apiGetProducts } from '../services/productService'
import { productUrl } from '../lib/seo'
import { CategorySeo } from '../components/CategorySeo'
import { CategoryBuyingGuide } from '../components/CategoryBuyingGuide'
import { CategoryLandingIntro } from '../components/CategoryLandingIntro'
import { Breadcrumb } from '../components/Breadcrumb'
import { ProductCategorySidebar } from '../components/ProductCategorySidebar'
import styles from './ConsumablesPage.module.css'

function equipmentCategoryUrl(slug: string) {
  return publicCategoryPath(`/giai-phau-benh/${encodeURIComponent(slug)}`)
}

type Props = { categorySlug?: string; histology?: boolean }

export function EquipmentCatalogPage({ categorySlug, histology = false }: Props) {
  const [search] = useSearchParams()
  const rootPath = histology ? histologyPath : '/giai-phau-benh'
  const rootTitle = histology ? histologyTitle : 'Thiết bị giải phẫu bệnh'
  const { categorySlug: routeCategorySlug } = useParams()
  const [equipment, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<AdminCategory[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    Promise.all([apiGetProducts(), apiGetCategories()])
      .then(([productList, categoryList]) => {
        if (!alive) return
        setCategories(categoryList)
        setProducts(visibleEquipment(productList.map(normalizeProductCategoryFields), categoryList))
      })
      .catch(() => alive && (setProducts([]), setCategories([])))
      .finally(() => alive && setLoading(false))
    return () => { alive = false }
  }, [])

  const products = useMemo(() => equipment.filter(item => histology ? !pathologyOnly(item) : !histologyOnly(item)), [equipment, histology])
  const childCategories = useMemo(() => visibleChildCategories(categories, 'equipment'), [categories])
  const requestedSlug = cmsEquipmentSlug((histology ? search.get('nhom') : categorySlug ?? routeCategorySlug) || '')
  const initialTitle = !histology && loading && requestedSlug && initialPage?.path === equipmentCategoryUrl(requestedSlug) ? initialPage.title : ''
  const selectedSlug = requestedSlug && (initialTitle || childCategories.some((item) => item.slug === requestedSlug)) ? requestedSlug : 'all'
  const counts = useMemo(() => {
    const result = new Map<string, number>()
    products.forEach((item) => {
      const slug = getProductChildCategorySlug(item)
      result.set(slug, (result.get(slug) ?? 0) + 1)
    })
    return result
  }, [products])
  const shownProducts = useMemo(
    () => [...(selectedSlug === 'all' ? products : products.filter((item) => getProductChildCategorySlug(item) === selectedSlug))]
      .sort(compareByDisplayOrder),
    [products, selectedSlug],
  )
  const title = initialTitle || (selectedSlug === 'all' ? rootTitle : getChildCategoryLabel(categories, 'equipment', selectedSlug))

  const selectedCategory = childCategories.find((item) => item.slug === selectedSlug)
  const canonical = histology || selectedSlug === 'all' ? rootPath : equipmentCategoryUrl(selectedSlug)
  // Keep established editorial pages accessible when the only machines belong to histology.
  const extra = usePlacements(histology?'histology':'equipment',selectedSlug,counts)
  const total = shownProducts.length + extra.cards.length
  const guideOnly = !histology && !loading && !total && equipment.some(item =>
    histologyOnly(item) && getProductChildCategorySlug(item) === selectedSlug)
  const breadcrumbs = [{ label: 'Trang chủ', to: '/' }, { label: rootTitle, to: rootPath }, ...(selectedSlug === 'all' ? [] : [{ label: title }])]

  return (
    <div className={styles.page}>
      <CategorySeo title={histology ? rootTitle : title} description={histology ? histologyDescription : selectedCategory?.description} canonical={canonical} noindex={!guideOnly && !histology && !loading && selectedSlug !== 'all' && total === 0} breadcrumbs={breadcrumbs} />
      <div className={styles.heroWrapper}>
        <FigmaImage className={styles.hero} src="/assetsFull/page-banner-dna.png" alt="" ariaHidden width={1920} height={461} />
        <div className={styles.heroOverlay} />
        <div className={styles.heroTitle}><div>{rootTitle}</div><p>Trang chủ / {rootTitle}</p></div>
      </div>
      <main className={styles.container}>
        <Breadcrumb items={breadcrumbs} />
        <section className={styles.benefitBar}>
          <div className={styles.benefitItem}><span>◎</span><div><strong>Chất lượng quốc tế</strong><small>Đạt tiêu chuẩn</small></div></div>
          <div className={styles.benefitItem}><span>◉</span><div><strong>Công nghệ tiên tiến</strong><small>Hiệu quả vượt trội</small></div></div>
          <div className={styles.benefitItem}><span>⚙</span><div><strong>Đa dạng sản phẩm</strong><small>Đáp ứng mọi nhu cầu</small></div></div>
          <div className={styles.benefitItem}><span>☎</span><div><strong>Hỗ trợ kỹ thuật 24/7</strong><small>Đồng hành cùng bạn</small></div></div>
        </section>
        <h1 className={styles.title}>{histology ? rootTitle : title}</h1>
        {histology ? <p className={styles.histologyIntro}>{histologyIntro}</p> : <CategoryLandingIntro canonical={canonical} deferGuide />}
        <PlacementGroups groups={extra.groups}/>
        <div className={styles.categorypage}>
          <ProductCategorySidebar activeGroup={histology ? 'histology' : 'equipment'} selectedSlug={selectedSlug} subcategories={childCategories} subcategoryUrl={histology ? histologyFilterUrl : equipmentCategoryUrl} counts={extra.counts} categories={categories} />
          <section className={styles.content}>
            {guideOnly ? <CategoryBuyingGuide canonical={canonical} /> : <>
            <div className={styles.groupHeader} id="product-list"><h2>{histology && selectedSlug === 'all' ? 'Danh sách thiết bị' : title}</h2>{histology && selectedSlug !== 'all' && <Link to={rootPath}>Xem tất cả thiết bị</Link>}<p>{total} sản phẩm</p></div>
            {loading ? <div className={styles.emptyState}>Đang tải sản phẩm...</div> : total ? (
              <div className={styles.productgrid}>{shownProducts.map((item) => {
                const image = productMainImageUrl(item)
                const note = histology && histologyNote(item)
                return <Link className={`${styles.productcard} ${styles.equipmentCard}`} to={productUrl(item)} key={item.id}>
                  {image ? <img {...responsive(image)} src={image} alt={item.title} loading="lazy" /> : <div className={styles.imagePlaceholder} />}
                  <div className={styles.productcardContent}>
                    <h3>{item.title}</h3>
                    <dl className={styles.equipmentMeta}>
                      <ModelRow item={item} />
                      <div><dt>Hãng sản xuất</dt><dd>{item.brand || 'Đang cập nhật'}</dd></div>
                    </dl>
                    {note && <p className={styles.histologyNote}>{note}</p>}
                    <span className={styles.detailButton}>Xem chi tiết <b>→</b></span>
                  </div>
                </Link>
              })}
                <PlacementCards cards={extra.cards} styles={styles}/></div>
            ) : <div className={styles.emptyState}>Chưa có sản phẩm trong danh mục này.</div>}
            </>}
          </section>
        </div>
        {!histology && !guideOnly && <CategoryBuyingGuide canonical={canonical} />}
      </main>
    </div>
  )
}
