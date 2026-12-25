export type GuideLink = {href: string; label: string}
export type BuyingGuide = {
  heading: string
  intro: string
  points?: string[]
  comparison?: {caption: string; columns: GuideLink[]; rows: string[][]}
  faqs?: {question: string; answer: string}[]
  links: GuideLink[]
}
export const buyingGuides: Record<string, unknown>
