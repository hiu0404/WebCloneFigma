export type FaqItem = { question: string; answer: string; sourceUrl?: string }
export type ProductFaq = FaqItem & { enabled: boolean; sourceUrl?: string }
export function normalizeProductFaqs(value: unknown): ProductFaq[]
export function productFaqs(product: {
  editorial?: { suppressFaq?: boolean }
  sku?: string
  model?: string
  title?: string
  name?: string
  description?: string
  shortDescription?: string
  specs?: string
  brand?: string
  origin?: string
  pdfUrl?: string
  faqs?: ProductFaq[]
}): FaqItem[]
