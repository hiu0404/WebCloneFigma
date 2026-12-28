import test from 'node:test'
import assert from 'node:assert/strict'
import { withCatalogAdditions } from './catalog-additions.js'
import { withDocumentDefaults } from './catalog-document-defaults.js'
import { featuredLinks, renderNewsInitialHtml } from './public-seo.js'
import { buildArticleSeoSchema, attachmentPreview } from '../src/lib/articleSeoSchema.js'
import { breadcrumbSchema, sharingImage, vitroPath, vitroTrail } from '../src/lib/publicSeo.js'

test('Vitro breadcrumbs end at the actual panel and respect the request origin', () => {
  const site = 'http://127.0.0.1:5175'
  const route = vitroPath + '/benh-ly-phoi-mang-phoi'
  const items = breadcrumbSchema(site, route, vitroTrail('Bệnh lý phổi và màng phổi')).itemListElement
  assert.deepEqual(items.map(i => i.item), ['/', '/khang-the', vitroPath, route].map(p => site+p))
  assert.deepEqual(items.map(i => i.position), [1,2,3,4])
  assert.notEqual(sharingImage(route),sharingImage('/'))
})

test('use the public preview for its own notice only and preserve CMS image choices', () => {
  const a = { slug:'thong-bao-thu-hoi-ban-cong-bo-tieu-chuan-ap-dung-thiet-bi-y-te-loai-a',
    attachmentUrl:'/uploads/1798181125181_Scan_0012.pdf', title:'Thông báo' }
  const image = obj => buildArticleSeoSchema(obj)['@graph'][0].image
  assert.equal(image(a), 'https://eco-link.vn/notices/2412-2026-scan-preview.png')
  assert.ok(renderNewsInitialHtml(a).includes(attachmentPreview(a)))
  assert.equal(image({...a, attachmentUrl:'/uploads/new.pdf'}), undefined)
  assert.equal(image({...a, slug:'other'}), undefined)
  assert.equal(image({...a, imageUrl:'/uploads/real.png'}), 'https://eco-link.vn/uploads/real.png')
  assert.equal(image({...a, attachmentPreviewUrl:'/uploads/new.png'}), 'https://eco-link.vn/uploads/new.png')
})

test('reviewed PCI PDF respects the manufacturer, identity and existing CMS document', () => {
  const record = { id:'9n3eil6kr1hd', slug:'lam-kinh-tich-dien-duong-pci',
    manufacturerUrl:'https://www.citotest.com/PCI-Microscope-Slides-NEWLY-UPGRADED-SLIDE-pd526927768.html' }
  assert.match(withDocumentDefaults(record).pdfUrl, /Citotest-Histopathology-catalogue\.pdf#page=11$/)
  assert.equal(withDocumentDefaults({...record, manufacturerUrl:''}).pdfUrl, undefined)
  assert.equal(withDocumentDefaults({...record, slug:'other'}).pdfUrl, undefined)
  assert.equal(withDocumentDefaults({...record, pdfUrl:'/uploads/own.pdf'}).pdfUrl, '/uploads/own.pdf')
})

test('Leica redirect correction is read-only and keeps independent citations', () => {
  const old = 'https://www.leica-microsystems.com/products/light-microscopes/p/leica-fs-c/'
  const item = {id:'7yje5e70ep7d', name:'Kính hiển vi so sánh FS C & FS M', brand:'Leica Microsystems',
    model:'FS C & FS M', manufacturerUrl:old, faqs:[{sourceUrl:old},{sourceUrl:'https://example.org'}]}
  const result = withCatalogAdditions(item,{publicView:true})
  assert.equal(result.manufacturerUrl,'https://www.leica-microsystems.com/en/products/microscopes/family/leica-fs-c')
  assert.equal(result.faqs[0].sourceUrl,result.manufacturerUrl)
  assert.equal(result.faqs[1].sourceUrl,'https://example.org')
  assert.equal(withCatalogAdditions(item).manufacturerUrl,old)
  assert.equal(item.faqs[0].sourceUrl,old)
})

test('quick directory ordering matches featured priority and leaves the source untouched', () => {
  const items = [{name:'A'},{name:'B',featured:true},{name:'C'}]
  assert.deepEqual(featuredLinks(items,2).map(x=>x.name),['B','A'])
  assert.equal(items[0].name,'A')
})
