export type SeoProductInput = {
  guide?: import('./ProductGuide.js').Guide
  name: string
  slug: string
  canonicalPath?: string
  seoDescription: string
  imageUrl?: string
  imageUrls?: string[]
  installationPhotos?: { url: string; caption?: string }[]
  brand?: string
  sku?: string
  model?: string
  seoName?: string
}

export function buildProductSeoTitle(name: string, customTitle?: string, sku?: string, brand?: string, customName?: string): string
export function buildProductHeading(name: string, model?: string, brand?: string, customName?: string): string
export function buildProductSeoDescription(name: string, description?: string, customDescription?: string): string
export function productSeoImageUrls(product: Pick<SeoProductInput, 'imageUrl' | 'imageUrls' | 'installationPhotos' | 'guide'>, siteUrl: string): string[]
export function buildProductSeoSchema(
  product: SeoProductInput,
  siteUrl: string,
  breadcrumbs?: { name: string; path: string }[],
): Record<string, unknown>
