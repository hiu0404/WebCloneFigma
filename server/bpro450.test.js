import test from 'node:test'
import assert from 'node:assert/strict'
import { productProfile } from './product-profile.js'
import { renderProductInitialHtml } from './public-seo.js'
import { buildProductSeoSchema } from '../src/lib/productSeoSchema.js'
import { guide, heading, questions, seoTitle, seoDescription, summary, cover } from './bpro450.js'

// Reviewed public baseline, independent of the live CMS.
const original = Object.freeze({
  "id": "esa97g9i6in7",
  "slug": "may-xu-ly-mo",
  "model": "B-PRO450",
  "name": "Máy xử lý mô",
  "categorySlug": "tissue-processing",
  "brand": "Bio-Optica",
  "origin": "Ý",
  "sku": "B-PRO450",
  "description": "B-PRO450 là máy xử lý mô tự động của Bio-Optica Milano dành cho phòng xét nghiệm giải phẫu bệnh. Sau bước cắt đại thể và đặt mẫu vào cassette, máy thực hiện các giai đoạn cố định, khử nước, làm trong và thấm paraffin theo chương trình đã thiết lập để chuẩn bị mẫu cho công đoạn đúc khối.\n\nThiết kế dạng kín hỗ trợ kiểm soát hơi hóa chất trong quá trình vận hành. Hệ thống RMS theo dõi tình trạng thuốc thử và paraffin; công nghệ EHE gia nhiệt thuốc thử khi nạp. Máy có 12 vị trí thuốc thử xử lý, hai vị trí rửa, ba bồn paraffin điều khiển nhiệt độ độc lập và màn hình cảm ứng 15 inch. Sức chứa tối đa khoảng 450 cassette tiêu chuẩn mỗi chu trình theo tài liệu hãng.\n\nKhi lựa chọn B-PRO450, phòng xét nghiệm nên xác định số cassette mỗi ngày, thời gian xử lý mong muốn, quy trình thay thuốc thử và yêu cầu đấu nối phòng máy. Ecolink hỗ trợ đối chiếu cấu hình, tài liệu kỹ thuật và phương án triển khai phù hợp với khối lượng mẫu thực tế.\n\nỨng dụng theo lĩnh vực:\n• Giải phẫu bệnh: xử lý mô cố định qua các bước khử nước, làm trong và thấm paraffin để chuẩn bị đúc khối.\n• Giám định vi thể/pháp y: xử lý mẫu mô thu thập trong khám nghiệm khi cần tạo khối và lát cắt phục vụ khảo sát hình thái. Mỗi ca cần được nhận dạng và tách lô theo quy trình của cơ sở.\nChương trình xử lý, thời gian và thuốc thử phải được chọn theo loại, độ dày và tình trạng cố định của mẫu.",
  "specs": "Model: B-PRO450\nNhà sản xuất: Bio-Optica Milano S.p.A.\nSức chứa tối đa: khoảng 450 cassette tiêu chuẩn mỗi chu trình\nVị trí thuốc thử xử lý: 12\nVị trí thuốc thử rửa: 2\nBồn paraffin: 3, điều khiển nhiệt độ độc lập đến 70°C\nMàn hình: cảm ứng màu 15 inch\nChế độ áp suất: chân không -35 kPa; áp dương +35 kPa; hoặc kết hợp",
  "imageUrl": "/uploads/products/1798209713728_Eco-may-xu-ly-mo.svg"
})

test('B-PRO450 only upgrades the reviewed revision and exact variant', () => {
  for (const field of Object.keys(original).filter(k => k !== 'imageUrl')) {
    const changed = { ...original, [field]:'B-PRO450 OPEN' }
    assert.equal(productProfile(changed),changed)
  }
  const p = productProfile(original)
  assert.equal(p.guide.mpn,'40-100-200')
  assert.equal(p.imageUrl,cover)
  assert.deepEqual(p.imageSizes[cover],[1550,1301])
  assert.ok(!p.guide.sections.some(s=>s.blocks.some(b=>b.links?.some(([href])=>href.startsWith('/san-pham/')))))
})
test('B-PRO450 keeps CMS metadata, hidden or edited answers and new images', () => {
  const edits = { imageUrl:'/custom.webp', editorial:{suppressFaq:true}, seoName:'CMS',
    seoTitle:'CMS', seoDescription:'CMS', shortDescription:'CMS', manufacturerUrl:'CMS', highlights:['CMS'],
    faqs:questions.slice(1).map(q=>({...q,answer:'CMS',enabled:false})) }
  const p = productProfile({...original,...edits})
  for(const [field,value] of Object.entries(edits)) assert.deepEqual(p[field],value)
  assert.deepEqual(productProfile({...original,faqs:edits.faqs}).faqs,edits.faqs)
})
test('B-PRO450 shows sourced capacity, optional components and navigable specifications without JS', () => {
  const profile = productProfile({...original,faqs:questions},[{canonicalPath:'/san-pham/may-duc-benh-pham'}])
  const html = renderProductInitialHtml(profile)
  assert.equal(html.match(/<h1>/g).length,1)
  assert.equal(html.match(/<table /g).length,4)
  assert.equal(html.match(/scope="col"/g).length,8)
  for(const term of ['40-100-200','450 cassette tiêu chuẩn','40-500-061','40-500-071','65-SL3000','14007','/san-pham/may-duc-benh-pham','850 × 750 × 1.650 mm']) assert.ok(html.includes(term),term)
  for(const section of guide.sections) assert.ok(html.includes('href="#'+section.id+'"') && html.includes('id="'+section.id+'"'))
  for(const faq of questions) assert.ok(html.includes(faq.question) && html.includes(faq.answer))
  assert.ok(seoTitle.length>=50 && seoTitle.length<=60)
  assert.ok(seoDescription.length>=140 && seoDescription.length<=160)
  assert.ok(summary.split(' ').length>=80 && summary.split(' ').length<=150)
})
test('B-PRO450 exposes one manufacturer part number and visible specs, without invented offers', () => {
  const entities=buildProductSeoSchema(productProfile(original),'https://eco-link.vn')['@graph'].filter(x=>x['@type']==='Product')
  assert.equal(entities.length,1)
  const [p]=entities
  assert.equal(p.mpn,'40-100-200')
  assert.equal(p.manufacturer.name,guide.manufacturer)
  assert.deepEqual(p.additionalProperty.map(x=>[x.name,x.value]),guide.specs.slice(2))
  for(const field of ['sku','offers','review','aggregateRating']) assert.equal(p[field],undefined)
})

test('server renders the readable heading and mobile contact actions without JS', () => {
  const profile = productProfile(original)
  const page = renderProductInitialHtml(profile)
  const h1 = page.match(/<h1>(.*?)<\/h1>/s)[1]
  assert.equal(h1.replace(/<[^>]+>/g,''),heading)
  for (const token of ['B-PRO450','Bio-Optica']) {
    assert.ok(h1.includes('<span style="white-space:nowrap">'+token+'</span>'))
  }
  assert.equal(page.match(/class="guide-mobile-contact"/g).length,1)
  assert.match(page,/class="guide-mobile-contact"><a href="tel:\+84812119668">[^<]+<\/a><a href="#bao-gia">/)
  assert.ok(page.includes('id="bao-gia"'))
  assert.ok(!renderProductInitialHtml(original).includes('guide-mobile-contact'))
  const custom = renderProductInitialHtml({...profile,seoName:'B-PRO450 <em>Test</em> & Bio-Optica'})
  assert.ok(custom.includes('&lt;em&gt;Test&lt;/em&gt; &amp;'))
})
