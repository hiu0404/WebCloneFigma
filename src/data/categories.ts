import type { Product } from '../lib/adminStore'

export type AdminCategoryChild = {
  id: string
  slug: string
  label: string
  description?: string
  imageUrl?: string
  sortOrder?: number
  status?: 'active' | 'hidden'
  children?: AdminCategoryChild[]
}

export type AdminCategory = {
  id: string
  slug: string
  label: string
  description?: string
  imageUrl?: string
  sortOrder?: number
  status?: 'active' | 'hidden'
  children: AdminCategoryChild[]
  forensicLeicaCategoriesInitialized?: boolean
}

export type CategoryInput = {
  id?: string
  slug: string
  label: string
  description?: string
  imageUrl?: string
  sortOrder?: number
  status?: 'active' | 'hidden'
  parentId?: string
  previousSlug?: string
  previousParentId?: string
}

export const DEFAULT_CATEGORIES: AdminCategory[] = [
  {
    id: 'equipment',
    slug: 'equipment',
    label: 'Sản phẩm thiết bị',
    sortOrder: 1,
    status: 'active',
    children: [
      { id: 'trimmingtech', slug: 'trimmingtech', label: 'Bàn phẫu tích bệnh phẩm', sortOrder: 1, status: 'active' },
      { id: 'tissue-processing', slug: 'tissue-processing', label: 'Máy xử lý mô bệnh phẩm', sortOrder: 2, status: 'active' },
      { id: 'casting', slug: 'casting', label: 'Máy đúc mô bệnh phẩm', sortOrder: 3, status: 'active' },
      { id: 'cutting-machine', slug: 'cutting-machine', label: 'Máy cắt bệnh phẩm', sortOrder: 4, status: 'active' },
      { id: 'tissue-tension', slug: 'tissue-tension', label: 'Bể căng mô', sortOrder: 5, status: 'active' },
      { id: 'drying-table', slug: 'drying-table', label: 'Bàn sấy tiêu bản', sortOrder: 6, status: 'active' },
      { id: 'dyeing-machine', slug: 'dyeing-machine', label: 'Máy nhuộm tiêu bản HE', sortOrder: 7, status: 'active' },
      { id: 'immunohistochemistry', slug: 'immunohistochemistry', label: 'Máy nhuộm hóa mô miễn dịch', sortOrder: 8, status: 'active' },
      { id: 'laminating-machine', slug: 'laminating-machine', label: 'Máy dán lamen tự động', sortOrder: 9, status: 'active' },
      { id: 'scaning', slug: 'scaning', label: 'Máy quét tiêu bản kỹ thuật số', sortOrder: 10, status: 'active' },
      { id: 'laser-cassette', slug: 'laser-cassette', label: 'Máy in mã vạch cassette', sortOrder: 11, status: 'active' },
    ],
  },
  {
    id: 'consumables',
    slug: 'consumables',
    label: 'Vật tư tiêu hao',
    sortOrder: 2,
    status: 'active',
    children: [
      { id: 'lam-kinh', slug: 'lam-kinh', label: 'Lam kính', sortOrder: 1, status: 'active' },
      { id: 'lamen-phu-tieu-ban', slug: 'lamen-phu-tieu-ban', label: 'Lamen phủ tiêu bản', sortOrder: 2, status: 'active' },
      { id: 'cassette', slug: 'cassette', label: 'Cassette', sortOrder: 3, status: 'active' },
      { id: 'luoi-dao-cat-benh-pham', slug: 'luoi-dao-cat-benh-pham', label: 'Lưỡi dao cắt bệnh phẩm', sortOrder: 4, status: 'active' },
      { id: 'nen-hat-tinh-khiet', slug: 'nen-hat-tinh-khiet', label: 'Nến hạt tinh khiết', sortOrder: 5, status: 'active' },
      { id: 'khuon-duc-inox', slug: 'khuon-duc-inox', label: 'Khuôn đúc inox', sortOrder: 6, status: 'active' },
    ],
  },
  {
    id: 'chemicals',
    slug: 'chemicals',
    label: 'Hóa chất',
    sortOrder: 3,
    status: 'active',
    children: [
      { id: 'nhuom-thuong-quy', slug: 'nhuom-thuong-quy', label: 'Nhuộm thường quy', sortOrder: 1, status: 'active' },
      { id: 'nhuom-hoa-mo-mien-dich', slug: 'nhuom-hoa-mo-mien-dich', label: 'Nhuộm hóa mô miễn dịch', sortOrder: 2, status: 'active' },
      { id: 'nhuom-dac-biet', slug: 'nhuom-dac-biet', label: 'Nhuộm đặc biệt', sortOrder: 3, status: 'active' },
    ],
  },
  {
    id: 'antibodies',
    slug: 'antibodies',
    label: 'Kháng thể',
    sortOrder: 4,
    status: 'active',
    children: [
      { id: 'khang-the-vitro', slug: 'khang-the-vitro', label: 'Kháng thể Vitro', sortOrder: 1, status: 'active' },
      { id: 'quartett', slug: 'quartett', label: 'Quartett', sortOrder: 2, status: 'active' },
    ],
  },
  {
    id: 'forensic-science',
    slug: 'forensic-science',
    label: 'Giám định, khoa học, kỹ thuật, hình sự',
    sortOrder: 5,
    status: 'active',
    children: [
      {
        id: 'giam-dinh-truyen-thong-co-hoc-sung-dan',
        slug: 'giam-dinh-truyen-thong-co-hoc-sung-dan',
        label: 'Truyền thống, cơ học, súng đạn',
        sortOrder: 1,
        status: 'active',
      },
      {
        id: 'giam-dinh-tai-lieu-chu-viet-tien-tem',
        slug: 'giam-dinh-tai-lieu-chu-viet-tien-tem',
        label: 'Tài liệu, chữ viết, tiền, tem',
        sortOrder: 2,
        status: 'active',
      },
      { id: 'giam-dinh-sinh-hoc', slug: 'giam-dinh-sinh-hoc', label: 'Sinh học', sortOrder: 3, status: 'active' },
      { id: 'giam-dinh-adn', slug: 'giam-dinh-adn', label: 'ADN', sortOrder: 4, status: 'active' },
      { id: 'kinh-hien-vi-so-sanh-leica', slug: 'kinh-hien-vi-so-sanh-leica', label: 'Kính so sánh Leica', description: 'Kính hiển vi so sánh Leica phục vụ đối chiếu dấu vết súng đạn và tài liệu trong giám định hình sự.', sortOrder: 5, status: 'active' },
      { id: 'kinh-hien-vi-giam-dinh-vi-the-leica', slug: 'kinh-hien-vi-giam-dinh-vi-the-leica', label: 'Kính Leica giám định vi thể', description: 'Kính hiển vi Leica DM2000 hỗ trợ quan sát mẫu sinh học, tóc, sợi và dấu vết vi thể.', sortOrder: 6, status: 'active' },
    ],
  },
  {
    id: 'intensive-care',
    slug: 'intensive-care',
    label: 'Đường tiếp cận mạch máu',
    sortOrder: 6,
    status: 'active',
    children: [
      { id: 'duong-tiep-can-dong-mach', slug: 'duong-tiep-can-dong-mach', label: 'Đường tiếp cận động mạch', sortOrder: 1, status: 'active', children: [] },
      { id: 'duong-truyen-ngoai-vi', slug: 'duong-truyen-ngoai-vi', label: 'Đường truyền ngoại vi', sortOrder: 2, status: 'active', children: [] },
      { id: 'duong-truyen-trung-tam', slug: 'duong-truyen-trung-tam', label: 'Đường truyền trung tâm', sortOrder: 3, status: 'active', children: [] },
    ],
  },
]

