import { publicLink } from './publicLinks'
import { buildProductSeoDescription, buildProductSeoTitle } from './productSeoSchema.js'

export const SITE_NAME = 'Ecolink'

export function makeSeoSlug(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function productSeoTitle(name: string, value?: string, sku?: string, brand?: string, seoName?: string): string {
  return buildProductSeoTitle(name, value, sku, brand, seoName)
}

export function productSeoDescription(name: string, description?: string, value?: string): string {
  return buildProductSeoDescription(name, description, value)
}

export type ProductKind = 'product' | 'microscope' | 'forensic' | 'picc'

export function productUrl(product: { id: string; slug?: string; title?: string; name?: string; type?: ProductKind }, kind: ProductKind = 'product'): string {
  const resolvedKind = product.type || kind
  const fallback = `${makeSeoSlug(product.title || product.name || '') || 'san-pham'}-${resolvedKind}-${makeSeoSlug(product.id) || 'item'}`
  return publicLink(`/san-pham/${encodeURIComponent(product.slug?.trim() || fallback)}`)
}
