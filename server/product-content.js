import fs from 'node:fs'
import path from 'node:path'
import { isDeepStrictEqual as equal } from 'node:util'
import { digest } from './public-revisions.js'

// Never key a record by a mutable title, SKU, URL or by an unqualified ID.
const identity = Symbol('catalog identity')
const clone = value=>JSON.parse(JSON.stringify(value))
const layers=['source','admin','card','detail','display']
const structural=new Set(['id','slug','canonicalPath','legacySlugs','type','status','createdAt','updatedAt',
  'category','categorySlug','parentCategorySlug','categoryLabel','parentCategoryLabel','related','breadcrumbs'])
function delta(input,output) {
  const patch={}
  for(const name of new Set([...Object.keys(input),...Object.keys(output)])){
    if(structural.has(name)||name==='__proto__'||equal(input[name],output[name]))continue
    patch[name]=output[name]===undefined ? null : output[name]
  }
  return clone(patch)
}
function merge(item,patch) {
  if(!patch)return item
  const out={...item}
  for(const [k,v] of Object.entries(patch)){
    if(v===null)delete out[k]
    else out[k]=v
  }
  return out
}

export function contentStore(store,dir){
  const file=path.join(dir,'product-content.json')
  let memo,stamp,trial,capture
  function load(){
    if(trial)return trial
    if(store.active && store.changed.includes('product-content'))return store.read(file)
    const info=fs.statSync(file,{throwIfNoEntry:false})
    if(!info)return null
    const key=[info.ino,info.size,info.mtimeMs,info.ctimeMs].join(':')
    if(key!==stamp){memo=store.read(file);stamp=key}
    return memo
  }
  function project(layer,item,legacy){
    const key=item[identity]
    if(!key)throw Error('Missing catalog identity '+item.id+' '+layer)
    const db=load()
    if(!db){
      const published=legacy(item)
      if(capture){
        const row=capture.rows[key]??={}
        row[layer]=delta(item,published)
      }
      return {...published,[identity]:key}
    }
    const row=db.rows[key]
    const result=merge(item,row?.[layer])
    if(layer==='display'){
      delete result.sku
      delete result.mpn
    }
    return result
  }
  const source=(type,item,legacy)=>project('source',{...item,[identity]:type+':'+item.id},legacy)
  function migrate(snapshot,slides,panels=[],solutions=[]){
    if(load())return {existing:true,count:Object.keys(load().rows).length}
    try{
      capture={version:1,rows:{},slides,panels,solutions}
      const before=snapshot()
      trial=clone(capture)
      capture=null
      const after=snapshot()
      if(!equal(before,after)){
        const changed=Object.keys(before).filter(k=>!equal(before[k],after[k]))
        throw Error('CMS migration parity failed: '+changed.slice(0,8).join(', '))
      }
      store.begin()
      store.write(file,trial)
      store.commit()
      return {count:Object.keys(trial.rows).length, guides:Object.values(trial.rows).filter(r=>r.detail?.guide).length, digest:digest(after)}
    }finally{trial=null;capture=null;store.abort()}
  }
  function synchronize(key,old,next){
    const db=load()
    if(!db?.rows[key])return
    const copy=clone(db),row=copy.rows[key]
    const previous=old && merge(merge(old,row.source),row.admin)
    if(!next || !old)delete copy.rows[key]
    else for(const field of new Set([...Object.keys(old),...Object.keys(next)])){
      if(equal(old[field],next[field])||equal(previous[field],next[field]))continue
      for(const layer of layers)if(row[layer])delete row[layer][field]
      if(field==='title'||field==='name')for(const layer of layers)if(row[layer])delete row[layer].name
      if(field==='editorial'&&next.editorial){
        for(const layer of layers){
          if(!db.rows[key][layer]?.editorial)continue
          const updated={...db.rows[key][layer].editorial,...next.editorial}
          for(const k of Object.keys(updated))if(equal(old.editorial?.[k],next.editorial[k])&&Object.hasOwn(db.rows[key][layer].editorial,k))updated[k]=db.rows[key][layer].editorial[k]
          row[layer].editorial=updated
        }
      }
      if(field==='imageUrl'||field==='imageUrls'||field==='installationPhotos')delete row.detail?.imageSizes
    }
    if(!equal(db,copy))store.write(file,copy)
  }
  function save(key,patch){
    const changes={...patch}
    const data=clone(load())
    if(changes.panel){
      const panel=data.panels.find(p=>p.slug===changes.panel.slug)
      Object.assign(panel,changes.panel)
      delete changes.panel
    }
    if(key==='vitro')data.solutions=changes.solutions
    else if(key==='home')data.slides=changes.slides
    else{
      const row=data.rows[key]??={}
      for(const [k,v] of Object.entries(changes)){
        for(const layer of layers)if(row[layer])delete row[layer][k]
        if(k==='title')delete row.display?.name
        if(k==='guide'){
          ;(row.detail??={}).guide=v
          for(const field of ['description','specs'])delete row.display?.[field]
        }else{
          ;(row.source??={})[k]=v
          if(k==='imageUrl'||k==='imageUrls')delete row.detail?.imageSizes
        }
      }
    }
    store.write(file,data)
  }
  return {file,load,source,project,migrate,synchronize,save}
}
