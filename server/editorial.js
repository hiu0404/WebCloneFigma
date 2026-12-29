import { publicLink } from '../src/lib/publicLinks.js'
import { histologyOnly } from '../src/data/forensicHistology.js'
// Links reference stable IDs so renaming a slug cannot break a selection.
const clean = (value, limit = 180) => typeof value === 'string' ? value.trim().slice(0, limit) : ''
const ids = value => Array.isArray(value)
  ? [...new Set(value.map(v => clean(v, 100)).filter(Boolean))].slice(0, 20) : []

export function editorialFields(raw, previous) {
  const value = raw ?? previous ?? {}
  const image = clean(value.ogImage, 1500)
  const url = URL.canParse(image, 'https://eco-link.vn') && new URL(image, 'https://eco-link.vn')
  return {
    imageAlt: clean(value.imageAlt, 300),
    ogImage: url && !url.username && !url.password && /^(?:\/(?![\\/])|https:\/\/[^/\s]+\/)[^\s\\]+$/i.test(image) ? image : '',
    noindex: value.noindex === true,
    productIds: ids(value.productIds), articleIds: ids(value.articleIds),
    author: clean(value.author), authorRole: clean(value.authorRole),
    reviewer: clean(value.reviewer), reviewerRole: clean(value.reviewerRole),
    seoTitle: clean(value.seoTitle), seoDescription: clean(value.seoDescription, 320),
    heading: clean(value.heading), disableSuggestions: value.disableSuggestions === true,
    suppressFaq: value.suppressFaq === true,
  }
}

const productMentions = {
  mkkxn56lp8qp: /\bTrimming\s*Tech(?:130)?\b/i,
  esa97g9i6in7: /\bB[- ]?PRO450\b/i,
  kvns9yu4lmqy: /\bVitroStainer\s*42\b/i,
  '7jmcy66xtmse': /\bWB1770\b/i,
  hteisb71v0nc: /\bBEC150\b/i,
  '7yje5e70ep7d': /\bLeica FS [CM]\b/i,
  kbog7oe1kd5r: /\bTissueScope\b.*\bLE\b/i,
  ia7ccxoa03z3: /\bTissueScope\b.*\bLE120\b/i,
  o25wyg9e0pjy: /\bTissueScope\b.*\biQ\b/i,
  '167ag83tli52': /\bUS[- ]100\b/i,
  x5naegdv6pws: /\bUC[- ]600\b/i,
  '2i1pwglz90ka': /\bUC[- ]160\b/i,
}
const topics = [
  /TissueScope/i, /B-PRO450/i, /Leica Mateo/i, /VitroStainer|kháng thể .*Vitro|IHC của Vitro/i,
  /AUS240|CVR909/i, /Emo[- ]Fix/i, /lam kính.*(?:Citotest|đóng gói)/i, /nhuộm đặc biệt/i,
  /B-Mount|CVR909/i, /MYELODEC|EMO-FIX/i, /khử nước mô|B-PRO450/i,
  /vật tư cho mẫu đại thể|cassette mô học/i, /giemsa|nhuộm H&E|dung dịch và vật tư tế bào/i,
  /trimming tech|diện cắt|mẫu đại thể/i,
]
const selected = (from, field, to) => from.editorial?.[field]?.includes(to.id)
const sameTopic = (a,b) => topics.some(pattern => pattern.test(a.title) && pattern.test(b.title))
// Topic navigation only. These links never assert that two products are compatible.
const readingCategories = [
  [/B-PRINT C/i, 'laser-cassette', '/giai-phau-benh/laser-cassette', 'Máy in cassette'],
  [/B-Mount/i, 'lamen-phu-tieu-ban', '/vat-tu-tieu-hao/lamen-phu-tieu-ban', 'Lamen phủ tiêu bản'],
  [/lam kính.*đóng gói/i, 'lam-kinh', '/vat-tu-tieu-hao/lam-kinh', 'Lam kính'],
  [/vật tư cho mẫu đại thể/i, 'cassette', '/vat-tu-tieu-hao/cassette', 'Cassette'],
  [/Giemsa|nhuộm H&E|dung dịch và vật tư tế bào/i, 'nhuom-thuong-quy', '/hoa-chat/nhuom-thuong-quy', 'Hóa chất nhuộm thường quy'],
  [/CVR909/i, 'laminating-machine', '/giai-phau-benh/laminating-machine', 'Máy dán lamen'],
]
const articleProducts = {
  '80914bcb-32cc-44dc-944e-0110b159e2e4': ['ptgc9syjril7'], // B-Mount and cover glasses
  'c94a0cb3-2b1d-4142-875d-3f59b6523f75': ['lnykovxw3295'], // UV cassette printer B-Print C
  '1106e18b-3bea-4df5-9a04-1c256eb68cb9': ['esa97g9i6in7'],
  '1af0ed70-d6f4-4269-b698-bde421db5dd5': ['2h8mq1ca68s4'],
  'c67180c1-0329-4a6d-952c-345805a01722': ['sn5f1w9dscvm', 'vsgqfr2txkb5', '7x7nztsispg8'],
  'e62f68b8-ff89-4848-ae25-3e2f97555bee': ['hb7dhxb3cotn', 't03d173qc7so'],
  'ebe65379-f2ef-438f-9c13-2539126e9627': ['u4apz8mzvuqd'],
  'e330e441-1765-4339-8ba2-f3cf55b526b9': ['9n3eil6kr1hd'],
  '1f22b4c3-027d-4927-9aec-f2ff618903c7': ['jopto8gur3t4'],
  '80870d70-5a96-4f57-8560-f3b08a424350': ['jopto8gur3t4'],
  '0034f7c1-d154-4535-a410-11916694078d': ['o25wyg9e0pjy','ia7ccxoa03z3','kbog7oe1kd5r'],
}
function matches(product, article) {
  return selected(product, 'articleIds', article) || selected(article, 'productIds', product)
    || article.relatedProductUrl === product.canonicalPath
    || (!article.editorial?.disableSuggestions && !product.editorial?.disableSuggestions
      && (articleProducts[article.id]?.includes(product.id) || productMentions[product.id]?.test(article.title)))
}
const articleLink = a => ({id:a.id, name:a.title, href:'/tin-tuc/' + encodeURIComponent(a.slug)})
const productLink = p => ({id:p.id, name:p.name, imageUrl:p.imageUrl || p.imageUrls?.[0], href:p.canonicalPath})
function links(current, candidates, field, manual, auto, convert) {
  const matches = candidates.filter(c => c.id !== current.id)
  const explicit = (current.editorial?.[field] || []).map(id => matches.find(c=>c.id === id)).filter(Boolean)
  const ordered = new Set([...explicit, ...matches.filter(manual)])
  if (!current.editorial?.disableSuggestions) {
    for (const entry of matches) {
      if (ordered.size >= 5) break
      if (auto(entry)) ordered.add(entry)
    }
  }
  return [...ordered].map(convert)
}

