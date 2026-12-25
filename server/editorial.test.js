import assert from 'node:assert/strict'
import test from 'node:test'
import { editorialFields, articleRelations, productRelations, collectionSchema } from './editorial.js'
import { withVerifiedProductContent } from './verified-product-content.js'

test('editorial options validate images, preserve old values and bound selections', () => {
  for (const ogImage of ['https://[illegal/img', '//abc.com/p', 'javascript:alert(1)', 'https://a:b@test.com/a']) {
    assert.equal(editorialFields({ogImage}).ogImage, '')
  }
  const prev = {ogImage:'/uploads/p.webp', productIds:['a','a','b',''], noindex:true}
  const data = editorialFields(undefined,prev)
  assert.deepEqual(data.productIds,['a','b'])
  assert.equal(data.noindex,true)
  assert.equal(data.ogImage,prev.ogImage)
  assert.equal(editorialFields({articleIds:Array.from({length:40},(_,i)=>String(i))}).articleIds.length,20)
})

test('manual cross-links use only supplied public records and follow the current slug', () => {
  const article = {id:'a',title:'Tin',slug:'new'}
  const product = {id:'p',name:'Máy',canonicalPath:'/san-pham/may',editorial:{articleIds:['a','missing'],disableSuggestions:true}}
  assert.equal(productRelations(product,[product],[article]).articles[0].href,'/tin-tuc/new')
  assert.equal(articleRelations(article,[product],[article]).products[0].href,product.canonicalPath)
  assert.deepEqual(productRelations(product,[product],[]),{articles:[],products:[]})
  assert.deepEqual(articleRelations({...article,relatedProductUrl:product.canonicalPath},[product],[]).products,[])
})

test('automatic suggestions distinguish models and respect disabled suggestions', () => {
  const article = {id:'a',slug:'le120',title:'TissueScope LE120'}
  const products = [{id:'ia7ccxoa03z3', canonicalPath:'/san-pham/le120'}, {id:'kbog7oe1kd5r', canonicalPath:'/san-pham/le'}]
  assert.deepEqual(articleRelations(article,products,[]).products.map(p=>p.id),['ia7ccxoa03z3'])
  assert.deepEqual(articleRelations({...article,editorial:{disableSuggestions:true}},products,[]).products,[])
})

test('collection lists visible products with absolute URLs and stable positions', () => {
  const schema = collectionSchema('https://eco-link.vn','/x','X',[{href:'/san-pham/may',name:'Máy'}])
  assert.deepEqual(schema.mainEntity.itemListElement,[{'@type':'ListItem',position:1,name:'Máy',url:'https://eco-link.vn/san-pham/may'}])
})

test('new manufacturer FAQ defaults do not replace disabled or edited content', () => {
  const item = withVerifiedProductContent({id:'kvns9yu4lmqy'})
  assert.equal(item.faqs.length,5)
  assert.ok(item.faqs.every(f=>f.sourceUrl.startsWith('https://vitro.bio/')))
  const old = withVerifiedProductContent({id:'esa97g9i6in7'})
  const seed = old.faqs.slice(0,2).map(({question,answer})=>({question,answer}))
  assert.equal(withVerifiedProductContent({id:old.id,faqs:seed}).faqs.length,5)
  seed[0].enabled=false
  assert.deepEqual(withVerifiedProductContent({id:old.id,faqs:seed}).faqs,seed)
  seed[0].enabled=true
  seed[0].answer='Edited'
  assert.deepEqual(withVerifiedProductContent({id:old.id,faqs:seed}).faqs,seed)
})
