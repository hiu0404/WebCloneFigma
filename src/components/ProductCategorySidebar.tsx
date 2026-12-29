import { scopeMenu } from '../lib/scopeMenu'
import { publicCategoryPath } from '../lib/publicCategoryPaths'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { isCategoryVisible, visibleChildCategories, type AdminCategory } from '../data/categories'
import { isActiveMicroscopeCategory, microscopeCategoryUrl, type MicroscopeCategory } from '../data/microscopes'
import { apiGetCategories } from '../services/categoryService'
import { apiGetMicroscopeCategories } from '../services/microscopeCategoryService'
import { productGroups as groups, type ProductGroupKey } from '../data/productGroups'
import { histologyFilterUrl } from '../data/forensicHistology'
import styles from './ProductCategorySidebar.module.css'

type Props = {
  activeGroup: ProductGroupKey
  selectedSlug: string
  subcategories: { slug: string; label: string; children?: { slug: string; label: string }[] }[]
  subcategoryUrl: (slug: string) => string
  counts?: Map<string, number>
  categories?: AdminCategory[]
  scopeShortcuts?: typeof scopeMenu
  microscopeCategories?: MicroscopeCategory[]
}

export function ProductCategorySidebar({ activeGroup, selectedSlug, subcategories, subcategoryUrl, counts, categories, microscopeCategories, scopeShortcuts=scopeMenu }: Props) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openGroup, setOpenGroup] = useState<ProductGroupKey | null>(null)
  const [openCategory, setOpenCategory] = useState<string | null>(null)
  const [loadedCategories, setLoadedCategories] = useState<AdminCategory[]>([])
  const [loadedMicroscopeCategories, setLoadedMicroscopeCategories] = useState<MicroscopeCategory[]>([])

  useEffect(() => {
    if (categories) return
    let alive = true
    void apiGetCategories().then((items) => { if (alive) setLoadedCategories(items) })
    return () => { alive = false }
  }, [categories])

  useEffect(() => {
    if (microscopeCategories) return
    let alive = true
    void apiGetMicroscopeCategories().then((items) => { if (alive) setLoadedMicroscopeCategories(items) })
    return () => { alive = false }
  }, [microscopeCategories])

  const allCategories = categories ?? loadedCategories
  const allMicroscopeCategories = microscopeCategories ?? loadedMicroscopeCategories
  const visibleMicroscopes = allMicroscopeCategories.filter((category) =>
    isActiveMicroscopeCategory(category)
    && (!category.parentSlug || allMicroscopeCategories.some((parent) => parent.slug === category.parentSlug && isActiveMicroscopeCategory(parent))))

  function groupSubcategories(group: ProductGroupKey) {
    if (group === activeGroup) return subcategories
    if (group === 'microscopes') return visibleMicroscopes
      .filter((category) => !category.parentSlug)
      .map((category) => ({ ...category, children: visibleMicroscopes.filter((child) => child.parentSlug === category.slug) }))
    const source = group === 'histology' ? 'equipment' : group
    if (!allCategories.some((category) => category.slug === source && isCategoryVisible(category))) return []
    return visibleChildCategories(allCategories, source)
  }

  function categoryUrl(group: { key: ProductGroupKey; to: string }, slug: string) {
    if (group.key === 'histology') return histologyFilterUrl(slug)
    if (group.key === activeGroup) return subcategoryUrl(slug)
    if (group.key === 'microscopes') return microscopeCategoryUrl(allMicroscopeCategories.find((item) => item.slug === slug) ?? { slug })
    return publicCategoryPath(`${group.to}/${encodeURIComponent(slug)}`)
  }

  return (
    <aside className={styles.sidebar}>
      <button
        className={styles.mobileToggle}
        type="button"
        aria-expanded={mobileOpen}
        aria-controls="product-category-navigation"
        onClick={() => setMobileOpen((value) => !value)}
      >
        <span>Danh mục sản phẩm</span><span aria-hidden="true">▾</span>
      </button>
      <div data-nosnippet>
      <nav id="product-category-navigation" className={mobileOpen ? styles.mobileNavigationOpen : ''} aria-label="Danh mục sản phẩm" onClickCapture={(event) => {
        if (mobileOpen && (event.target as HTMLElement).closest('a')) {
          setMobileOpen(false)
          setOpenGroup(null)
        }
      }}>
        <h2>DANH MỤC SẢN PHẨM</h2>
        <ul className={styles.groups}>
          {groups.map((group) => {
            const expanded = openGroup === group.key
            const groupCategories = groupSubcategories(group.key)
            const groupCounts = group.key === activeGroup ? counts : undefined
            const submenuId = `product-group-${group.key}`
            return (
              <li
                className={`${styles.group} ${expanded ? styles.groupOpen : ''}`}
                key={group.key}
                onPointerEnter={(event) => { if (event.pointerType === 'mouse') setOpenGroup(group.key) }}
                onPointerLeave={(event) => { if (event.pointerType === 'mouse') setOpenGroup(null) }}
                onFocusCapture={(event) => { if (event.target instanceof HTMLAnchorElement) setOpenGroup(group.key) }}
                onBlurCapture={(event) => {
                  const nextTarget = event.relatedTarget
                  if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) setOpenGroup(null)
                }}
              >
                <div className={styles.groupRow}>
                  <Link
                    className={`${styles.groupLink} ${group.key === activeGroup ? styles.activeGroup : ''}`}
                    to={group.to}
                    aria-current={group.key === activeGroup && selectedSlug === 'all' ? 'page' : undefined}
                    aria-expanded={expanded}
                    aria-controls={submenuId}
                  >
                    <span className={styles.triangle} aria-hidden="true" />
                    <span>{group.label}</span>
                  </Link>
                  {groupCategories.length > 0 ? (
                    <button
                      className={styles.expandButton}
                      type="button"
                      aria-label={`${expanded ? 'Thu gọn' : 'Hiển thị'} danh mục con của ${group.label}`}
                      aria-expanded={expanded}
                      aria-controls={submenuId}
                      onClick={(event) => setOpenGroup(event.detail > 0 && window.matchMedia('(hover: hover) and (pointer: fine)').matches ? group.key : expanded ? null : group.key)}
                    >
                      <span aria-hidden="true">▾</span>
                    </button>
                  ) : null}
                </div>
                {groupCategories.length > 0 && (
                  <ul className={styles.children} id={submenuId} hidden={!expanded}>
                    {groupCategories.map((category) => {
                      const hasChildren = Boolean(category.children?.length)
                      const selectedInside = group.key === activeGroup && (category.children?.some((child) => child.slug === selectedSlug) ?? false)
                      const isOpen = hasChildren && (openCategory === category.slug || (openCategory === null && selectedInside))
                      const listId = `product-subcategories-${group.key}-${category.slug}`
                      return (
                        <li
                          className={styles.childItem}
                          key={category.slug}
                          onPointerEnter={(event) => { if (hasChildren && event.pointerType === 'mouse') setOpenCategory(category.slug) }}
                          onPointerLeave={(event) => { if (hasChildren && event.pointerType === 'mouse') setOpenCategory(null) }}
                          onFocusCapture={(event) => { if (hasChildren && event.target instanceof HTMLAnchorElement) setOpenCategory(category.slug) }}
                          onBlurCapture={(event) => {
                            const nextTarget = event.relatedTarget
                            if (hasChildren && (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget))) setOpenCategory(null)
                          }}
                        >
                          <div className={styles.childRow}>
                            <Link
                              className={`${styles.childLink} ${group.key === activeGroup && (selectedSlug === category.slug || selectedInside) ? styles.activeChild : ''}`}
                              to={categoryUrl(group, category.slug)}
                              aria-current={group.key === activeGroup && selectedSlug === category.slug ? 'page' : undefined}
                            >
                              <span>{category.label}{groupCounts ? ` (${groupCounts.get(category.slug) ?? 0})` : ''}</span>
                            </Link>
                            {hasChildren ? (
                              <button
                                className={styles.expandButton}
                                type="button"
                                aria-label={`${isOpen ? 'Thu gọn' : 'Hiển thị'} danh mục con của ${category.label}`}
                                aria-expanded={isOpen}
                                aria-controls={listId}
                                onClick={(event) => setOpenCategory(event.detail > 0 && window.matchMedia('(hover: hover) and (pointer: fine)').matches ? category.slug : isOpen ? '' : category.slug)}
                              >
                                <span aria-hidden="true">▾</span>
                              </button>
                            ) : null}
                          </div>
                          {hasChildren ? (
                            <ul className={styles.grandchildren} id={listId} hidden={!isOpen}>
                              {category.children?.map((child) => (
                                <li key={child.slug}>
                                  <Link
                                    className={`${styles.childLink} ${group.key === activeGroup && selectedSlug === child.slug ? styles.activeChild : ''}`}
                                    to={categoryUrl(group, child.slug)}
                                    aria-current={group.key === activeGroup && selectedSlug === child.slug ? 'page' : undefined}
                                  >
                                    <span>{child.label}{groupCounts ? ` (${groupCounts.get(child.slug) ?? 0})` : ''}</span>
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          ) : null}
                        </li>
                      )
                    })}
                    {group.key === 'microscopes' && scopeShortcuts.map(entry =>
                      <li className={styles.childItem} key={entry.href}>
                        <Link className={styles.childLink} to={entry.href}>{entry.label} ({entry.count})</Link>
                      </li>
                    )}
                  </ul>
                )}
              </li>
            )
          })}
        </ul>
      </nav>
      </div>
    </aside>
  )
}
