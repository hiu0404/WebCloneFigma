import { apiUrl, catalogFetch } from '../lib/apiClient'
import {
  DEFAULT_MICROSCOPE_CATEGORIES,
  normalizeMicroscopeCategories,
  type MicroscopeCategory,
  type MicroscopeCategoryInput,
} from '../data/microscopes'

const LS_KEY = 'admin_microscope_categories_v1'

function safeJsonParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function readLocal() {
  const saved = safeJsonParse<MicroscopeCategory[]>(localStorage.getItem(LS_KEY), [])
  if (Array.isArray(saved) && saved.length > 0) return normalizeMicroscopeCategories(saved)
  const seeded = normalizeMicroscopeCategories(DEFAULT_MICROSCOPE_CATEGORIES)
  localStorage.setItem(LS_KEY, JSON.stringify(seeded))
  return seeded
}

async function readApiError(res: Response, fallback: string) {
  try {
    const body = (await res.json()) as { error?: string }
    if (body?.error) return body.error
  } catch {
    /* ignore */
  }
  return fallback
}

export async function apiGetMicroscopeCategories(): Promise<MicroscopeCategory[]> {
  try {
    const res = await catalogFetch(apiUrl('/api/microscope-categories'), { credentials: 'include' })
    if (!res.ok) throw new Error('Không tải được danh mục kính hiển vi')
    const data = (await res.json()) as MicroscopeCategory[]
    return normalizeMicroscopeCategories(Array.isArray(data) ? data : DEFAULT_MICROSCOPE_CATEGORIES)
  } catch {
    if (import.meta.env.DEV) return readLocal()
    return normalizeMicroscopeCategories(DEFAULT_MICROSCOPE_CATEGORIES)
  }
}

export async function apiUpsertMicroscopeCategory(input: MicroscopeCategoryInput): Promise<MicroscopeCategory[]> {
  try {
    const res = await catalogFetch(apiUrl('/api/microscope-categories'), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({...input,action:input.id?'edit':'create'}),
    })
    if (!res.ok) throw new Error(await readApiError(res, 'Không lưu được danh mục kính hiển vi'))
    return normalizeMicroscopeCategories((await res.json()) as MicroscopeCategory[])
  } catch (err) {
    throw err instanceof Error ? err : new Error('Không lưu được danh mục kính hiển vi')
  }
}

export async function apiDeleteMicroscopeCategory(id: string): Promise<MicroscopeCategory[]> {
  try {
    const res = await catalogFetch(apiUrl(`/api/microscope-categories/${encodeURIComponent(id)}`), {
      method: 'DELETE',
      credentials: 'include',
    })
    if (!res.ok) throw new Error(await readApiError(res, 'Không xóa được danh mục kính hiển vi'))
    return normalizeMicroscopeCategories((await res.json()) as MicroscopeCategory[])
  } catch (err) {
    throw err instanceof Error ? err : new Error('Không xóa được danh mục kính hiển vi')
  }
}
