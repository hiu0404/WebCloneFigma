export type FaqItem = { question: string; answer: string }
export function productFaqs(product: {
  title?: string
  name?: string
  description?: string
  shortDescription?: string
  specs?: string
  brand?: string
  origin?: string
  pdfUrl?: string
}): FaqItem[]
