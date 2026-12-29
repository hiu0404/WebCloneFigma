import lighthouse from '../tmp/p6/tools/node_modules/lighthouse/core/index.js'
import desktop from '../tmp/p6/tools/node_modules/lighthouse/core/config/desktop-config.js'
import { launch } from '../tmp/p6/tools/node_modules/chrome-launcher/dist/index.js'
import fs from 'node:fs'
const [env,port]=process.argv.slice(2)
if(!['before','after','news'].includes(env)||!['19662','19663'].includes(port)) throw Error('local only')
const urls=['/','/giai-phau-benh','/kinh-hien-vi','/san-pham/ban-phau-tich-benh-pham','/san-pham/may-xu-ly-mo','/tin-tuc/tram-nhuom-dan-lam-tu-dong-aus240-cvr909-plus','/san-pham/may-nhuom-hoa-mo-mien-dich-tu-dong-vitrostainer','/san-pham/may-in-ma-vach-cassette-uc-160','/tin-tuc','/tin-tuc/lap-dat-may-in-cassette-citotest-uc-160','/giai-phau-benh/laminating-machine']
const file='reports/phase61/'+env+'.json'
const results=fs.existsSync(file)?JSON.parse(fs.readFileSync(file)):[]
const c=await launch({chromeFlags:['--headless=new','--disable-gpu','--no-first-run']})
try {
 for(let run=1;run<=3;run++) for(const device of ['mobile','desktop']) for(const [index,path] of urls.entries()){
  if(env==='news' && path!=='/tin-tuc')continue
  if(results.some(x=>x.run===run&&x.path===path&&x.device===device))continue
  const {lhr:l}=await lighthouse('http://127.0.0.1:'+port+path,{port:c.port,logLevel:'error',onlyCategories:['performance'],maxWaitForLoad:15000},device==='desktop'?desktop:undefined)
  if(l.runtimeError||!l.finalDisplayedUrl.endsWith(path))throw Error(JSON.stringify([l.runtimeError,l.finalDisplayedUrl]))
  const a=l.audits,net=a['network-requests'].details.items
  const bytes=type=>net.filter(i=>i.resourceType===type).reduce((sum,x)=>sum+x.transferSize,0)
  const el=a['largest-contentful-paint-element']?.details?.items||a['lcp-breakdown-insight']?.details?.items
  const metrics=k=>a[k]?.numericValue
  const row={path,device,run,time:l.fetchTime,version:l.lighthouseVersion,score:Math.round(100*l.categories.performance.score),lcp:metrics('largest-contentful-paint'),cls:metrics('cumulative-layout-shift'),tbt:metrics('total-blocking-time'),ttfb:metrics('server-response-time'),main:metrics('mainthread-work-breakdown'),jsTime:metrics('bootup-time'),requests:net.length,bytes:metrics('total-byte-weight'),js:bytes('Script'),css:bytes('Stylesheet'),img:bytes('Image'),font:bytes('Font'),api:net.filter(i=>i.url.includes('/api/')).map(x=>[new URL(x.url).pathname,x.transferSize]),el,blocking:a['render-blocking-resources']?.details?.items?.map(i=>[i.url,i.wastedMs])}
  if(run===1)fs.writeFileSync('tmp/p61/'+env+'-'+device+'-'+index+'.json',JSON.stringify(Object.fromEntries(Object.entries(a).filter(([k])=>/largest-contentful|lcp-|network-requests|layout-shift|bootup-time|render-blocking|mainthread|font-display|server-response/.test(k)))))
  results.push(row)
  fs.writeFileSync(file,JSON.stringify(results,null,1))
  console.log(results.length,device,path,row.score,Math.round(row.lcp))
 }
}finally{await c.kill()}
