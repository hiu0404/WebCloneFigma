import { industryGroups, reviewedGroups } from './industry-applications.js'
import { randomUUID } from 'node:crypto'
import { histologyLabel, histologyOnly, pathologyOnly } from '../src/data/forensicHistology.js'
import { applicationGroups, comparisonScope, leica } from './leica.js'
import { digest } from './public-revisions.js'

const labels = {
  equipment: 'Giải phẫu bệnh', histology: histologyLabel, 'forensic-science': 'Giám định hình sự',
  microscopes: 'Kính hiển vi', consumables: 'Vật tư tiêu hao', chemicals: 'Hóa chất',
  antibodies: 'Kháng thể', 'intensive-care': 'Đường tiếp cận mạch máu',
}
const builtins = applicationGroups([...leica.values()].map(row=>({...row,status:'active'})))
const active = c => c.status === 'active'
const unique = a => [...new Set(a)]
const strings = a => Array.isArray(a) && a.every(k=>typeof k==='string') && unique(a).length===a.length
const byKey = rows => new Map(rows.map(row=>[row.key,row]))

function sectors(categories, scopes) {
  return Object.entries(labels).map(([key,label])=>{
    const root = categories.find(c=>c.slug===(key==='histology'?'equipment':key) && active(c))
    const children = key==='microscopes' ? scopes.filter(c=>!c.parentSlug).map(c=>({
      ...c, children:scopes.filter(sub=>sub.parentSlug===c.slug),
    })) : root?.children || []
    const choices = [{key,slug:'all',label:'Trang ngành'}]
    function add(c,parent) {
      if (!active(c)) return
      const id=key+':'+c.id
      choices.push({key:id,slug:c.slug,label:c.label,parent})
      for (const sub of c.children || []) add(sub,id)
    }
    for (const c of children) add(c)
    return {key,label,choices,available:!!root || key==='microscopes'}
  })
}

