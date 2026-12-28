// Compare the running local predecessor with the new release. No admin queries.
import fs from 'node:fs'
import {fingerprint} from '../server/public-revisions.js'
const [base,file,site=base]=process.argv.slice(2)
if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(base))throw Error('Use local Express')
async function read(path) {
 const r=await fetch(base+path,{redirect:'error',signal:AbortSignal.timeout(18000)})
 if(!r.ok)throw Error(path+' '+r.status)
 return r.text()
}
const xml=await read('/sitemap.xml')
const baseline={}
for(const [,loc,rest] of xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>(.*?)<\/url>/gs)){
 const url=new URL(loc.replaceAll('&amp;','&'))
 if(url.origin!==site)throw Error('unexpected origin')
 const path=url.pathname+url.search
 const html=await read(path)
 if(!html.includes('<main'))throw Error('missing main '+path)
 baseline[path]={hash:fingerprint(html),date:rest.match(/<lastmod>([^<]+)</)?.[1]||null}
}
if(!Object.keys(baseline).length || xml!==await read('/sitemap.xml'))throw Error('unstable sitemap')
fs.writeFileSync(file,JSON.stringify(baseline),{flag:'wx',mode:0o600})
console.log(Object.keys(baseline).length)
