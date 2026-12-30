import { useEffect, useState, type ReactNode } from 'react'
import { apiUploadNewsPdf } from '../../services/newsService'
import { apiUrl } from '../../lib/apiClient'
import { apiUploadProductImage } from '../../lib/productsApi'
import type { Guide } from '../../lib/ProductGuide'
import css from './ProductContentPage.module.css'

type Entry={key:string;label:string;href:string}
type Fields={
  productName:string;seoName:string;seoTitle:string;seoDescription:string;brand:string;model:string;origin:string
  shortDescription:string;description:string;specs:string;histologyNote:string;manufacturerUrl:string;pdfUrl:string
  imageUrl:string;imageAlt:string;ogImage:string;imageUrls:string[]
  installationPhotos:{url:string;caption:string}[];highlights:string[]
  faqs:{question:string;answer:string;sourceUrl?:string;enabled:boolean}[];suppressFaq:boolean
  solutions?:{image:string;title:string;description:string;label:string;to:string}[]
  panel?:{title:string;original:string;description:string;pdf:string;cover:string;icon:string;names:string[]}
  guide:Guide|null; slides?:{label:string;image:string}[]
}
type Edit={key:string;revision:string;fields:Fields}
type Pair=[string,string]
const endpoint=apiUrl('/api/admin/product-content')
const errorText=(e:unknown)=>e instanceof Error?e.message:'Không thể kết nối.'
async function request(query='',body?:unknown){
  const response=await fetch(endpoint+query,{credentials:'include',cache:'no-store',
    ...(body?{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})})
  const result=await response.json()
  if(!response.ok)throw Error(result.error||'Không thể tải nội dung sản phẩm.')
  return result
}
function field(label:string,value:string,change:(s:string)=>void,rows=1){
  return <label>{label}{rows>1?<textarea rows={rows} value={value} onChange={e=>change(e.target.value)}/>:
    <input value={value} onChange={e=>change(e.target.value)}/>}</label>
}
function repeat<T>(items:T[],set:(v:T[])=>void,render:(v:T,update:(item:T)=>void,i:number)=>ReactNode,
  add:string,blank:()=>T){
  return <>{items.map((item,i)=>{
    const move=(by:number)=>{const next=[...items];next.splice(i,1);next.splice(i+by,0,item);set(next)}
    return <div className={css.row} key={i}>
      <div className={css.tools}><b>{i+1}</b>
        <button disabled={!i} aria-label="Chuyển lên" onClick={()=>move(-1)}>↑</button>
        <button disabled={i===items.length-1} aria-label="Chuyển xuống" onClick={()=>move(1)}>↓</button>
        <button onClick={()=>set(items.filter((_,j)=>j!==i))}>Bỏ khỏi danh sách</button>
      </div>
      {render(item,v=>set(items.map((x,j)=>j===i?v:x)),i)}
    </div>
  })}<button onClick={()=>set([...items,blank()])}>+ {add}</button></>
}
function pairRow(pair:Pair,set:(v:Pair)=>void,links=false){
  return <div className={css.grid}>
    {field(links?'Đường dẫn nội bộ':'Tên',pair[0],v=>set([v,pair[1]]))}
    {field(links?'Văn bản liên kết':'Nội dung',pair[1],v=>set([pair[0],v]),2)}
  </div>
}
const pairs=(items:Pair[],set:(v:Pair[])=>void,links=false)=>repeat<Pair>(items,set,(p,update)=>pairRow(p,update,links),links?'Thêm liên kết':'Thêm dòng',()=>['',''])
function guideForm(g:Guide,set:(v:Guide)=>void){
  return <>
    <div className={css.grid}>
      {field('Nhà sản xuất',g.manufacturer,v=>set({...g,manufacturer:v}))}
      {field('Tên nhóm thiết bị',g.category,v=>set({...g,category:v}))}
    </div>
    <details><summary>Thông tin nổi bật ({g.facts.length})</summary>{pairs(g.facts,v=>set({...g,facts:v}))}</details>
    <details><summary>Bảng thông số kỹ thuật ({g.specs.length})</summary>{pairs(g.specs,v=>set({...g,specs:v}))}</details>
    <h3>Mục lục và nội dung chi tiết</h3>
    {repeat(g.sections,v=>set({...g,sections:v}),(s,update)=><details>
      <summary>{s.title||'Mục mới'}</summary>
      {field('Tiêu đề mục',s.title,title=>update({...s,title}))}
      <small>Liên kết đến mục này là #{s.id}</small>
      {repeat(s.blocks,blocks=>update({...s,blocks}),(b,edit)=><>
        {field('Tiêu đề phụ',b.heading||'',heading=>edit({...b,heading}))}
        {field('Đoạn văn',b.text||'',text=>edit({...b,text}),5)}
        <label><input type="checkbox" checked={!!b.table} onChange={e=>edit({...b,table:e.target.checked?'specs':undefined})}/> Hiển thị bảng thông số kỹ thuật</label>
        {b.columns&&b.rows?<><h4>Tiêu đề hai cột</h4>{pairRow(b.columns,columns=>edit({...b,columns}))}
          {pairs(b.rows,rows=>edit({...b,rows}))}
          <button onClick={()=>edit({...b,columns:undefined,rows:undefined})}>Bỏ bảng phụ</button>
        </>:<button onClick={()=>edit({...b,columns:['Hạng mục','Chi tiết'],rows:[['','']]})}>+ Thêm bảng phụ</button>}
        {pairs(b.links||[],links=>edit({...b,links}),true)}
      </>,'Thêm đoạn',()=>({text:''}))}
    </details>,'Thêm mục',()=>({id:'muc-'+Date.now(),title:'',blocks:[{text:''}]}))}
  </>
}

