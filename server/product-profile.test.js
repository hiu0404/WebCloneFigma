import test from 'node:test'
import assert from 'node:assert/strict'
import { productProfile } from './product-profile.js'
import { renderProductInitialHtml } from './public-seo.js'
import { guide, heading, questions, seoTitle, seoDescription, summary, cover } from './trimming-tech-130.js'
import { withCatalogAdditions } from './catalog-additions.js'
import { buildProductSeoSchema } from '../src/lib/productSeoSchema.js'
import { productRelations } from './editorial.js'

const item = {
  name:'Bàn phẫu tích bệnh phẩm', id:'mkkxn56lp8qp', brand:'Bio-Optica', origin:'Ý',
  model:'TrimmingTech130', slug:'ban-phau-tich-benh-pham', categorySlug:'trimmingtech',
}
const profile = { ...item, model:'Trimming Tech 130', seoName:heading, imageUrl:cover, guide, seoDescription, faqs:questions }

test('profile stays bound to the reviewed record and respects changed CMS fields', () => {
  for(const field of ['name','id','brand','origin','model','slug','categorySlug']) {
    const changed = {...item, [field]:'other'}
    assert.equal(productProfile(changed),changed)
  }
  const edited = {...item,description:'CMS',specs:'CMS',seoTitle:'CMS',seoDescription:'CMS',imageUrl:'/new.png',shortDescription:'CMS',seoName:'CMS'}
  const result = productProfile(Object.freeze(edited))
  assert.deepEqual(result,{...edited,model:'Trimming Tech 130'})
  assert.equal(result.guide,undefined)
})
test('reviewed answers allow suppression and individual edits', () => {
  const publicView = {publicView:true}
  const next = withCatalogAdditions(item,publicView)
  assert.deepEqual(next.faqs,questions)
  assert.equal(next.faqs.length,6)
  assert.equal(withCatalogAdditions({...item,editorial:{suppressFaq:true}},publicView).faqs,undefined)
  const edited = [{...questions[1],enabled:false}]
  assert.equal(withCatalogAdditions({...item,faqs:edited},publicView).faqs,edited)
})
test('Vietnamese purchasing guide exposes navigable sections and two-column tables before scripts', () => {
  const html = renderProductInitialHtml(profile)
  assert.equal(html.match(/<h1>/g).length,1)
  assert.equal(html.match(/<table /g).length,4)
  assert.equal(html.match(/scope="col"/g).length,8)
  for (const section of guide.sections) {
    assert.ok(html.includes('href="#'+section.id+'"'))
    assert.ok(html.includes('id="'+section.id+'"'))
  }
  for(const term of ['50-130-001','50-130-002','KIT059FO','50-F020','50-500-074','1.300 × 750 × 2.330 mm',heading]) assert.ok(html.includes(term))
  assert.ok(seoTitle.length>=50 && seoTitle.length<=60)
  assert.ok(seoDescription.length>=140 && seoDescription.length<=160)
  assert.ok(summary.split(' ').length>=80 && summary.split(' ').length<=150)
})
test('schema maps only visible specifications and keeps variant codes out of the single model identifier', () => {
  const schema=buildProductSeoSchema({...profile,sku:'TrimmingTech130'},'https://eco-link.vn')
  const entities=schema['@graph'].filter(x=>x['@type']==='Product')
  assert.equal(entities.length,1)
  const [product]=entities
  assert.equal(product.manufacturer.name,guide.manufacturer)
  assert.deepEqual(product.additionalProperty.map(x=>[x.name,x.value]),guide.specs.slice(2))
  for (const field of ['sku','mpn','offers','review','aggregateRating']) assert.equal(product[field],undefined)
})
test('process equipment suggestions are opt-out and model-specific', () => {
  const related=[{id:'r',canonicalPath:'/san-pham/may-xu-ly-mo'}]
  assert.equal(productRelations(profile,related,[]).products.length,1)
  assert.equal(productRelations({...profile,editorial:{disableSuggestions:true}},related,[]).products.length,0)
  assert.equal(productRelations(item,related,[]).products.length,0)
})
