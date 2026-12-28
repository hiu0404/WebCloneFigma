import { publicCode } from '../src/lib/catalogDisplay.js'
// Exact corrections for existing catalog records. Public reads never rewrite runtime data.
const legacyModels = {
  mkkxn56lp8qp: 'TrimmingTech130',

  '7jmcy66xtmse': 'WB1770',
  '6ee8xhiah749': 'PC800',
  kvns9yu4lmqy: 'VitroStainer 42',
  '6pgnovr83cvu': 'VX504',
  c9lrs814ek2f: 'HT540',
  x5naegdv6pws: 'UC-600',
  '2i1pwglz90ka': 'UC-160',
  '167ag83tli52': 'US-100',
  rlxp45qtnhur: '10-10',
  nadf5ia2f5eu: '10-30',
  '67k4r3zk9a23': '10-42',
}
const lmdImages = {
  dtx4e3j4g9ac: ['LMD6_CC7000_13.jpg', '/uploads/1798187325639_LMD6.avif'],
  xmce1a8vtedd: ['LMD7_DFC7000_13.jpg', '/uploads/1798187346336_LMD7.avif'],
}
const bproLanding = 'https://landing.bio-optica.it/tissue-processor-b-pro450/'
const bproPdf = 'https://bio-optica.it/ftp/Sito/technical_datasheet/BPRO450_en.pdf'

export function correctPublicCatalog(item, hasUpload) {
  const next = { ...item, model: publicCode(item.model) || undefined, sku: publicCode(item.sku) || undefined }
  if (!next.model && Object.hasOwn(legacyModels, item.id) && item.sku === legacyModels[item.id]) next.model = item.sku
  // Bio-Optica Centralina, Rev. 003 p. 1: two modules, not one combined order number.
  if (item.id === 'hteisb71v0nc' && item.sku === 'BEC150-170' && (!next.model || next.model === item.sku)) {
    next.model = 'BEC150 và BCP170'
  }
  if (item.id === 'u4apz8mzvuqd') {
    for (const field of ['name', 'title', 'seoName', 'seoTitle']) {
      if (typeof next[field] === 'string') next[field] = next[field].replace(/^Casette có nắp\b/iu, 'Cassette có nắp')
    }
  }
  if (item.id === 'jopto8gur3t4') {
    for (const field of ['name', 'title', 'seoName', 'seoTitle', 'model']) {
      if (next[field]) next[field] = next[field].replace(/\bMaTeo(?:\s+(FL|TL))?/gi, (_, variant) =>
        variant ? 'Mateo ' + variant.toUpperCase() : 'Mateo')
    }
  }
  if (next.brand?.toLowerCase() === 'bio-optica') next.brand = 'Bio-Optica'
  if (item.id === 'kvns9yu4lmqy' && item.manufacturerUrl === 'https://vitro.bio/en/instrumentacion-anatomia-patologica/') {
    next.manufacturerUrl = 'https://vitro.bio/en/anatomical-pathology-instrumentation-vitrostainer/'
  }
  const images = lmdImages[item.id]
  if (images) {
    const [file, replacement] = images
    const old = 'https://www.leica-microsystems.com/fileadmin/_migrated/Products/Media/' + file
    const replace = url => url === old ? (hasUpload(replacement) ? replacement : '') : url
    next.imageUrl = replace(item.imageUrl)
    if (Array.isArray(item.imageUrls)) next.imageUrls = item.imageUrls.map(replace).filter(Boolean)
    if (item.editorial?.ogImage === old) next.editorial = { ...item.editorial, ogImage: replace(old) }
  }
  if (item.id === 'esa97g9i6in7') {
    if (item.manufacturerUrl === bproLanding) next.manufacturerUrl = bproPdf
    if (item.faqs) next.faqs = item.faqs.map(faq => faq.sourceUrl === bproLanding ? {...faq, sourceUrl: bproPdf} : faq)
  }
  return next
}
