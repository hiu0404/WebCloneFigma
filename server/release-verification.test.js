import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { withCatalogAdditions } from './catalog-additions.js'
import { verifyReleaseMedia } from '../scripts/verify-release-media.mjs'

test('previous saved FAQ sets update only when every source, answer and setting still matches', () => {
  const entries = JSON.parse(fs.readFileSync(new URL('./catalog-additions.json', import.meta.url)))
  const revised = Object.entries(entries).filter(([,item])=>item.previousFaq)
  assert.equal(revised.length, 10)
  for (const [id, { name, brand, model, previousFaq, sourceUrl, faqs }] of revised) {
    const { index, question, answer } = previousFaq
    const old = faqs.map(f => ({ enabled:true, sourceUrl, ...f }))
    old[index] = { enabled:true, sourceUrl, question, answer }
    const item = { id, name, brand, model, faqs:old }
    assert.equal(withCatalogAdditions(item, {publicView:true}).faqs[index].question, faqs[index].question)
    assert.equal(item.faqs[index].question, question)
    assert.equal(withCatalogAdditions({...item, editorial:{suppressFaq:true}}).faqs, old)
    assert.equal(withCatalogAdditions({...item, model:'Another model'}).faqs, old)
    for (const edit of [{ enabled:false }, { answer:'CMS' }, { sourceUrl:'https://example.org' }, { question:'Khác?' }]) {
      const edited = structuredClone(old)
      Object.assign(edited[(index+1)%old.length], edit)
      assert.equal(withCatalogAdditions({...item, faqs:edited}, {publicView:true}).faqs, edited)
    }
  }
})

test('an unlinked build variant must still return the expected HTTP status, MIME, size and exact bytes', async t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(),'ecolink-release-'))
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
  const hash = 'd'.repeat(64)
  const base = 'http://127.0.0.1:1234'
  const source = { '/uploads/old.png':hash }
  const current = base+'/uploads/new.webp'
  const report = { base, pages:[{images:[current]}], imageChecks:[{url:current,status:200}] }
  const dir = path.join(root, 'dist/webp')
  fs.mkdirSync(dir, {recursive:true})
  fs.writeFileSync(path.join(dir,hash+'.webp'),'image')
  const serve = (body='image', status=200, mime='image/webp') => async url => {
    assert.equal(url,base+'/webp/'+hash+'.webp')
    return new Response(body, {status,headers:{'content-type':mime}})
  }
  const verify = read => verifyReleaseMedia(report,source,root,read)
  assert.deepEqual(await verify(serve()), {verified:1, listed:0, bytes:5})
  await assert.rejects(verify(serve('incorrect')), /Build mismatch/)
  await assert.rejects(verify(serve('',404)), /webp/)
  await assert.rejects(verify(serve('image',200,'text/html')), /webp/)
  await assert.rejects(verify(serve('x'.repeat(1000000))), /webp/)
  report.imageChecks[0].status=404
  await assert.rejects(verify(serve()), /Missing page image/)
  report.imageChecks=[]
  await assert.rejects(verify(serve()), /Missing page image/)
})
