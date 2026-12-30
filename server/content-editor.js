import { createHash } from 'node:crypto'
import { isDeepStrictEqual } from 'node:util'

const anapath = 'https://vitro.bio/en/pathological-anatomy-anapath-software/'

export const initialSolutions = [
  {
    image: 'https://vitro.bio/wp-content/uploads/2026/05/anticuerpos.webp',
    title: 'Các nhóm kháng thể',
    description: 'Danh mục kháng thể và thuốc thử hóa mô miễn dịch được Vitro giới thiệu.',
    to: '/khang-the',
    label: 'Xem kháng thể Ecolink',
  },
  {
    image: 'https://vitro.bio/wp-content/uploads/2026/05/vitrostainer-1.webp',
    title: 'VitroStainer',
    description: 'Thiết bị tự động hóa quy trình nhuộm và lai tại phòng xét nghiệm.',
    to: '/giai-phau-benh/immunohistochemistry',
    label: 'Xem thiết bị',
  },
  {
    image: 'https://vitro.bio/wp-content/uploads/2026/05/anapath.webp',
    title: 'Anapath',
    description: 'Phần mềm quản lý quy trình giải phẫu bệnh được Vitro giới thiệu.',
    to: anapath,
    label: 'Tìm hiểu tại Vitro',
  },
]
export const initialSlides=[
  {label:'Huron VX504 Digital Slide Scanner',image:'/assetsFull/VX504.webp'},
  {label:'Huron HT540',image:'/assetsFull/HT540.webp'}
]
const strings=['seoName','seoTitle','seoDescription','model','brand','origin','shortDescription','description','specs','histologyNote','manufacturerUrl','pdfUrl','imageUrl']
const text=(s,max=20000)=>typeof s==='string' && s.length<=max && !s.includes('\0')
const filled=(v,max)=>text(v,max)&&!!v.trim()
const allowed=(v,fields)=>!!v && typeof v==='object' && !Array.isArray(v) && Object.keys(v).every(k=>fields.includes(k))
const list=(v,n,ok,min=0)=>Array.isArray(v)&&v.length>=min&&v.length<=n&&v.every(x=>ok(x))
const pair=v=>list(v,2,x=>filled(x),2)
const https=v=>{
  try{return /^https:\/\/[^\s\\]+$/i.test(v)&&!new URL(v).username&&!new URL(v).password}catch{return false}
}
const local=v=>/^\/(?!\/)/.test(v)&&!/[\\\s]/.test(v)&&!/(?:\/\.|%2e|%5c|%2f)/i.test(v)
const media=v=>filled(v,2048)&&local(v)&&/^\/(uploads|images|webp|assetsFull)\/.+\.(png|jpe?g|webp|gif|avif|svg)(\?[^#]*)?$/i.test(v)
const doc=v=>!v||https(v)||(local(v)&&/^\/(uploads|documents|pdf)\/.+\.pdf$/i.test(v))
export function validGuide(g,links){
  if(g===null)return true
  if(!allowed(g,['category','manufacturer','mobileContact','inlineContact','includeSku','facts','specs','sections']) ||
    !['mobileContact','inlineContact','includeSku'].every(k=>g[k]===undefined||typeof g[k]==='boolean') ||
    g.includeSku || !text(g.category)||!text(g.manufacturer)||!list(g.facts,80,pair)||!list(g.specs,250,pair))return false
  const ids=new Set()
  function block(b){
    return allowed(b,['heading','text','table','columns','rows','links']) &&
      (b.heading===undefined||text(b.heading))&&(b.text===undefined||text(b.text))&&
      (b.table===undefined||b.table==='specs'&&g.specs.length>0)&&
      ((b.rows===undefined&&b.columns===undefined)||pair(b.columns)&&list(b.rows,250,pair,1))&&
      (b.links===undefined||list(b.links,80,x=>pair(x)&&local(x[0])&&links.has(x[0].split(/[?#]/)[0])))&&
      !!(b.heading?.trim()||b.text?.trim()||b.table||b.rows||b.links?.length)
  }
  return list(g.sections,80,s=>{
    if(!allowed(s,['id','title','blocks'])||!filled(s.title,500)||!filled(s.id,100)||!/^[a-z][a-z0-9-]*$/.test(s.id)||ids.has(s.id))return false
    ids.add(s.id)
    return list(s.blocks,120,block,1)
  },1)&&(!g.mobileContact||ids.has('bao-gia'))
}
export function validChanges(key,c,links,exists=()=>true){
  const image=v=>media(v)&&exists(v)
  if(key==='vitro')return allowed(c,['solutions'])&&list(c.solutions,24,x=>
    allowed(x,['image','title','description','label','to'])&&filled(x.title,250)&&filled(x.description)&&
    filled(x.label,250)&&filled(x.image,2048)&&(https(x.image)||image(x.image))&&
    filled(x.to,2048)&&(https(x.to)||local(x.to)),1)
  if(key==='home')return allowed(c,['slides'])&&list(c.slides,24,x=>allowed(x,['label','image'])&&filled(x.label,300)&&image(x.image),1)
  if(!allowed(c,[...strings,'productName','guide','imageUrls','installationPhotos','faqs','highlights','imageAlt','ogImage','suppressFaq','panel']))return false
  return Object.entries(c).every(([k,v])=>{
    switch(k){
      case 'panel':return allowed(v,['title','original','description','names','pdf','cover','icon','slug']) &&
        filled(v.title,200)&&filled(v.original,200)&&filled(v.description)&&list(v.names,2000,x=>filled(x,500))&&
        text(v.pdf,2000)&&(!v.names.length&&!v.pdf||/^https:\/\/vitro\.bio\//.test(v.pdf)&&https(v.pdf))&&[v.cover,v.icon].every(x=>image(x)||text(x,2048)&&https(x))
      case 'productName':return filled(v,400)
      case 'guide':return validGuide(v,links)
      case 'imageUrl':return image(v)
      case 'ogImage':return v===''||image(v)
      case 'imageUrls':return list(v,80,image)
      case 'installationPhotos':return list(v,100,x=>allowed(x,['url','caption'])&&image(x.url)&&text(x.caption,1000))
      case 'pdfUrl':return text(v,2048)&&doc(v)
      case 'manufacturerUrl':return text(v,2048)&&(!v||https(v))
      case 'suppressFaq':return typeof v==='boolean'
      case 'faqs':return list(v,20,x=>allowed(x,['question','answer','enabled','sourceUrl'])&&filled(x.question,240)&&filled(x.answer,4000)&&typeof x.enabled==='boolean'&&(x.sourceUrl===undefined||text(x.sourceUrl,1000)&&(!x.sourceUrl||https(x.sourceUrl))))
      case 'highlights':return list(v,30,x=>filled(x,2000))
      default:return text(v,60000)
    }
  })
}
const id=p=>p.type+':'+p.id
const edit='/api/admin/product-content'
export function editorRoutes(app,{content,requireAdminApi,allSeoProducts,publicProductDetail,antibodyPanelPath,urls,exists}){
  app.get('/api/public/product-solutions',(_req,res)=>res.set('Cache-Control','no-cache').json(content.load()?.solutions??initialSolutions))
  app.get('/api/public/product-slides',(_req,res)=>res.set('Cache-Control','no-cache').json(content.load()?.slides??initialSlides))
  function handle(req,res){
    res.set('Cache-Control','private, no-store')
    const db=content.load()
    if(!db)return res.status(503).json({error:'Chưa chuyển dữ liệu sản phẩm sang Admin.'})
    const writing=req.method==='PUT'
    const key=writing?req.body?.key:req.query.key
    const all=allSeoProducts()
    if(!writing&&!key)return res.json([{key:'home',label:'Ảnh sản phẩm trên trang chủ',href:'/'},{key:'vitro',label:'Sản phẩm và giải pháp Vitro',href:'/khang-the/khang-the-vitro'},...all.map(p=>({
      key:id(p),label:[p.name,p.model,p.status==='active'?'':'(đang ẩn)'].filter(Boolean).join(' · '),
      href:antibodyPanelPath(p)||p.canonicalPath
    }))])
    const p=all.find(x=>id(x)===key)
    if(!p&&key!=='home'&&key!=='vitro')return res.status(404).json({error:'Không tìm thấy hồ sơ.'})
    const item=p&&publicProductDetail(p)
    const fields=p?{
      ...Object.fromEntries(strings.map(k=>[k,item[k]??''])),
      productName:item.name,
      panel:db.panels.find(panel=>antibodyPanelPath(p)?.endsWith('/'+panel.slug)),
      imageAlt:item.editorial?.imageAlt??'',ogImage:item.editorial?.ogImage??'',
      suppressFaq:!!item.editorial?.suppressFaq,
      imageUrls:item.imageUrls??[],installationPhotos:(item.installationPhotos??[]).map(x=>typeof x==='string'?{url:x,caption:''}:{url:x.url,caption:x.caption??''}),
      highlights:item.highlights??[],guide:item.guide??null,
      faqs:[...item.faqs,...(p.faqs??[]).filter(f=>f.enabled===false)]
    }:key==='vitro'?{solutions:db.solutions}:{slides:db.slides}
    const revision=createHash('sha256').update(JSON.stringify([p,db.rows[key],fields])).digest('hex')
    if(!writing)return res.json({key,revision,fields})
    if(req.body.revision!==revision)return res.status(409).json({error:'Hồ sơ đã thay đổi. Hãy tải lại trước khi lưu.'})
    const c=req.body.changes
    if((c?.panel&&(!fields.panel||fields.panel.slug!==c.panel.slug))||!validChanges(key,c,c?.guide?new Set(urls()):new Set(),exists))return res.status(400).json({error:'Kiểm tra các ô trống, ảnh, liên kết nội bộ, nguồn HTTPS và bảng thông số. Mỗi mục cần có mã riêng. Giữ mục bao-gia nếu có nút báo giá.'})
    const changes=Object.fromEntries(Object.entries(c).filter(([k,v])=>!isDeepStrictEqual(fields[k],v)))
    if(p){
      if(changes.productName){
        changes[p.type==='product'?'title':'name']=changes.productName.trim()
        delete changes.productName
      }
      if(changes.guide===null)Object.assign(changes,{description:c.description??fields.description,specs:c.specs??fields.specs})
      if(changes.faqs&&!changes.faqs.length)changes.suppressFaq=true
      for(const k of ['imageAlt','ogImage','suppressFaq'])if(k in changes){
        changes.editorial={...(changes.editorial||item.editorial),[k]:changes[k]}
        delete changes[k]
      }
    }
    if(Object.keys(changes).length){
      content.save(key,changes)
      if(p){
        const saved=allSeoProducts().find(x=>id(x)===key)
        if(!saved||saved.canonicalPath!==p.canonicalPath||antibodyPanelPath(saved)!==antibodyPanelPath(p)){
          return res.status(409).json({error:'Thay đổi này làm đổi đường dẫn. Hồ sơ chưa được lưu.'})
        }
      }
    }
    return res.json({saved:true})
  }
  app.get(edit,requireAdminApi,handle)
  app.put(edit,requireAdminApi,handle)
}