// Legacy membership stays in the original stores. Only extra locations and
// explicit differences from reviewed applications belong in the overlay.
export function placementPlan(products, categories, scopes, saved={version:1,groups:[],rows:{}}) {
  if (saved?.version!==1 || !Array.isArray(saved.groups) || !saved.rows || Array.isArray(saved.rows) ||
      typeof saved.rows!=='object' || !Object.values(saved.rows).every(r=>
        r && typeof r.href==='string' && strings(r.targets) && strings(r.add) && strings(r.remove)) ||
      !saved.groups.every(g=>g && Object.hasOwn(labels,g.sector) && typeof g.label==='string' &&
        /^app-[a-f0-9-]{36}$/.test(g.key) && typeof g.hidden==='boolean') ||
      !strings(saved.groups.map(g=>g.key))) throw Error('Invalid product-placements.json')
  const areas = sectors(categories,scopes)
  const sector = byKey(areas)
  const choices = byKey(areas.filter(a=>a.available).flatMap(a=>a.choices))
  const rootsFor = p => p.parentCategorySlug==='equipment' ?
    [...(histologyOnly(p)?[]:['equipment']),...(pathologyOnly(p)?[]:['histology'])] : [p.parentCategorySlug]
  const matches=new Map(products.map(p=>[p,reviewedGroups(p,rootsFor(p))]))
  // Offer defaults without writing the CMS on GET or deploy. On the first explicit
  // save, persist the editable groups (including omissions) so deletions stay deleted.
  if (!saved.industryDefaults) {
    const defaults=industryGroups.filter(g=>
      products.some(p=>matches.get(p).includes(g)) &&
      !saved.groups.some(existing=>existing.key===g.key || (existing.sector===g.sector &&
        existing.label.localeCompare(g.label,'vi',{sensitivity:'accent'})===0)))
    if (defaults.length) saved={...saved,industryDefaults:1,groups:[
      ...defaults.map(({key,sector,label})=>({key,sector,label,hidden:false})),...saved.groups,
    ]}
  }
  const groups = [
    ...builtins.map(({anchor,label})=>({key:anchor,label,sector:'microscopes',builtin:true})),
    ...saved.groups,
  ].map(g=>({...g,count:0}))
  const groupMap = byKey(groups)
  const views = Object.fromEntries(areas.map(a=>[a.key,{cards:[],groups:[]}]))
  const links = new Map(groups.map(g=>[g.key,new Map()]))
  const approved = applicationGroups(products)
  const items = products.map(p=>{
    const key=p.type+':'+p.id
    const href=p.href
    const stored=saved.rows[key]
    const row=stored?.href===href ? stored : undefined
    const primary=p.parentCategorySlug
    const roots=rootsFor(p)
    const locked=[]
    const source=sector.get(primary)
    const visible=active(p) && !p.editorial?.noindex && !!source?.available &&
      (!p.categorySlug || source.choices.some(c=>c.slug===p.categorySlug))
    for (const root of roots) {
      locked.push(root)
      const child=sector.get(root)?.choices.find(c=>c.slug===p.categorySlug)
      if (child) locked.push(child.key,...(child.parent?[child.parent]:[]))
    }
    if (p.type==='forensic' && comparisonScope(p)) locked.push('microscopes')
    const mateo=p.type==='microscope' && p.id==='jopto8gur3t4' && p.categorySlug==='kinh-hien-vi-dao-nguoc' && p.model==='Mateo FL, Mateo TL'
    const digital=sector.get('microscopes').choices.find(c=>c.slug==='digital-microscopes')
    const defaults=mateo && digital ? [digital.key] : []
    const targets=(row?.targets ?? defaults).filter(k=>choices.has(k) && !locked.includes(k))
    if (mateo && digital && !targets.includes(digital.key)) views.microscopes.excludeDigital=p.id
    const allowed=new Set([...locked,...targets].map(k=>k.split(':')[0]))
    const inherited=approved.filter(g=>g.links.some(l=>l.href===href)).map(g=>g.anchor)
    if (!stored || row) {
      for (const g of matches.get(p)) {
        if (groupMap.get(g.key)?.sector===g.sector) inherited.push(g.key)
      }
    }
    const restricted=groups.filter(g=>g.builtin && !inherited.includes(g.key) &&
      ['ung-dung-huynh-quang','ung-dung-vi-phau-laser','ung-dung-giam-dinh-hinh-su'].includes(g.key)).map(g=>g.key)
    const apps=unique([...inherited.filter(k=>!row?.remove.includes(k)),...(row?.add||[])])
      .filter(k=>allowed.has(groupMap.get(k)?.sector) && !restricted.includes(k))
    for (const k of apps) {
      const g=groupMap.get(k)
      g.count++
      if (!visible || g.hidden) continue
      const original=approved.find(a=>a.anchor===k)?.links.find(l=>l.href===href)
      links.get(k).set(href,original || {href,name:p.name})
    }
    if (visible) for (const area of areas) {
      const locations=new Set()
      for (const t of targets) {
        if (t.split(':')[0]!==area.key) continue
        if (!locked.includes(area.key)) locations.add('all')
        const c=choices.get(t)
        if (c.parent && !locked.includes(c.parent)) locations.add(choices.get(c.parent).slug)
        if (!(mateo && t===digital?.key)) locations.add(c.slug)
      }
      if (locations.size) views[area.key].cards.push({href,name:p.name,brand:p.brand,model:p.model,
        image:p.imageUrl,slugs:[...locations]})
    }
    return {key,href,name:p.name,model:p.model,primary,visible,locked,targets,apps,defaults,inherited,restricted,
      custom:!!row,stale:!!stored && !row}
  })
  for (const g of groups) {
    const list=links.get(g.key)
    if (!list.size) continue
    const order=approved.find(a=>a.anchor===g.key)?.links.map(l=>l.href) || []
    const sorted=unique([...order,...list.keys()]).flatMap(href=>list.has(href)?[list.get(href)]:[])
    views[g.sector].groups.push({anchor:g.key,label:g.label,links:sorted})
  }
  const revision=digest({saved,items,areas,groups})
  const known=new Set(items.filter(i=>!i.stale).map(i=>i.key))
  const unresolved=Object.entries(saved.rows).filter(([key])=>!known.has(key))
    .map(([key,row])=>({key,href:row.href,targets:row.targets,groups:row.add}))
  return {saved,admin:{items,areas,groups,revision,unresolved},views}
}

