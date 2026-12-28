import lighthouse from '../tmp/p6/tools/node_modules/lighthouse/core/index.js'
import {launch} from '../tmp/p6/tools/node_modules/chrome-launcher/dist/index.js'
import fs from 'node:fs'
const [env,port]=process.argv.slice(2)
if (!['19660','19662'].includes(port) || !['before','after'].includes(env)) throw Error('local only')
const c=await launch({chromeFlags:['--headless=new','--disable-gpu','--no-first-run']})
const results=[]
try{
for(let run=1;run<=3;run++)for(const path of ['/','/san-pham/ban-phau-tich-benh-pham','/giai-phau-benh/laminating-machine','/san-pham/may-in-ma-vach-cassette-uc-160']){
const {lhr:l}=await lighthouse('http://127.0.0.1:'+port+path,{port:c.port,logLevel:'error',onlyCategories:['performance'],maxWaitForLoad:15000})
const a=l.audits
results.push({path,run,version:l.lighthouseVersion,time:l.fetchTime,ua:l.userAgent,score:l.categories.performance.score,error:l.runtimeError, ...Object.fromEntries(['largest-contentful-paint','cumulative-layout-shift','total-blocking-time','total-byte-weight'].map(k=>[k,a[k].numericValue])),top:a['network-requests'].details.items.sort((a,b)=>b.transferSize-a.transferSize).slice(0,4).map(x=>[x.url,x.transferSize])})
fs.writeFileSync('reports/phase6/'+env+'-lab.json',JSON.stringify(results,null,2))
}
}finally{await c.kill()}