export default function ProductContentPage(){
  const [items,setItems]=useState<Entry[]>([])
  const [base,setBase]=useState<Edit>()
  const [draft,setDraft]=useState<Fields>()
  const [busy,setBusy]=useState(false)
  const [message,notify]=useState('')
  const entry=items.find(x=>x.key===base?.key)
  const dirty=JSON.stringify(base?.fields)!==JSON.stringify(draft)
  useEffect(()=>{request().then(setItems).catch(e=>notify(errorText(e)))},[])
  useEffect(()=>{
    if(!dirty)return
    const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue=true}
    window.addEventListener('beforeunload',warn)
    return ()=>window.removeEventListener('beforeunload',warn)
  },[dirty])
  async function open(key:string,write=false){
    if(!key||(!write&&dirty&&!confirm('Bỏ các thay đổi chưa lưu?')))return
    setBusy(true);notify('')
    try{
      if(write&&base&&draft){
        const changes=Object.fromEntries(Object.entries(draft).filter(([k,v])=>JSON.stringify(v)!==JSON.stringify(base.fields[k as keyof Fields])))
        if(changes.guide===null)Object.assign(changes,{description:draft.description,specs:draft.specs})
        await request('',{key,revision:base.revision,changes})
        notify('Đã lưu nội dung.')
      }
      const next:Edit=await request('?key='+encodeURIComponent(key))
      setBase(next);setDraft(next.fields)
    }catch(e){notify(errorText(e))}finally{setBusy(false)}
  }
  function photo(label:string,url:string,change:(v:string)=>void){
    return <div className={css.photo}>
      {url&&<img src={url} alt={label} loading="lazy"/>}
      {field(label,url,change)}
      <label>Chọn ảnh từ máy tính<input type="file" accept="image/png,image/webp,image/jpeg,image/gif,image/avif" onChange={async e=>{
        const file=e.target.files?.[0];e.target.value=''
        if(!file)return
        setBusy(true);notify('Đang tải ảnh…')
        try{change(await apiUploadProductImage(file));notify('Đã tải ảnh. Bấm Lưu để cập nhật website.')}
        catch(err){notify(errorText(err))}finally{setBusy(false)}
      }}/></label>
    </div>
  }
  const d=draft
  const update=(v:Partial<Fields>)=>{setDraft({...d!,...v});notify('')}
  function input(k:keyof Fields,label:string,lines=1){
    return field(label,String(d?.[k]??''),v=>update({[k]:v}),lines)
  }
  const panel=d?.panel
  return <div className={css.page}>
    <h1>Nội dung sản phẩm</h1>
    <p>Chọn hồ sơ để sửa nội dung đang hiển thị. Đường dẫn sản phẩm được giữ nguyên. Bỏ ảnh khỏi danh sách vẫn giữ tệp gốc trong thư viện.</p>
    <fieldset disabled={busy}>
      <label>Chọn sản phẩm hoặc ảnh trang chủ<select value={entry?.key||''} onChange={e=>open(e.target.value)}>
        <option value="" disabled>Chọn hồ sơ…</option>
        {items.map(x=><option key={x.key} value={x.key}>{x.label}</option>)}
      </select></label>
      {entry&&d&&<>
        <a href={entry.href} target="_blank" rel="noreferrer">{entry.href}</a>
        {d.solutions?repeat(d.solutions,solutions=>update({solutions}),(x,edit)=><>
          {field('Tiêu đề',x.title,title=>edit({...x,title}))}
          {field('Mô tả',x.description,description=>edit({...x,description}),3)}
          {field('Nhãn liên kết',x.label,label=>edit({...x,label}))}
          {field('Đường dẫn',x.to,to=>edit({...x,to}))}
          {photo('Ảnh giải pháp',x.image,image=>edit({...x,image}))}
        </>,'Thêm giải pháp',()=>({title:'',description:'',label:'',to:'',image:''})):d.slides?repeat(d.slides,slides=>update({slides}),(x,edit)=><>
          {field('Tên ảnh',x.label,label=>edit({...x,label}))}
          {photo('Ảnh trình chiếu',x.image,image=>edit({...x,image}))}
        </>,'Thêm ảnh trang chủ',()=>({label:'',image:''})):<>
          {panel&&<details open><summary>Trang nhóm kháng thể Vitro</summary>
            {field('Tên nhóm và H1',panel.title,title=>update({panel:{...panel,title}}))}
            {field('Tên gốc',panel.original,original=>update({panel:{...panel,original}}))}
            {field('Mô tả nhóm',panel.description,description=>update({panel:{...panel,description}}),3)}
            {field('PDF từ hãng',panel.pdf,pdf=>update({panel:{...panel,pdf}}))}
            {field('Danh sách kháng thể, mỗi tên một dòng',panel.names.join('\n'),v=>update({panel:{...panel,names:v?v.split('\n'):[]}}),8)}
            {photo('Ảnh nhóm',panel.cover,cover=>update({panel:{...panel,cover}}))}
            {photo('Biểu tượng nhóm',panel.icon,icon=>update({panel:{...panel,icon}}))}
          </details>}
          <details open><summary>Ảnh đại diện, ảnh phụ và ảnh lắp đặt</summary>
            {photo('Ảnh đại diện',d.imageUrl,imageUrl=>update({imageUrl}))}
            {input('imageAlt','Mô tả ảnh')}
            <h3>Ảnh phụ</h3>
            {repeat(d.imageUrls,imageUrls=>update({imageUrls}),(x,edit)=>photo('Ảnh phụ',x,edit),'Thêm ảnh phụ',()=>'')}
            <h3>Hình ảnh lắp đặt thực tế</h3>
            {repeat(d.installationPhotos,installationPhotos=>update({installationPhotos}),(x,edit)=><>
              {photo('Ảnh lắp đặt',x.url,url=>edit({...x,url}))}
              {field('Chú thích',x.caption,caption=>edit({...x,caption}),2)}
            </>,'Thêm ảnh lắp đặt',()=>({url:'',caption:''}))}
          </details>
          <details><summary>Giới thiệu và tài liệu</summary>
            {input('productName','Tên sản phẩm')}
            <div className={css.grid}>{input('model','Model')}{input('brand','Thương hiệu')}{input('origin','Xuất xứ')}</div>
            {input('shortDescription','Mô tả ngắn',4)}
            {input('histologyNote','Ghi chú ứng dụng giám định vi thể',3)}
            {input('manufacturerUrl','Website hãng (HTTPS)')}{input('pdfUrl','Tài liệu kỹ thuật')}
            <label>Chọn tài liệu PDF từ máy tính<input type="file" accept="application/pdf" onChange={async e=>{
              const file=e.target.files?.[0];e.target.value=''
              if(!file)return
              setBusy(true)
              try{update({pdfUrl:await apiUploadNewsPdf(file)});notify('Đã tải PDF. Bấm Lưu để cập nhật website.')}
              catch(err){notify(errorText(err))}finally{setBusy(false)}
            }}/></label>
            <h3>Điểm nổi bật</h3>
            {repeat(d.highlights,highlights=>update({highlights}),(x,edit)=>field('Nội dung',x,edit,2),'Thêm điểm nổi bật',()=>'')}
          </details>
          <details><summary>Nội dung chi tiết và thông số</summary>
            {d.guide?<>{guideForm(d.guide,guide=>update({guide}))}
              <button onClick={()=>{if(confirm('Chuyển sang văn bản thường? Khi lưu, bố cục có mục lục sẽ được thay bằng mô tả và thông số bên dưới.'))update({guide:null,description:d.description,specs:d.specs})}}>Chuyển sang văn bản thường</button></>:<>
              {input('description','Mô tả',9)}{input('specs','Thông số',6)}
              <button onClick={()=>update({guide:{category:'',manufacturer:d.brand,facts:[],specs:[],sections:[{id:'tong-quan',title:'Tổng quan',blocks:[{text:d.description}] }]}})}>Tạo mục lục và bảng thông số</button>
            </>}
          </details>
          <details><summary>Tiêu đề và SEO</summary>
            {input('seoName','Tiêu đề H1')}{input('seoTitle','Tiêu đề SEO')}{input('seoDescription','Mô tả SEO',4)}
            {photo('Ảnh chia sẻ',d.ogImage,ogImage=>update({ogImage}))}
          </details>
          <details><summary>Câu hỏi thường gặp ({d.faqs.length})</summary>
            <label><input type="checkbox" checked={d.suppressFaq} onChange={e=>update({suppressFaq:e.target.checked})}/> Ẩn toàn bộ câu hỏi</label>
            {repeat<Fields['faqs'][number]>(d.faqs,faqs=>update({faqs}),(x,edit)=><>
              {field('Câu hỏi',x.question,question=>edit({...x,question}),2)}
              {field('Trả lời',x.answer,answer=>edit({...x,answer}),5)}
              {field('Nguồn HTTPS',x.sourceUrl||'',sourceUrl=>edit({...x,sourceUrl}))}
              <label><input type="checkbox" checked={x.enabled} onChange={e=>edit({...x,enabled:e.target.checked})}/> Hiển thị</label>
            </>,'Thêm câu hỏi',()=>({question:'',answer:'',enabled:true}))}
          </details>
        </>}
      </>}
      <div className={css.footer}>
        <span role="status">{message||(busy?'Đang xử lý…':dirty?'Có thay đổi chưa lưu':'')}</span>
        {entry&&<><button onClick={()=>open(entry.key)}>Tải lại</button>
          <button className={css.save} disabled={!dirty} onClick={()=>open(entry.key,true)}>Lưu nội dung</button></>}
      </div>
    </fieldset>
  </div>
}
