import fs from 'node:fs'
import path from 'node:path'
import { randomUUID, createHash } from 'node:crypto'

const hash = text => createHash('sha256').update(text).digest('hex')
const isObject = x => !!x && typeof x==='object' && !Array.isArray(x)
const text = s => typeof s==='string' && !!s.trim()
const lists = new Set(['products','microscopes','forensic-products','picc-products','categories','microscope-categories','brands','news'])
const objects = new Set(['product-content','public-revisions','category-guides','product-placements','category-redirects'])
const nameOf = file => path.basename(file,'.json')

export function checkData(name, data) {
  const invalid = () => { throw Error('Invalid catalog data: '+name) }
  if (objects.has(name)) {
    if (!isObject(data)) invalid()
    if(name==='product-content' && (data.version!==1 || !isObject(data.rows) ||
        !Array.isArray(data.solutions) || !Array.isArray(data.panels) || !Array.isArray(data.slides) || !data.slides.length || Object.values(data.rows).some(row=>!isObject(row)))) invalid()
    if (name==='category-redirects' && Object.entries(data).some(([from,to])=>
      ![from,to].every(p=>typeof p==='string' && /^\/[a-z0-9-]+(?:\/[a-z0-9-]+)+$/.test(p)))) invalid()
    if (name==='category-guides' && Object.values(data).some(g=>!isObject(g))) invalid()
    if (name==='public-revisions' && Object.values(data).some(r=>!isObject(r)||!text(r.url)||!text(r.hash))) invalid()
    return data
  }
  if (!lists.has(name) || !Array.isArray(data)) invalid()
  const ids = new Set()
  function validate(row) {
    // Some legacy category trees reuse IDs across levels. Keep them readable,
    // and refuse ambiguous edits at the category route instead.
    if (!isObject(row) || !text(row.id) || (name!=='categories' && ids.has(row.id))) invalid()
    ids.add(row.id)
    if (name.endsWith('categories')) {
      if (!text(row.slug) || !text(row.label) || (row.children!=null && !Array.isArray(row.children))) invalid()
      row.children?.forEach(validate)
    } else if (name==='news') {
      if (!text(row.slug) || !text(row.title)) invalid()
    } else if (!text(name==='products'?row.title:row.name)) invalid()
  }
  data.forEach(validate)
  return data
}

function bytes(file) {
  try { return fs.readFileSync(file,'utf8') }
  catch (err) { if (err.code==='ENOENT') return null; throw err }
}

export function atomicText(file, value) {
  const tmp=file+'.'+randomUUID()+'.tmp'
  try {
    fs.writeFileSync(tmp,value,{flag:'wx',mode:0o600,flush:true})
    // Windows file indexers can briefly hold a replacement target open.
    for (let attempt=0;;attempt++) {
      try { fs.renameSync(tmp,file); break }
      catch (error) {
        if (process.platform!=='win32' || !['EPERM','EACCES','EBUSY'].includes(error.code) || attempt>=4) throw error
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,40*(attempt+1))
      }
    }
  } finally { fs.rmSync(tmp,{force:true}) }
}

// The existing inter-process revision lock must cover begin through commit.
// Stage all changes (including the SEO ledger) before publishing any of them.
export function catalogStorage(dir) {
  const journal=path.join(dir,'.catalog-transaction.json')
  let pending
  function recover() {
    const raw=bytes(journal)
    if (raw===null) return
    const entries=JSON.parse(raw)
    for (const {name,before,after} of entries) {
      if (!lists.has(name) && !objects.has(name)) throw Error('Invalid transaction')
      const file=path.join(dir,name+'.json')
      const current=bytes(file)
      if (current===before) continue
      if (current===null || hash(current)!==after) throw Error('Catalog changed during recovery: '+name)
      if (before===null) fs.unlinkSync(file)
      else atomicText(file,before)
    }
    fs.unlinkSync(journal)
  }
  function read(file, fallback) {
    const name=nameOf(file)
    if(name==='product-content' && pending?.has(file))return pending.get(file).data
    const raw=pending?.get(file)?.value ?? bytes(file)
    if (raw===null && !lists.has(name)) return fallback
    if (raw===null) throw Error('Missing catalog file: '+name)
    return checkData(name,JSON.parse(raw))
  }
  function write(file, data) {
    const name=nameOf(file)
    if (!pending || path.dirname(file)!==dir) throw Error('Catalog write outside transaction')
    const value=JSON.stringify(data,null,2)+'\n'
    checkData(name,JSON.parse(value))
    const before=bytes(file)
    if (before===null && lists.has(name)) throw Error('Missing catalog file: '+name)
    if (before!==null) checkData(name,JSON.parse(before))
    if (value!==before) pending.set(file,{name,before,value,data})
    else pending.delete(file)
  }
  function begin() {
    if (pending) throw Error('Nested catalog transaction')
    recover()
    pending=new Map()
  }
  function commit() {
    if (!pending.size) return
    const records=[...pending.values()].map(({name,before,value})=>({name,before,after:hash(value)}))
    for (const [file,{before}] of pending) {
      if (bytes(file)!==before) throw Error('Catalog changed before commit')
    }
    atomicText(journal,JSON.stringify(records))
    try {
      for (const [file,{value}] of pending) atomicText(file,value)
      fs.unlinkSync(journal)
    } catch (error) { recover(); throw error }
  }
  return {begin,commit,recover,read,write,abort(){pending=undefined},
    get active(){return !!pending}, get changed(){return [...pending.values()].map(x=>x.name)}}
}
