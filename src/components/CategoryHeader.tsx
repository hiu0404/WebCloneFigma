import type { ComponentProps } from 'react'
import { useLocation } from 'react-router-dom'
import { initialCategory } from '../lib/initialCategory'
import { CategorySeo } from './CategorySeo'
import { Breadcrumb } from './Breadcrumb'
import styles from './CategoryHeader.module.css'

type Props = ComponentProps<typeof CategorySeo> & { pending: boolean; forensic?: boolean }

export function CategoryHeader({ pending, forensic, ...props }: Props) {
  const { pathname, key } = useLocation()
  const initial = pending && initialCategory?.canonical === pathname && initialCategory.entryKey === key
    ? initialCategory : undefined
  // Do not publish the parent category or an inferred brand for a pending route.
  if (pending && !initial && (pathname !== props.canonical || pathname === '/kinh-hien-vi')) {
    return <div className={styles.banner} role="status">Đang tải danh mục…</div>
  }
  const page = initial || props
  return <>
    <CategorySeo {...page} />
    <div className={styles.banner} data-category-header="" data-forensic={forensic || undefined}>
      <Breadcrumb items={page.breadcrumbs} />
      <h1>{page.title}</h1>
    </div>
  </>
}
