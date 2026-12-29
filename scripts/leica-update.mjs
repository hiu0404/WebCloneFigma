import fs from 'node:fs'
import path from 'node:path'
import {createHash,randomUUID} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {leica,reviewedScope} from '../server/leica.js'
import {withVerifiedProductContent} from '../server/verified-product-content.js'

const baseline=JSON.parse(fs.readFileSync(new URL('./leica-baseline.json',import.meta.url)))
const files=['microscopes','forensic-products']
const hash=text=>createHash('sha256').update(text).digest('hex')
export function plan(records) {
  const changes=[], conflicts=[]
  for (const row of leica.values()) {
    const {id,slug}=row
    const old=baseline[id]
    const list=records[old.source]
    const p=list.find(x=>x.id===id)
    const matches=Object.values(records).flat().filter(x=>x.id===id || x.slug===slug)
    if (!p || matches.length!==1 || !reviewedScope(withVerifiedProductContent({...p})) ||
        p.categorySlug!==old.categorySlug || p.status==='hidden' || p.editorial?.noindex) {
      conflicts.push({id,slug,reason:'identity, status or category'})
      continue
    }
    const targets={name:row.cardName,seoName:row.h1,seoTitle:row.seoTitle+' | Ecolink',seoDescription:row.metaDescription}
    const acceptable={
      name:[row.previousCard],seoName:['',row.previousH1],
      seoTitle:[old.seoTitle,row.previousTitle],seoDescription:[old.seoDescription],
    }
    for (const [key,value] of Object.entries(targets)) {
      const current=p[key]??''
      if (current===value) continue
      const ok=acceptable[key].includes(current) || (key==='name' && id==='jopto8gur3t4' &&
        current.toLowerCase()===row.previousCard.toLowerCase())
      if (!ok) {conflicts.push({id,slug,key,current});continue}
      changes.push({source:old.source,id,slug,key,before:p[key],after:value})
      p[key]=value
    }
  }
  return {changes,conflicts}
}

function replace(file,text,expected) {
  const tmp=file+'.'+randomUUID()
  fs.writeFileSync(tmp,text,{flag:'wx',mode:fs.statSync(file).mode & 0o777})
  try {
    assert.equal(hash(fs.readFileSync(file)),expected,'Concurrent edit: '+file)
    fs.renameSync(tmp,file)
  } finally {if(fs.existsSync(tmp))fs.unlinkSync(tmp)}
}

function run() {
  const [mode='--preview',folder]=process.argv.slice(2)
  assert.ok(['--preview','--apply','--restore'].includes(mode))
  const dir=fileURLToPath(new URL('../server/data/',import.meta.url))
  const file=f=>path.join(dir,f+'.json')
  const bytes=Object.fromEntries(files.map(f=>[f,fs.readFileSync(file(f),'utf8')]))
  const records=Object.fromEntries(files.map(f=>[f,JSON.parse(bytes[f])]))
  const digest=Object.fromEntries(files.map(f=>[f,hash(bytes[f])]))
  if(mode==='--restore') {
    const saved=JSON.parse(fs.readFileSync(path.join(folder,'plan.json')))
    for(const f of files){
      const backup=fs.readFileSync(path.join(folder,f+'.json'),'utf8')
      assert.equal(hash(backup),saved.digest[f])
      if(digest[f]===saved.digest[f])continue
      if(digest[f]===saved.after[f]) {replace(file(f),backup,digest[f]);continue}
      // Keep later edits. Undo only our own values on the same record.
      let dirty=false
      for(const {source,id,slug,key,before,after} of saved.changes) {
        if(source!==f)continue
        const p=records[f].find(x=>x.id===id && x.slug===slug)
        if(p && reviewedScope(withVerifiedProductContent({...p})) && p[key]===after){
          if(before===undefined)delete p[key]
          else p[key]=before
          dirty=true
        }
      }
      if(dirty)replace(file(f),JSON.stringify(records[f],null,2)+'\n',digest[f])
    }
    console.log('LEICA_RESTORE_OK')
    return
  }
  const {changes,conflicts}=plan(records)
  const serialized=Object.fromEntries(files.map(f=>[f,changes.some(c=>c.source===f)?JSON.stringify(records[f],null,2)+'\n':bytes[f]]))
  const after=Object.fromEntries(files.map(f=>[f,hash(serialized[f])]))
  const token=hash(JSON.stringify({digest,changes,conflicts,after}))
  if(mode==='--preview'){
    console.log(JSON.stringify({token,digest,changes,conflicts,after},null,2))
    return
  }
  const preview=JSON.parse(fs.readFileSync(path.join(folder,'plan.json')))
  assert.deepEqual(preview,JSON.parse(JSON.stringify({token,digest,changes,conflicts,after})))
  assert.equal(token,preview.token,'Preview is stale')
  assert.deepEqual(conflicts,[],'Resolve field conflicts before publishing')
  for(const f of files) {
    assert.equal(hash(fs.readFileSync(file(f))),digest[f])
    fs.writeFileSync(path.join(folder,f+'.json'),bytes[f],{flag:'wx',mode:0o600})
  }
  fs.writeFileSync(path.join(folder,'ready'),token,{flag:'wx',mode:0o600})
  for(const f of files)if(after[f]!==digest[f])replace(file(f),serialized[f],digest[f])
  console.log('LEICA_APPLIED',changes.length)
}
if (process.argv[1]===fileURLToPath(import.meta.url))run()
