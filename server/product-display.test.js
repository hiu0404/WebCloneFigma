import test from 'node:test'
import assert from 'node:assert/strict'
import { publicProductDisplay } from './public-product-display.js'
import { correctPublicCatalog } from './phase4-catalog.js'
import { buildProductSeoSchema } from '../src/lib/productSeoSchema.js'
import { buildArticleSeoSchema } from '../src/lib/articleSeoSchema.js'
import { publicLastmod, fingerprint } from './public-revisions.js'
import * as bp from './bpro450.js'
import { guide as trimming } from './trimming-tech-130.js'

test('Bio-Optica module names replace the legacy combined model without writing to CMS',()=>{
  const record=Object.freeze({id:'hteisb71v0nc',slug:'may-duc-benh-pham',sku:'BEC150-170',name:'Trạm đúc mô'})
  for (const model of [undefined,'BEC150-170','Tên đã chỉnh sửa']) {
    const item=publicProductDisplay(correctPublicCatalog({...record,model},()=>false))
    assert.equal(item.model,model==='Tên đã chỉnh sửa'?model:'BEC150 và BCP170')
    const obj=buildProductSeoSchema(item,'https://eco-link.vn')['@graph'].find(x=>x['@type']==='Product')
    assert.equal(obj.model,item.model)
    assert.equal(obj.sku,undefined)
  }
  assert.equal(record.sku,'BEC150-170')
})

test('Public guide retains accessories and removes order identifiers without changing original rows',()=>{
  for(const guide of [bp.guide,trimming]){
    const item={guide,sku:'ABC',faqs:bp.questions,pdfUrl:bp.factsheet,shortDescription:bp.summary}
    const saved=structuredClone(item)
    const out=publicProductDisplay(item)
    assert.deepEqual(item,saved)
    assert.equal(out.pdfUrl,bp.factsheet)
    assert.deepEqual(out.faqs.map(q=>q.sourceUrl),bp.questions.map(q=>q.sourceUrl))
    assert.doesNotMatch(JSON.stringify(out),/40-100-20[01]|50-500-|40-500-|65-SL3000|KIT059FO|450001|Mã máy|Mã hàng|Mã phụ kiện/)
    const rows=g=>g.sections.flatMap(s=>s.blocks.flatMap(b=>b.rows||[])).map(row=>row[1])
    assert.deepEqual(rows(out.guide),rows(guide))
    assert.ok(!out.guide.mpn && !out.sku)
  }
})

test('Public fallback hides order fields but preserves medical labels, values and custom text',()=>{
  const x=publicProductDisplay({sku:'ABC',model:'UC-160',specs:'Mã hàng: ABC\nĐầu đọc mã vạch: Có\nNhiệt độ: 20°C',faqs:[{answer:'Văn bản riêng'}]})
  const fallback={name:'Mayer hematoxylin',brand:'Bio-Optica',sku:'TEST-REF-123'}
  const title='Mayer hematoxylin TEST-REF-123 – Bio-Optica | Ecolink'
  assert.equal(publicProductDisplay({...fallback,seoTitle:title}).seoTitle,'Mayer hematoxylin – Bio-Optica | Ecolink')
  assert.equal(publicProductDisplay({...fallback,seoTitle:'Nội dung riêng'}).seoTitle,'Nội dung riêng')
  assert.equal(x.model,'UC-160')
  assert.equal(x.specs,'Đầu đọc mã vạch: Có\nNhiệt độ: 20°C')
  assert.equal(x.faqs[0].answer,'Văn bản riêng')
})

test('Article modification follows the same id and public route as sitemap, not CMS save time',()=>{
  const stamp='2025-09-05T00:02:03.123Z'
  const key='article:x',url='/tin-tuc/test'
  const state={ [key]:{url,modified:stamp} }
  const item={slug:'test',title:'Test',publishedAt:'2025-01-01',updatedAt:Date.parse('2025-09-06')}
  const schema=val=>buildArticleSeoSchema({...item,publicModifiedAt:val})['@graph'][0]
  const old=schema(null),current=schema(publicLastmod(state,key,url))
  assert.equal(current.dateModified,stamp)
  assert.equal(current.datePublished,old.datePublished)
  assert.equal(old.dateModified,'2025-09-06T00:00:00.000Z')
  for(const wrong of [publicLastmod(state,key,url+'-2'),publicLastmod(state,'article:y',url),
    publicLastmod({[key]:{url,modified:'2999-01-01'}},key,url),publicLastmod(null,key,url)])assert.equal(wrong,null)
  const hash=obj=>fingerprint('<script type="application/ld+json">'+JSON.stringify(obj)+'</script>')
  assert.equal(hash(old),hash(current))
  assert.notEqual(hash(old),hash({...old,headline:'Changed'}))
})
