import { publicCategoryPath } from '../lib/publicCategoryPaths'
import type { Editorial } from '../lib/editorial'
import type { InstallationPhoto } from '../lib/installationPhotos'
import { normalizeProductHighlights } from '../lib/productHighlights'
import type { ProductFaq } from '../lib/productFaqContent'

export type MicroscopeCategoryStatus = 'active' | 'hidden'

export type MicroscopeCategory = {
  id: string
  label: string
  slug: string
  parentSlug?: string
  sortOrder: number
  status: MicroscopeCategoryStatus
}

export type Microscope = {
  id: string
  name: string
  model: string
  brand?: string
  categorySlug: string
  imageUrl?: string
  imageUrls?: string[]
  installationPhotos?: InstallationPhoto[]
  highlights?: string[]
  faqs?: ProductFaq[]
  shortDescription: string
  description?: string
  specs?: string
  pdfUrl?: string
  manufacturerUrl?: string
  youtubeUrl?: string
  slug?: string
  seoTitle?: string
  editorial?: Editorial
  seoName?: string
  seoDescription?: string
  legacySlugs?: string[]
  status: MicroscopeCategoryStatus
  sortOrder?: number
  createdAt: number
  updatedAt: number
}

export type MicroscopeCategoryInput = {
  id?: string
  label: string
  slug: string
  parentSlug?: string
  sortOrder?: number
  status?: MicroscopeCategoryStatus
}

export type MicroscopeInput = {
  id: string
  name: string
  model: string
  brand?: string
  categorySlug: string
  imageUrl?: string
  imageUrls?: string[]
  installationPhotos?: InstallationPhoto[]
  highlights?: string[]
  faqs?: ProductFaq[]
  shortDescription: string
  description?: string
  specs?: string
  pdfUrl?: string
  manufacturerUrl?: string
  youtubeUrl?: string
  slug?: string
  seoTitle?: string
  editorial?: Editorial
  seoName?: string
  seoDescription?: string
  legacySlugs?: string[]
  sortOrder?: number
  status?: MicroscopeCategoryStatus
}

export const DEFAULT_MICROSCOPE_CATEGORIES: MicroscopeCategory[] = [
  { id: 'light-microscopes', label: 'Kính hiển vi quang học', slug: 'light-microscopes', sortOrder: 1, status: 'active' },
  { id: 'digital-microscopes', label: 'Kính hiển vi kỹ thuật số', slug: 'digital-microscopes', sortOrder: 2, status: 'active' },
]

export const LIGHT_MICROSCOPE_SLUG = 'light-microscopes'

export function microscopeCategoryUrl(category: Pick<MicroscopeCategory, 'slug' | 'parentSlug'>) {
  return category.parentSlug
    ? publicCategoryPath(`/kinh-hien-vi/${encodeURIComponent(category.parentSlug)}/${encodeURIComponent(category.slug)}`)
    : publicCategoryPath(`/kinh-hien-vi/${encodeURIComponent(category.slug)}`)
}

export function normalizeMicroscopeCategoryStatus(status?: string): MicroscopeCategoryStatus {
  return status === 'hidden' ? 'hidden' : 'active'
}

export function isActiveMicroscopeCategory(category?: { status?: string }) {
  return normalizeMicroscopeCategoryStatus(category?.status) === 'active'
}

export function normalizeMicroscopeCategories(categories: MicroscopeCategory[]) {
  return categories
    .map((item, index) => ({
      ...item,
      id: item.id || item.slug,
      parentSlug: item.parentSlug === LIGHT_MICROSCOPE_SLUG && item.slug !== LIGHT_MICROSCOPE_SLUG
        ? LIGHT_MICROSCOPE_SLUG
        : undefined,
      sortOrder: Number.isFinite(Number(item.sortOrder)) ? Number(item.sortOrder) : index + 1,
      status: normalizeMicroscopeCategoryStatus(item.status),
    }))
    .filter((item) => item.id && item.slug && item.label)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.label.localeCompare(b.label, 'vi'))
}

export function normalizeMicroscopes(microscopes: Microscope[]) {
  return microscopes
    .map((item) => ({
      ...item,
      imageUrl: item.imageUrl || undefined,
      highlights: normalizeProductHighlights(item.highlights),
      sortOrder: normalizeProductDisplayOrder(item.sortOrder),
      status: normalizeMicroscopeCategoryStatus(item.status),
      createdAt: Number(item.createdAt) || Date.now(),
      updatedAt: Number(item.updatedAt) || Date.now(),
    }))
    .filter((item) => item.id && item.name)
    .sort(compareProductDisplayOrder)
}

export function normalizeProductDisplayOrder(value: unknown) {
  const order = Number(value)
  return Number.isFinite(order) && order > 0 ? order : undefined
}

export function compareProductDisplayOrder<T extends { sortOrder?: number; createdAt?: number; updatedAt?: number }>(a: T, b: T) {
  const left = normalizeProductDisplayOrder(a.sortOrder)
  const right = normalizeProductDisplayOrder(b.sortOrder)
  if (left != null && right != null && left !== right) return left - right
  if (left != null && right == null) return -1
  if (left == null && right != null) return 1
  return (Number(a.createdAt) || Number(a.updatedAt) || 0) - (Number(b.createdAt) || Number(b.updatedAt) || 0)
}

export function getMicroscopeCategoryLabel(categories: MicroscopeCategory[], slug?: string) {
  return categories.find((item) => item.slug === slug)?.label ?? 'Chưa phân loại'
}

export function makeMicroscopeId() {
  return Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6)
}

export function makeMicroscopeSlug(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