export function productRelations(product, products, articles) {
  return {
    products: links(product, products, 'productIds', p => selected(p,'productIds',product),
      p => !p.editorial?.disableSuggestions &&
        !(histologyOnly(product) && p.equipmentScope === 'pathology') &&
        !(histologyOnly(p) && product.equipmentScope === 'pathology') && (
        (product.categorySlug && p.categorySlug === product.categorySlug && p.parentCategorySlug === product.parentCategorySlug) ||
        product.guide?.sections.some(section => section.blocks.some(block => block.links?.some(([href]) => href === p.canonicalPath)))
      ), productLink),
    articles: articles.filter(a=>matches(product,a)).map(articleLink),
  }
}

export function articleRelations(article, products, articles) {
  const categories = article.editorial?.disableSuggestions ? [] : readingCategories
    .filter(([pattern,slug,href]) => pattern.test(article.title) && article.relatedProductUrl !== publicLink(href) &&
      products.some(p=>p.categorySlug === slug))
    .map(([,id,href,name])=>({id,href:publicLink(href),name:'Xem danh mục ' + name}))
  return {
    categories,
    products: products.filter(p=>matches(p,article) && p.canonicalPath !== article.relatedProductUrl).map(productLink),
    articles: links(article, articles, 'articleIds', a=>selected(a,'articleIds',article),
      a=>!a.editorial?.disableSuggestions && sameTopic(a, article), articleLink),
  }
}

export function collectionSchema(site, path, name, products) {
  const url = new URL(path, site).href
  return {
    '@context':'https://schema.org', '@type':'CollectionPage', '@id':url, url, name,
    isPartOf: {'@id':site + '/#website'},
    ...(products.length ? {mainEntity:{'@type':'ItemList', ...(path.startsWith('/kinh-hien-vi') ? {numberOfItems:products.length} : {}), itemListElement: products.map((p,i)=>({
      '@type':'ListItem', position:i+1, name:p.name, url:new URL(p.href,site).href,
      ...(/^(?:\/(?!\/)|https?:\/\/)/i.test(p.image || '') ? {image:new URL(p.image,site).href} : {}),
    }))}} : {}),
  }
}
