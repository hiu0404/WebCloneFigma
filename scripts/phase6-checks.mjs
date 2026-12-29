const phase61=process.argv.includes('--phase61')
import fs from 'node:fs'
import assert from 'node:assert/strict'
const dir=(phase61?'reports/phase61/seo/':'reports/phase6/')
const read=name=>JSON.parse(fs.readFileSync(dir+name+'.json'))
const {pages,unlisted}=read('after'),pre=read('before').pages
assert.equal(pages['/'].url,(phase61?'http://127.0.0.1:19663/':'http://127.0.0.1:19662/'))
const result={browser:{},links:0,filters:[],documents:0}
for(const env of ['before','after']){
 const rows=read(env+'-browser')
 assert.equal(rows.length,351)
 assert.equal(new Set(rows.map(r=>r.width+r.path)).size,351)
 assert.ok(rows.every(r=>r.status===200&&!r.error&&!r.errors.length&&r.overflow<=1))
 result.browser[env]={tested:rows.length,errors:0}
}
for(const [url,row] of Object.entries(pages)){
 assert.equal(row.status,200)
 assert.equal(row.canonical,row.url)
 if(!row.primary)continue
 assert.deepEqual(row.images.slice(1),phase61 ? pre[url].images.slice(1).map(x=>x.replace(':19662/',':19663/')) : pre[url].images.filter(x=>x!==pre[url].primary&&!/1798209712562_|1798209713728_/.test(x)).map(x=>x.replace(':19660/',':19662/')))
 result.documents+=Object.keys(row.pdf).length
 for(const ref of row.related){
  assert.ok(pages[ref].related.includes(url))
  result.links++
 }
}
for(const path of unlisted){
 assert.match(path,/^\/giam-dinh-vi-the-phap-y\?nhom=[a-z0-9-]+$/)
 const url=pages['/'].url.slice(0,-1)+path
 const response=await fetch(url,{redirect:'error'})
 assert.equal(response.status,200)
 const html=await response.text()
 const canonical=html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
 assert.equal(canonical,url.split('?')[0])
 const filters=read('after-browser').filter(r=>r.path===path)
 assert.equal(filters.length,4)
 assert.ok(filters.every(r=>r.filter&&r.filter===filters[0].filter&&r.filteredUrl===url))
 result.filters.push({path,canonical,status:response.status,heading:filters[0].filter})
}
assert.equal(new Set(result.filters.map(r=>r.heading)).size,12)
for(const item of read('live-http')){
 assert.equal(String(item.chain[0][0]),item.expected)
 if(item.expected==='404')assert.ok(item.noindex)
 else assert.equal(item.final,new URL(item.target,'https://eco-link.vn').href)
}
const trial=read('lastmod')
assert.equal(trial.cases.length,20)
assert.ok(trial.cases.every(row=>row.passed)&&trial.rollback)
const interaction=read('interactions')
assert.ok(interaction.tables.every(x=>x.inside))
assert.equal(interaction.preview.failures.length,0)
assert.equal(read('metrics').issues.filter(x=>x[0]==='after').length,0)
fs.writeFileSync(dir+'checks.json',JSON.stringify(result,null,1))
console.log('CHECKS_OK',result.links,result.documents,result.filters.length)
