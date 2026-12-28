import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { productProfile } from './product-profile.js'
import { sitemapProductImages } from './image-sitemap.js'
import { documentLabel } from '../src/lib/catalogDisplay.js'
import { publicProductDisplay } from './public-product-display.js'
import { productSeoImageUrls } from '../src/lib/productSeoSchema.js'

const site='https://eco-link.vn'
function fixture(t,files) {
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'ecolink-map-'))
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
  for(const f of files){
    const p=path.join(root,f.startsWith('/uploads/')?'public':'dist',f)
    fs.mkdirSync(path.dirname(p),{recursive:true})
    fs.writeFileSync(p,'fixture')
  }
  return profile=>sitemapProductImages(profile,site,root)
}
test('the XML cover follows the public profile and a subsequent admin override',t=>{
  const original={id:'mkkxn56lp8qp',name:'Bàn phẫu tích bệnh phẩm',brand:'Bio-Optica',origin:'Ý',model:'TrimmingTech130',slug:'ban-phau-tich-benh-pham',categorySlug:'trimmingtech',imageUrl:'/uploads/products/1798209712562_Eco-ban-phau-tich-benh-pham.svg',imageUrls:[]}
  const cover='/images/ban-phau-tich-benh-pham-trimming-tech-130-bio-optica.webp'
  const images=fixture(t,[original.imageUrl,cover,'/uploads/new.jpg'])
  assert.deepEqual(images(productProfile(original)),[site+cover])
  assert.deepEqual(images(productProfile({...original,imageUrl:'/uploads/new.jpg'})),[site+'/uploads/new.jpg'])
})
test('gallery can lead Open Graph while XML prioritises cover, removes duplicates and keeps query',t=>{
  const profile={imageUrl:'/uploads/ảnh a.png?v=3&c=1',installationPhotos:[{url:'/webp/x.webp'}],
    imageUrls:[site+'/uploads/%E1%BA%A3nh%20a.png?v=3&c=1#view','data:image/png;base64,x','images/other.svg','/uploads/missing.png','/images/%00','/api/test.png']}
  const images=fixture(t,['/uploads/ảnh a.png','/webp/x.webp','/images/other.svg'])
  assert.equal(productSeoImageUrls(profile,site)[0],site+'/webp/x.webp')
  assert.deepEqual(images(profile),[site+'/uploads/%E1%BA%A3nh%20a.png?v=3&c=1',site+'/webp/x.webp',site+'/images/other.svg'])
})
test('catalogue labels correspond to checked physical pages only',()=>{
  const url='https://biohiggins.com/wp-content/uploads/2024/01/catalogo-parte1.pdf#page='
  assert.match(documentLabel(url+45),/61,5 MB.*45.*79–80/)
  assert.match(documentLabel(url+46),/61,5 MB.*46.*81–82/)
  assert.doesNotMatch(documentLabel(url+47),/61,5/)
})
test('public model families are distinct from hidden purchase references',()=>{
  for (const model of ['EM 102','EM 109','10-10','10-30','10-42']){
    const detail=publicProductDisplay({model,sku:'internal'})
    assert.equal(detail.model,model.startsWith('EM')?model:undefined)
    assert.equal(detail.sku,undefined)
  }
})
