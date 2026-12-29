import fs from 'node:fs'
import path from 'node:path'
import { createHash, randomUUID } from 'node:crypto'

export function validTime(value, now = Date.now()) {
  if (!value || (typeof value !== 'number' && !/^\d{4}-\d\d-\d\d(?:T\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d))?$/.test(value))) return null
  const date = new Date(value)
  if (!Number.isFinite(+date) || +date > now || +date < 0) return null
  if (typeof value === 'string' && (!Number.isFinite(Date.parse(value.slice(0,10))) || new Date(value.slice(0,10)).toISOString().slice(0,10) !== value.slice(0,10))) return null
  return value.length === 10 ? value : date.toISOString()
}
function stable(value) {
  if (Array.isArray(value)) return value.map(stable)
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().map(key=>[key, stable(value[key])]))
  return typeof value === 'string' ? value.replace(/\s+/gu,' ').trim() : value
}
export const digest = value => createHash('sha256').update(JSON.stringify(stable(value))).digest('hex')

// Only visible markup, search metadata, structured data and gallery media.
// Ignore build asset names, editor state, counters and mechanical save timestamps.
export function fingerprint(html) {
  const pick = re => [...html.matchAll(re)].map(m=>m[0])
  const graph = pick(/<script type="application\/ld\+json"[^>]*>.*?<\/script>/gs).map(tag =>
    JSON.parse(tag.slice(tag.indexOf('>')+1,-9),(k,v)=>k==='dateModified'?undefined:v))
  const raw = html.match(/<script[^>]*id="ecolink-detail"[^>]*>(.*?)<\/script>/s)?.[1]
  const detail = raw ? JSON.parse(raw) : {}
  const gallery = (detail.installationPhotos || []).map(({url,caption})=>[url,caption])
  const main = (html.match(/<main\b.*?<\/main>/s)?.[0] || '').replace(/<script\b.*?<\/script>/gs,'')
    .replace(/<img(?: (?:width|height|srcset|sizes|loading|fetchpriority)="[^"]*")+ data-ecolink-image-hints=""/g,'<img')
    .replace(/ (?:style|class|loading|fetchpriority)="[^"]*"/g,'').replace(/>\s+</g,'><')
  return digest([pick(/<title>.*?<\/title>|<meta (?:name="(?:description|robots)"|property="og:[^"]+")[^>]*>|<link rel="canonical"[^>]*>/gs),
    main,graph,detail.imageUrls,gallery,
    (detail.related?.products || []).map(({imageUrl})=>imageUrl)])
}
export function revise(previous, entries, publishedAt, now=Date.now()) {
  const at = validTime(publishedAt,now)
  if (publishedAt && !at) throw Error('Invalid activation time')
  return Object.fromEntries(entries.map(({key,url,hash,initial})=>{
    const old = previous?.[key]
    const same = old && old.url===url && old.hash===hash
    const modified = same ? validTime(old.modified,now) : previous ? at : validTime(initial,now)
    return [key,{url,hash,modified}]
  }))
}
export function publicLastmod(state, key, url) {
  const record = state?.[key]
  return record?.url === url ? validTime(record.modified) : null
}

export function revisionStore(dir) {
  const file=path.join(dir,'public-revisions.json')
  const lock=file+'.lock'
  const read=()=>fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):null
  function save(state) {
    const temp=file+'.'+randomUUID()
    fs.writeFileSync(temp,JSON.stringify(state),{flag:'wx',mode:0o600})
    fs.renameSync(temp,file)
  }
  // All catalog mutations are synchronous. Never steal a busy writer's lock.
  function exclusive(fn) {
    const until=Date.now()+20000
    for (;;) {
      try { fs.mkdirSync(lock); break } catch(e) {
        if(e.code!=='EEXIST'||Date.now()>until)throw e
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,35)
      }
    }
    try { return fn() } finally { fs.rmdirSync(lock) }
  }
  return {read,save,exclusive}
}
