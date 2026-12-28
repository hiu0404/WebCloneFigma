import { useState } from 'react'
import type { BuyingGuide } from '../../data/category-buying-guides.js'
import { apiUrl } from '../../lib/apiClient'
import styles from './AdminPages.module.css'

type Entry = {route:string; revision:string; guide:BuyingGuide | null}
const lines = (s:string) => s.split('\n').map(t=>t.trim()).filter(Boolean)
const fields = ['Tiêu đề phần tư vấn','Giới thiệu','Tiêu chí, mỗi đoạn một dòng','Câu hỏi | Trả lời, mỗi cặp một dòng','Tên liên kết | Đường dẫn nội bộ hoặc URL nguồn HTTPS, mỗi cặp một dòng']
function draft(g:BuyingGuide | null){
  return [g?.heading || '', g?.intro || '', g?.points?.join('\n') || '',
    g?.faqs?.map(f=>f.question+' | '+f.answer).join('\n') || '',
    g?.links.map(l=>l.label+' | '+l.href).join('\n') || 'Liên hệ tư vấn | /lien-he']
}

export function GuideManager(){
  const [entries,setEntries]=useState<Entry[]>([])
  const [index,select]=useState(0)
  const [values,edit]=useState(draft(null))
  const [message,notify]=useState('')
  const [busy,lock]=useState(false)
  const entry=entries[index]
  const [heading,intro,points,faq,links]=values
  const pairs=(v:string)=>lines(v).map(t=>t.split('|').map(p=>p.trim()))
  const invalid=!heading.trim() || !intro.trim() || [...pairs(faq),...pairs(links)].some(p=>p.length!==2||p.some(t=>!t))
    || pairs(links).some(([,href])=>!/^((\/[^/])|https:\/\/)/.test(href) || href===entry?.route)
  const guide={heading,intro,points:lines(points),faqs:pairs(faq).map(([question,answer])=>({question,answer})),
    links:pairs(links).map(([label,href])=>({label,href}))}
  async function request(save=false){
    lock(true)
    try {
      const response=await fetch(apiUrl('/api/admin/guides'),{credentials:'include',
        ...(save?{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({...entry,guide})}:{})})
      const result=await response.json()
      if(!response.ok)throw Error(result.error || 'Không thể đọc danh mục')
      if(save){
        setEntries(entries.map((e,i)=>i===index?result:e))
        edit(draft(result.guide))
        notify('Đã lưu nội dung danh mục')
      }else{
        setEntries(result)
        select(0)
        edit(draft(result[0]?.guide))
        notify('')
      }
    }catch(e){notify(e instanceof Error?e.message:'Không thể kết nối')}
    finally{lock(false)}
  }
  return <section className={styles.panel}>
    <div className={styles.panelHeader}><h2 className={styles.panelTitle}>Hướng dẫn chọn sản phẩm và FAQ</h2>
      <button type="button" className={styles.secondaryButton} disabled={busy} onClick={()=>request()}>{entry?'Tải lại nội dung':'Mở trình biên tập'}</button></div>
    <p role="status">{message}</p>
    {entry && <div className={styles.panelBody}>
      <select aria-label="Danh mục cần biên tập" className={styles.input} disabled={busy} value={index} onChange={e=>{
        const n=Number(e.target.value)
        if(JSON.stringify(values)!==JSON.stringify(draft(entry.guide))&&!window.confirm('Bỏ thay đổi chưa lưu?'))return
        select(n);edit(draft(entries[n].guide));notify('')
      }}>{entries.map((e,i)=><option value={i} key={e.route}>{e.route}</option>)}</select>
      {fields.map((field,i)=><label className={styles.field} key={field}>{field}
        <textarea disabled={busy} className={styles.textarea} rows={i<2?2:5} value={values[i]} onChange={e=>{edit(values.map((v,j)=>i===j?e.target.value:v));notify('')}}/></label>)}
      <h3>Xem trước phần biên tập</h3>
      <h4>{heading}</h4><p>{intro}</p>
      {guide.points.map((p,i)=><p key={i}>{p}</p>)}
      {guide.faqs.map((f,i)=><details key={i}><summary>{f.question}</summary>{f.answer}</details>)}
      {guide.links.map((l,i)=><p key={i} style={{overflowWrap:'anywhere'}}>{l.label} — {l.href}</p>)}
      {invalid && <p>Nhập đủ tiêu đề, giới thiệu và kiểm tra các cặp dữ liệu phân cách bằng dấu |.</p>}
      <button className={styles.button} type="button" disabled={invalid||busy} onClick={()=>request(true)}>Lưu hướng dẫn danh mục</button>
    </div>}
  </section>
}
