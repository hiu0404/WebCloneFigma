import path from 'node:path'
import { createHash } from 'node:crypto'
import { digest, revise } from './public-revisions.js'
import { checkData } from './catalog-storage.js'
import { syncPlacements } from './placements.js'

const productTypes = {
  products:'product', microscopes:'microscope', 'forensic-products':'forensic', 'picc-products':'picc',
}
const route = /^\/api\/(products|categories|microscopes|microscope-categories|forensic-products|picc-products|brands|admin\/(?:news|guides|placements|product-content))(?:\/|$)/i

// Admin requests read and write a collection under the same lock. Each route
// must return synchronously with res.json, before the lock can be released.
export function catalogMutations({store,dir,revisions,requireAdminApi,versions,placements,invalidate,content}) {
  const file = name=>path.join(dir,name+'.json')
  const token = name=>{
    const input=[store.read(file(name))]
    if(productTypes[name] && content)input.push(content.load())
    if (productTypes[name]) input.push(store.read(file(name==='microscopes'?'microscope-categories':'categories')))
    return createHash('sha256').update(JSON.stringify(input)).digest('hex')
  }
  return (req,res,next)=>{
    const match=route.exec(req.path)
    if (!match || /^\/api\/products\/upload-image\/?$/i.test(req.path)) return next()
    const name=match[1].toLowerCase().replace('admin/','')
    const versioned=!['guides','placements','product-content'].includes(name)
    if (req.method==='GET') {
      if (!versioned || req.get('X-Catalog-Version')!=='read') return next()
      return requireAdminApi(req,res,()=>revisions.exclusive(()=>{
        store.recover()
        res.set('X-Catalog-Version',token(name)).set('Cache-Control','private, no-store')
        return next()
      }))
    }
    if (!['POST','PUT','DELETE','PATCH'].includes(req.method)) return next()
    return requireAdminApi(req,res,()=>revisions.exclusive(()=>{
      const send=res.json.bind(res)
      try {
        store.begin()
        const expected=req.get('X-Catalog-Version')
        if (versioned && expected!==token(name)) {
          return res.status(409).json({error:'Dữ liệu đã thay đổi. Hãy tải lại trang trước khi lưu.'})
        }
        const ledger=revisions.read()
        const before=ledger===null ? revise(null,versions()) : checkData('public-revisions',ledger)
        const type=productTypes[name]
        const original=type && content ? store.read(file(name)) : []
        const old=type ? placements() : null
        if (old && req.method==='POST') {
          const key=type+':'+String(req.body?.id || '').trim()
          if (old.saved.rows[key] && !old.admin.items.some(i=>i.key===key)) {
            return res.status(409).json({error:'Mã hồ sơ còn liên kết cũ. Hãy đối chiếu trong Phân loại sản phẩm.'})
          }
        }
        res.json = body=>{
          res.json=send
          if (res.statusCode>=200 && res.statusCode<300 && store.changed.length) {
            invalidate()
            if (old) {
              const key=type+':'+(req.method==='DELETE'?decodeURIComponent(req.path.split('/').filter(Boolean).at(-1)):String(req.body.id).trim())
              if(content){
                const find=items=>items.find(i=>type+':'+i.id===key)
                content.synchronize(key,find(original),find(store.read(file(name))))
                invalidate()
              }
              const saved=syncPlacements(old,placements(),key,req.method==='DELETE')
              if (saved) {
                store.write(file('product-placements'),saved)
                invalidate()
              }
            }
            const after=revise(before,versions(before,store.changed),Date.now())
            if (digest(before)!==digest(after)) store.write(file('public-revisions'),after)
            if (versioned) res.set('X-Catalog-Version',token(name))
            store.commit()
          }
          return send(body)
        }
        return next()
      } finally {
        res.json=send
        store.abort()
        invalidate()
      }
    }))
  }
}

export function catalogError(error,req,res,next) {
  if (res.headersSent || !route.test(req.path)) return next(error)
  console.error('Catalog request failed',req.method,req.path,process.env.ECOLINK_COMPARE_REVISIONS==='1' ? error.stack : error.code || error.name)
  res.status(503).json({error:'Không thể đọc hoặc lưu dữ liệu danh mục. Hãy kiểm tra tệp dữ liệu và tải lại trang.'})
}
