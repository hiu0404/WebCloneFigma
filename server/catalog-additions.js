import { reviewedScope } from './leica.js'
import { questions } from './trimming-tech-130.js'
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { matchesReviewedIdentifier } from './catalog-document-defaults.js'

const additions = JSON.parse(fs.readFileSync(new URL('./catalog-additions.json', import.meta.url)))
const sources = JSON.parse(fs.readFileSync(new URL('./media-sources.json', import.meta.url)))

// An earlier deployment saved some default FAQ sets in the CMS. Upgrade only
// complete, unchanged copies, including order, visibility and sources.
function matchesPreviousFaqs(faqs, entry) {
  const previous = entry.previousFaq
  if (!previous || !Array.isArray(faqs) || faqs.length !== entry.faqs.length) return false
  return faqs.every((faq, index) => {
    const expected = index === previous.index ? previous : entry.faqs[index]
    return faq?.enabled !== false && faq?.question === expected.question &&
      faq.answer === expected.answer && faq.sourceUrl === (expected.sourceUrl || entry.sourceUrl)
  })
}

// Read-time defaults only. A reused ID or a different model must never inherit the old answers.
export function withCatalogAdditions(item, { publicView = false } = {}) {
  const entry = additions[item.id]
  // Accept the corrected editorial spellings when an administrator saves the record.
  const identity = value => String(value || '').toLocaleLowerCase('vi').replace(/^casette có nắp$/, 'cassette có nắp')
  if (!entry || identity(entry.brand) !== identity(item.brand)) return item
  if (identity(entry.name) !== identity(item.title || item.name) &&
      !(item.name && item.name === reviewedScope(item)?.cardName)) return item
  const identifier = item.model || item.sku
  if (identity(entry.model) !== identity(identifier) && (entry.model || !matchesReviewedIdentifier(item, identifier))) return item
  // Preserve editorial overrides. Only resolve the previously published Leica redirect.
  if (publicView && item.id === '7yje5e70ep7d') {
    const previous = 'https://www.leica-microsystems.com/products/light-microscopes/p/leica-fs-c/'
    item = {
      ...item,
      manufacturerUrl: item.manufacturerUrl === previous ? entry.sourceUrl : item.manufacturerUrl,
      faqs: item.faqs?.map(faq => faq.sourceUrl === previous ? { ...faq, sourceUrl: entry.sourceUrl } : faq),
    }
  }
  if (publicView && item.id === 'mkkxn56lp8qp' && item.slug === 'ban-phau-tich-benh-pham' &&
      !item.editorial?.suppressFaq && (!item.faqs?.length || matchesPreviousFaqs(item.faqs, entry) ||
        (item.faqs.length === entry.faqs.length && item.faqs.every((faq,i) =>
          faq.enabled !== false && faq.question === entry.faqs[i].question &&
          faq.answer === entry.faqs[i].answer && faq.sourceUrl === entry.sourceUrl)))) {
    item = { ...item, faqs: questions }
  }
  const useAnswers = !item.editorial?.suppressFaq && (!item.faqs?.length || matchesPreviousFaqs(item.faqs, entry))
  // Only substitute a previously verified broken URL on the public surface.
  const useDocument = entry.documentUrl && (!item.pdfUrl || (publicView && item.pdfUrl === entry.replacesUrl))
  const useSummary = publicView && entry.seoDescription && !item.seoDescription?.trim()
  if (!useAnswers && !useDocument && !useSummary) return item
  return {
    ...item,
    ...(useAnswers ? { faqs: entry.faqs.map(faq => ({ sourceUrl: entry.sourceUrl, ...faq, enabled: true })) } : {}),
    ...(useSummary ? { seoDescription: entry.seoDescription } : {}),
    ...(useDocument ? { pdfUrl: entry.documentUrl } : {}),
  }
}

// Vite can also run without the optional media build. Fall back to CMS URLs in that case.
export function createPublicImages(root) {
  const variants = new Map()
  for (const [url, entry] of Object.entries(sources)) {
    const hash = entry.sha256 || entry
    const web = '/webp/' + hash + '.' + (entry.format || 'webp')
    const file = path.join(root, 'public', url)
    if (fs.existsSync(path.join(root, 'dist', web)) && fs.existsSync(file) &&
        createHash('sha256').update(fs.readFileSync(file)).digest('hex') === hash) {
      variants.set(url, web)
    }
  }
  const optimized = url => variants.get(url) || url
  return item => ({
    ...item,
    ...(item.imageUrl && { imageUrl: optimized(item.imageUrl) }),
    ...(item.imageUrls && Array.isArray(item.imageUrls) && { imageUrls: item.imageUrls.map(optimized) }),
    ...(Array.isArray(item.installationPhotos) && { installationPhotos: item.installationPhotos.map(photo =>
      typeof photo === 'string' ? optimized(photo) : { ...photo, url: optimized(photo?.url) }) }),
  })
}