export function cloneCategories(categories: AdminCategory[]) {
  return normalizeCategories(categories).map((item) => ({
    ...item,
    children: item.children.map((child) => ({ ...child, children: child.children?.map((nested) => ({ ...nested })) })),
  }))
}

export function normalizeCategories(categories: AdminCategory[]) {
  return categories
    .map((item, index) => ({
      ...item,
      sortOrder: Number.isFinite(Number(item.sortOrder)) ? Number(item.sortOrder) : index + 1,
      status: normalizeCategoryStatus(item.status),
      children: (item.children ?? [])
        .map((child, childIndex) => ({
          ...child,
          sortOrder: Number.isFinite(Number(child.sortOrder)) ? Number(child.sortOrder) : childIndex + 1,
          status: normalizeCategoryStatus(child.status),
          children: (child.children ?? [])
            .map((nested, nestedIndex) => ({
              ...nested,
              sortOrder: Number.isFinite(Number(nested.sortOrder)) ? Number(nested.sortOrder) : nestedIndex + 1,
              status: normalizeCategoryStatus(nested.status),
            }))
            .sort(sortCategoryNodes),
        }))
        .sort(sortCategoryNodes),
    }))
    .sort(sortCategoryNodes)
}

export function sortCategoryNodes<T extends { sortOrder?: number; label: string }>(a: T, b: T) {
  return (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.label.localeCompare(b.label, 'vi')
}

export function normalizeCategoryStatus(status?: string) {
  return status === 'hidden' ? 'hidden' as const : 'active' as const
}

export function isCategoryVisible(category?: { status?: string }) {
  return normalizeCategoryStatus(category?.status) === 'active'
}

export function visibleChildCategories(categories: AdminCategory[], parentSlug: string) {
  return (findParentCategory(categories, parentSlug)?.children ?? [])
    .filter(isCategoryVisible)
    .map((child) => ({ ...child, children: child.children?.filter(isCategoryVisible) }))
}

export function visibleCategoryOptions(categories: AdminCategory[], parentSlug: string) {
  return visibleChildCategories(categories, parentSlug).flatMap((child) => [child, ...(child.children ?? [])])
}

export function findParentCategory(categories: AdminCategory[], slug?: string) {
  return categories.find((item) => item.slug === slug)
}

export function findChildCategory(categories: AdminCategory[], parentSlug?: string, childSlug?: string) {
  const children = findParentCategory(categories, parentSlug)?.children ?? []
  return children.find((item) => item.slug === childSlug)
    ?? children.flatMap((item) => item.children ?? []).find((item) => item.slug === childSlug)
}

export function findChildCategoryParent(categories: AdminCategory[], parentSlug: string, childSlug?: string) {
  return findParentCategory(categories, parentSlug)?.children.find((item) => item.children?.some((nested) => nested.slug === childSlug))
}

export function getCategoryLabel(categories: AdminCategory[], slug?: string) {
  return findParentCategory(categories, slug)?.label ?? 'Chưa phân loại'
}

export function getChildCategoryLabel(categories: AdminCategory[], parentSlug?: string, childSlug?: string) {
  return findChildCategory(categories, parentSlug, childSlug)?.label ?? 'Chưa phân nhóm'
}

export function getProductParentCategorySlug(product: Pick<Product, 'category' | 'parentCategorySlug'>) {
  return product.parentCategorySlug ?? product.category ?? 'equipment'
}

export function getProductChildCategorySlug(
  product: Pick<Product, 'categoryId' | 'categorySlug' | 'consumableGroup' | 'chemicalGroup' | 'category' | 'parentCategorySlug'>,
) {
  const parent = getProductParentCategorySlug(product)
  if (product.categorySlug) return product.categorySlug
  if (product.categoryId) return product.categoryId
  if (parent === 'consumables') return product.consumableGroup ?? ''
  if (parent === 'chemicals') return product.chemicalGroup ?? ''
  return ''
}

export function normalizeProductCategoryFields<T extends Partial<Product>>(product: T): T {
  const parentCategorySlug = product.parentCategorySlug ?? product.category ?? 'equipment'
  const categorySlug =
    product.categorySlug ??
    product.categoryId ??
    (parentCategorySlug === 'consumables'
      ? product.consumableGroup
      : parentCategorySlug === 'chemicals'
        ? product.chemicalGroup
        : undefined)

  return {
    ...product,
    category: parentCategorySlug,
    parentCategorySlug,
    categoryId: product.categoryId ?? categorySlug,
    categorySlug,
    consumableGroup: parentCategorySlug === 'consumables' ? categorySlug : product.consumableGroup,
    chemicalGroup: parentCategorySlug === 'chemicals' ? categorySlug : product.chemicalGroup,
  }
}

export function makeSlug(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
