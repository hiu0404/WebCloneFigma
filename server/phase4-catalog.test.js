import assert from 'node:assert/strict'
import test from 'node:test'
import { correctPublicCatalog } from './phase4-catalog.js'
import { withCatalogAdditions } from './catalog-additions.js'
import { withVerifiedProductContent, verifiedProductContent } from './verified-product-content.js'
import { buildProductSeoSchema } from '../src/lib/productSeoSchema.js'
import { renderProductInitialHtml, renderBuyingGuide } from './public-seo.js'
import { resolveBuyingGuide } from '../src/data/category-buying-guides.js'
import { articleRelations, productRelations } from './editorial.js'

test('13 verified model codes match both initial HTML and Product schema', () => {
  const codes = {
    mkkxn56lp8qp:'TrimmingTech130', hteisb71v0nc:'BEC150-170', '7jmcy66xtmse':'WB1770',
    '6ee8xhiah749':'PC800', kvns9yu4lmqy:'VitroStainer 42', '6pgnovr83cvu':'VX504',
    c9lrs814ek2f:'HT540', x5naegdv6pws:'UC-600', '2i1pwglz90ka':'UC-160',
    '167ag83tli52':'US-100', rlxp45qtnhur:'10-10', nadf5ia2f5eu:'10-30', '67k4r3zk9a23':'10-42',
  }
  for (const [id, sku] of Object.entries(codes)) {
    const p = correctPublicCatalog(Object.freeze({ id, sku, name:'Thiết bị', slug:id }), () => false)
    const html = renderProductInitialHtml(p, 'https://example.test')
    assert.ok(html.includes('Model: '+sku))
    const schema = buildProductSeoSchema(p,'https://example.test')['@graph'].find(x=>x['@type']==='Product')
    assert.equal(schema.model,sku)
    assert.equal(schema.offers,undefined)
    assert.equal(schema.review,undefined)
    assert.equal(schema.aggregateRating,undefined)
    assert.equal(correctPublicCatalog({...p,model:'Model do admin xác nhận'},()=>false).model,'Model do admin xác nhận')
    assert.equal(correctPublicCatalog({ id,sku:'MÃ NỘI BỘ' },()=>false).model,undefined)
  }
})

test('targeted CMS defaults preserve valid images, edited FAQs and existing URLs', () => {
  const lmd = {id:'dtx4e3j4g9ac', imageUrl:'https://www.leica-microsystems.com/fileadmin/_migrated/Products/Media/LMD6_CC7000_13.jpg'}
  assert.equal(correctPublicCatalog(lmd,()=>false).imageUrl, '')
  assert.equal(correctPublicCatalog(lmd,()=>true).imageUrl,'/uploads/1798187325639_LMD6.avif')
  assert.equal(correctPublicCatalog({...lmd,imageUrl:'/uploads/custom.webp'},()=>true).imageUrl,'/uploads/custom.webp')
  const cassette = {id:'u4apz8mzvuqd',title:'Casette có nắp',slug:'casette-co-nap',brand:'Citotest'}
  const fixed = correctPublicCatalog(cassette,()=>false)
  assert.equal(fixed.slug,cassette.slug)
  assert.equal(fixed.title,'Cassette có nắp')
  assert.equal(withCatalogAdditions(fixed).faqs.length,4)
  const mateo = {id:'jopto8gur3t4',name:'Kính hiển vi đảo ngược MaTeo',model:'Mateo Fl, Mateo TL'}
  assert.equal(correctPublicCatalog(mateo,()=>false).model,'Mateo FL, Mateo TL')
  assert.equal(correctPublicCatalog({ id:'reagent',brand:'Bio-optica' },()=>false).brand,'Bio-Optica')
  for (const id of ['qz22b9zwuw5h','ia7ccxoa03z3','o25wyg9e0pjy']) {
    const defaultFaq = verifiedProductContent[id].faqs
    const old = [{...defaultFaq[0],enabled:true}]
    assert.equal(withVerifiedProductContent({id,faqs:old}).faqs.length,3)
    const changed=[{...old[0],answer:'Do ban biên tập duyệt'}]
    assert.equal(withVerifiedProductContent({id,faqs:changed}).faqs,changed)
  }
})

test('the coverslipper table uses resolved active records and safe escaped descriptions', () => {
  const path = '/giai-phau-benh/laminating-machine'
  const one = {id:'beuvhzwx91j1',canonicalPath:'/san-pham/pathomat-new-slug'}
  const two = {id:'qz22b9zwuw5h',canonicalPath:'/san-pham/pathoslide'}
  const html = renderBuyingGuide(resolveBuyingGuide(path,[one,two],[],'<script>'))
  for (const s of ['<caption>', 'scope="col"', 'scope="row"', 'Màng IPI Pathotape', one.canonicalPath, '&lt;script&gt;']) assert.ok(html.includes(s),s)
  assert.equal(renderBuyingGuide(resolveBuyingGuide(path,[one],[])).includes('<table>'),false)
})

test('editorial links resolve from record IDs and respect disabled suggestions', () => {
  const product={id:'vsgqfr2txkb5',name:'EA50',canonicalPath:'/san-pham/test-dye'}
  const paper={id:'c67180c1-0329-4a6d-952c-345805a01722',title:'Nhuộm Pap',slug:'slug-after-edit'}
  assert.equal(articleRelations(paper,[product],[]).products[0].href,product.canonicalPath)
  assert.equal(productRelations(product,[],[paper]).articles[0].href,'/tin-tuc/slug-after-edit')
  assert.deepEqual(articleRelations({...paper,editorial:{disableSuggestions:true}},[product],[]).products,[])
})
