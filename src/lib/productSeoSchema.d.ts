export type SeoProductInput = {
  name: string
  slug: string
  canonicalPath?: string
  seoDescription: string
  imageUrl?: string
  brand?: string
  sku?: string
}

export function buildProductSeoTitle(name: string, customTitle?: string, sku?: string, brand?: string): string
export function buildProductSeoDescription(name: string, description?: string, customDescription?: string): string
export function buildProductSeoSchema(
  product: SeoProductInput,
  siteUrl: string,
  breadcrumbs?: { name: string; path: string }[],
): Record<string, unknown>
