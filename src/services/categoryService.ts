import { apiUrl, catalogFetch } from '../lib/apiClient'
import {
  cloneCategories,
  DEFAULT_CATEGORIES,
  normalizeCategories,
  type AdminCategory,
  type CategoryInput,
} from '../data/categories'

const LS_CATEGORIES_KEY = 'admin_categories_v1'

class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

function safeJsonParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function readLocalCategories() {
  const saved = safeJsonParse<AdminCategory[]>(localStorage.getItem(LS_CATEGORIES_KEY), [])
  if (Array.isArray(saved) && saved.length > 0) {
    const categories: AdminCategory[] = cloneCategories(saved)
    let changed = false
    const vascular = categories.find((item) => item.slug === 'intensive-care')
    if (vascular?.label === 'Hồi sức tích cực') {
      vascular.label = 'Đường tiếp cận mạch máu'
      changed = true
    }
    const forensic = categories.find((item) => item.slug === 'forensic-science')
    const defaultForensic = DEFAULT_CATEGORIES.find((item) => item.slug === 'forensic-science')
    if (forensic && defaultForensic && !forensic.forensicLeicaCategoriesInitialized) {
      for (const child of defaultForensic.children.filter((item) => item.slug.startsWith('kinh-hien-vi-'))) {
        if (!forensic.children.some((item) => item.slug === child.slug)) forensic.children.push({ ...child })
      }
      forensic.forensicLeicaCategoriesInitialized = true
      changed = true
    }
    for (const defaultCategory of DEFAULT_CATEGORIES) {
      if (!categories.some((item) => item.slug === defaultCategory.slug)) {
        categories.push(cloneCategories([defaultCategory])[0])
        changed = true
      }
    }
    if (changed) writeLocalCategories(categories)
    return normalizeCategories(categories)
  }
  const seeded = cloneCategories(DEFAULT_CATEGORIES)
  localStorage.setItem(LS_CATEGORIES_KEY, JSON.stringify(seeded))
  return seeded
}

function writeLocalCategories(categories: AdminCategory[]) {
  localStorage.setItem(LS_CATEGORIES_KEY, JSON.stringify(normalizeCategories(categories)))
}

function mergeDefaultCategories(categories: AdminCategory[]) {
  const next = cloneCategories(categories.length > 0 ? categories : DEFAULT_CATEGORIES)
  let changed = false
  const vascular = next.find((item) => item.slug === 'intensive-care')
  if (vascular?.label === 'Hồi sức tích cực') {
    vascular.label = 'Đường tiếp cận mạch máu'
    changed = true
  }
  for (const defaultCategory of DEFAULT_CATEGORIES) {
    if (!next.some((item) => item.slug === defaultCategory.slug)) {
      next.push(cloneCategories([defaultCategory])[0])
      changed = true
    }
  }
  return changed ? normalizeCategories(next) : next
}

async function readApiError(res: Response, fallback: string) {
  try {
    const body = (await res.json()) as { error?: string }
    if (typeof body?.error === 'string' && body.error.trim()) return body.error
  } catch {
    /* ignore */
  }
  return fallback
}

async function apiErrorFromResponse(res: Response, fallback: string) {
  return new ApiError(await readApiError(res, fallback), res.status)
}

export async function apiGetCategories(): Promise<AdminCategory[]> {
  try {
    const res = await catalogFetch(apiUrl('/api/categories'), { credentials: 'include' })
    if (!res.ok) throw new Error('Không tải được danh mục')
    const data = (await res.json()) as unknown
    return Array.isArray(data) ? mergeDefaultCategories(data as AdminCategory[]) : cloneCategories(DEFAULT_CATEGORIES)
  } catch {
    if (import.meta.env.DEV) return readLocalCategories()
    return cloneCategories(DEFAULT_CATEGORIES)
  }
}

export async function apiUpsertCategory(input: CategoryInput): Promise<AdminCategory[]> {
  try {
    const res = await catalogFetch(apiUrl('/api/categories'), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({...input,action:input.id?'edit':'create',confirmMove:!!input.previousParentId && input.previousParentId!==input.parentId}),
    })
    if (!res.ok) throw await apiErrorFromResponse(res, 'Không lưu được danh mục')
    return (await res.json()) as AdminCategory[]
  } catch (err) {
    throw err instanceof Error ? err : new Error('Không lưu được danh mục')
  }
}

export async function apiDeleteCategory(id: string): Promise<AdminCategory[]> {
  try {
    const res = await catalogFetch(apiUrl(`/api/categories/${encodeURIComponent(id)}`), {
      method: 'DELETE',
      credentials: 'include',
    })
    if (!res.ok) throw await apiErrorFromResponse(res, 'Không xóa được danh mục')
    return (await res.json()) as AdminCategory[]
  } catch (err) {
    throw err instanceof Error ? err : new Error('Không xóa được danh mục')
  }
}