export function updatePlacement({admin,saved}, input) {
  const fail = message=>({error:message,status:400})
  if (!input || input.revision!==admin.revision) return {status:409,error:'Dữ liệu đã thay đổi. Vui lòng tải lại trang.'}
  const next=structuredClone(saved)
  const {action,key}=input
  if (action==='discard') {
    if (!admin.unresolved.some(r=>r.key===key)) return fail('Liên kết không còn tồn tại.')
    delete next.rows[key]
    return {next}
  }
  if (action==='assign' || action==='reset') {
    const item=admin.items.find(i=>i.key===key)
    if (!item || (item.stale && action!=='reset')) return fail('Hồ sơ sản phẩm đã thay đổi. Vui lòng kiểm tra URL.')
    if (action==='reset') delete next.rows[key]
    else {
      const {targets,apps}=input
      const choices=byKey(admin.areas.filter(a=>a.available).flatMap(a=>a.choices))
      if (!strings(targets) || targets.some(t=>!choices.has(t) || item.locked.includes(t))) return fail('Danh mục không hợp lệ.')
      const allowed=new Set([...item.locked,...targets].map(t=>t.split(':')[0]))
      const groups=byKey(admin.groups)
      if (!strings(apps) || apps.some(k=>!allowed.has(groups.get(k)?.sector) || item.restricted.includes(k)))
        return fail('Nhóm ứng dụng không thuộc ngành đã chọn hoặc chưa được xác minh.')
      next.rows[key]={href:item.href,targets,add:apps.filter(k=>!item.inherited.includes(k)),remove:item.inherited.filter(k=>!apps.includes(k))}
    }
    return {next}
  }
  const group=next.groups.find(g=>g.key===key)
  if (action!=='create' && !group) return fail('Chỉ có thể sửa nhóm tự tạo.')
  if (action==='delete') {
    if (admin.groups.find(g=>g.key===key)?.count || Object.values(next.rows).some(row=>row.add.includes(key))) return fail('Cần gỡ sản phẩm khỏi nhóm trước khi xóa.')
    for (const row of Object.values(next.rows)) row.remove=row.remove.filter(k=>k!==key)
    next.groups=next.groups.filter(g=>g.key!==key)
  } else if (action==='toggle') group.hidden=!group.hidden
  else if (action==='create' || action==='rename') {
    const sector=action==='create'?input.sector:group.sector
    const label=typeof input.label==='string'?input.label.normalize('NFC').trim().replace(/\s+/gu,' '):''
    if (!admin.areas.some(a=>a.available && a.key===sector) || !label || label.length>100 || /[<>\p{C}]/u.test(label))
      return fail('Chọn ngành và nhập tên nhóm hợp lệ, tối đa 100 ký tự.')
    if (admin.groups.some(g=>g.sector===sector && (action==='create'||g.key!==key) &&
        g.label.localeCompare(label,'vi',{sensitivity:'accent'})===0)) return fail('Tên nhóm đã có trong ngành này.')
    if (action==='create') next.groups.push({key:'app-'+randomUUID(),sector,label,hidden:false})
    else group.label=label
  } else return fail('Thao tác không hợp lệ.')
  return {next}
}

// Only follow a rename initiated on the known record, never a new or reused ID.
export function syncPlacements(before, after, key, deleting) {
  const row=before.saved.rows[key]
  const old=before.admin.items.find(i=>i.key===key)
  const current=after.admin.items.find(i=>i.key===key)
  if (!old || old.stale) return
  const saved=structuredClone(before.saved)
  if (deleting && !current && row) delete saved.rows[key]
  else if (current && current.href!==old.href) {
    // Reviewed industry defaults are URL-bound. Freeze their active memberships
    // on a verified rename, without bypassing restrictions on Leica groups.
    const reviewed=old.apps.filter(k=>industryGroups.some(g=>g.key===k))
    if (!row && !reviewed.length) return
    const prior=row || {targets:old.targets,add:[],remove:[]}
    saved.rows[key]={...prior,href:current.href,add:unique([...prior.add,...reviewed])}
  } else return
  return saved
}

export function placementUsesCategory(saved, sector, id) {
  const roots=sector==='equipment' ? ['equipment','histology'] : [sector]
  return Object.values(saved?.rows || {}).some(row=>roots.some(root=>row.targets.includes(root+':'+id)))
}
