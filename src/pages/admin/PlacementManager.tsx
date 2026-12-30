import { useEffect, useState } from 'react'
import { apiUrl } from '../../lib/apiClient'
import styles from './PlacementManager.module.css'

type Choice = {key:string; label:string; parent?:string}
type Industry = Choice & {choices:Choice[]; available:boolean}
type Group = Choice & {sector:string; builtin?:boolean; hidden?:boolean; count:number}
type Assignment = {targets:string[]; apps:string[]}
type Item = Assignment & {
  key:string; href:string; name:string; model?:string; locked:string[]; primary:string
  visible:boolean; custom:boolean; stale:boolean; restricted:string[]
}
type Catalog = {unresolved:{key:string;href:string;targets:string[];groups:string[]}[]; areas:Industry[]; items:Item[]; groups:Group[]; revision:string}
const endpoint = '/api/admin/placements'
const fold = (s:string)=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/đ/g,'d').replace(/[^a-z0-9]/g,'')
const change = (list:string[],key:string)=>list.includes(key)?list.filter(k=>k!==key):[...list,key]
const includesArea = (keys:string[],area:string)=>keys.some(k=>k.split(':')[0]===area)

export default function PlacementManager() {
  const [data,setData]=useState<Catalog>()
  const [selected,select]=useState('')
  const [sector,choose]=useState('')
  const [query,search]=useState('')
  const [draft,edit]=useState<Assignment>()
  const [message,notify]=useState('')
  const [busy,lock]=useState(false)
  const [label,nameGroup]=useState('')
  const [editing,rename]=useState('')
  const [tab,open]=useState<'product'|'groups'>('product')
  useEffect(()=>{
    const abort=new AbortController()
    fetch(apiUrl(endpoint),{credentials:'include',signal:abort.signal})
      .then(async r=>{if(!r.ok) throw Error(); return r.json()})
      .then(setData)
      .catch(()=>{if(!abort.signal.aborted)notify('Không thể tải dữ liệu. Vui lòng kiểm tra phiên đăng nhập rồi tải lại trang.')})
    return ()=>abort.abort()
  },[])
  const dirty=!!draft || !!label
  useEffect(()=>{
    if(!dirty) return
    const guard=(event:BeforeUnloadEvent)=>{event.preventDefault();event.returnValue=true}
    window.addEventListener('beforeunload',guard)
    return ()=>window.removeEventListener('beforeunload',guard)
  },[dirty])
  function leave(){
    if(dirty && !window.confirm('Bỏ thay đổi chưa lưu?')) return false
    edit(undefined);nameGroup('');rename('');notify('')
    return true
  }
  async function save(action:string,key?:string,options:object={}){
    lock(true);notify('Đang lưu…')
    try {
      const r=await fetch(apiUrl(endpoint),{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({revision:data?.revision,action,key,...options})})
      const next=await r.json()
      if(!r.ok) throw Error(next.error || 'Không lưu được. Vui lòng kiểm tra phiên đăng nhập.')
      setData(next); edit(undefined); nameGroup('');rename('')
      notify(action==='reset'?'Đã khôi phục phân loại mặc định.':'Đã lưu thay đổi.')
    } catch (e) {notify(e instanceof Error?e.message:'Không thể lưu thay đổi.')}
    finally {lock(false)}
  }
  if(!data) return <p role="status">{message || 'Đang tải danh mục…'}</p>
  const {areas,groups,items}=data
  const results=items.filter(p=>fold([p.name,p.model,p.href].join(' ')).includes(fold(query)))
  const item=items.find(p=>p.key===selected)
  const area=areas.find(a=>a.key===(sector || item?.primary)) || areas[0]
  const values=draft || item
  const assigned=[...(item?.locked || []),...(values?.targets || [])]
  const enabled=includesArea(assigned,area.key)
  const local=groups.filter(g=>g.sector===area.key)
  const productTab=tab==='product'

  function toggleTarget(k:string){
    if(!item || !values) return
    notify('')
    const targets=change(values.targets,k)
    const apps=includesArea([...item.locked,...targets],area.key)
      ? values.apps : values.apps.filter(id=>!local.some(g=>g.key===id))
    if(apps.length!==values.apps.length && !window.confirm('Gỡ cả nhóm ứng dụng đã chọn trong ngành này?')) return
    edit({targets,apps})
  }

  return <section className={styles.shell}>
    <header>
      <h2>Phân loại sản phẩm</h2>
      <p>Mỗi sản phẩm dùng chung một hồ sơ và đường dẫn ở tất cả các ngành. Các vị trí gốc được giữ nguyên.</p>
    </header>
    <fieldset disabled={busy}>
      {!!data.unresolved.length && <details className={styles.box}>
        <summary>Cần đối chiếu {data.unresolved.length} liên kết cũ</summary>
        <p>Hồ sơ đã bị xóa hoặc đổi URL. Kiểm tra thông tin trước khi gỡ phân loại cũ.</p>
        {data.unresolved.map(row=><div key={row.key} className={styles.group}>
          <strong>{row.key} · {row.href}</strong>
          <span>{row.targets.join(', ')} {row.groups.map(k=>groups.find(g=>g.key===k)?.label || k).join(', ')}</span>
          <button disabled={dirty} onClick={()=>{if(window.confirm('Gỡ các phân loại cũ của '+row.href+'?'))save('discard',row.key)}}>Gỡ liên kết cũ</button>
        </div>)}
      </details>}
      <div className={styles.row}>
        <button aria-pressed={productTab} onClick={()=>{if(!productTab && leave())open('product')}}>Gán danh mục</button>
        <button aria-pressed={!productTab} onClick={()=>{if(productTab && leave())open('groups')}}>Quản lý nhóm ứng dụng</button>
      </div>
      {productTab && <div className={styles.box}>
        <label>Tìm theo tên, model hoặc URL
          <input type="search" value={query} onChange={e=>search(e.target.value)} placeholder="Ví dụ B-PRO450"/>
        </label>
        <label>Chọn sản phẩm ({results.length}/{items.length})
          <select value={selected} onChange={e=>{if(leave()){select(e.target.value);choose('')}}}>
            <option value="">Chọn hồ sơ cần phân loại</option>
            {item && !results.includes(item) && <option value={item.key}>{item.name}</option>}
            {results.map(p=><option key={p.key} value={p.key}>{p.name}{p.model && !fold(p.name).includes(fold(p.model))?' · '+p.model:''} {!p.visible && '(ẩn)'}</option>)}
          </select>
        </label>
        {!results.length && <p>Không tìm thấy sản phẩm phù hợp.</p>}
        {item && <div><strong>{item.name}</strong><br/>
          {item.visible?<a href={item.href} target="_blank" rel="noreferrer">{item.href}</a>:'Hồ sơ chưa hiển thị công khai.'}
          {item.stale && <p role="alert">URL đã thay đổi. Cần đối chiếu lại hồ sơ trước khi chỉnh sửa.</p>}
        </div>}
      </div>}
      {(!productTab || item) && <div className={styles.layout}>
        <div className={styles.industries} aria-label="Ngành">
          {areas.map(a=><button key={a.key} disabled={!a.available} aria-pressed={a===area}
            onClick={()=>{if(productTab || leave()) choose(a.key)}}>
            {a.label}
            {productTab && includesArea(assigned,a.key) && <span aria-label="Đã chọn"> ✓</span>}
          </button>)}
        </div>
        <div className={styles.box}>
          <h3>{area.label}</h3>
          {productTab && item && values ? <>
            <p>Chọn danh mục con để sản phẩm tự xuất hiện trên trang ngành. Dấu ✓ cạnh tên ngành cho biết sản phẩm đã được gán.</p>
            <div className={styles.grid}>
              {area.choices.map(c=>{
                const fixed=item.locked.includes(c.key)
                return <label key={c.key}>
                  <input type="checkbox" disabled={fixed||item.stale} checked={fixed||values.targets.includes(c.key)}
                    onChange={()=>toggleTarget(c.key)}/>
                  {c.parent?'↳ ':''}{c.label}{fixed?' (gốc)':''}
                </label>
              })}
            </div>
            <h4>Nhóm ứng dụng</h4>
            {!local.length?<p>Để thêm nhóm cho ngành này, hãy mở mục Quản lý nhóm ứng dụng.</p>
              :!enabled?<p>Chọn ít nhất một vị trí trong ngành này để gán nhóm ứng dụng.</p>
              :<div className={styles.grid}>{local.map(g=><label key={g.key}>
                <input type="checkbox" disabled={item.stale||item.restricted.includes(g.key)} checked={values.apps.includes(g.key)}
                  onChange={()=>{notify('');edit({targets:values.targets,apps:change(values.apps,g.key)})}}/>
                {g.label}{g.hidden?' (ẩn)':''}{item.restricted.includes(g.key)?' (cần xác minh cấu hình)':''}
              </label>)}</div>}
          </> : <>
            <p>Nhóm có sản phẩm công khai sẽ hiển thị trên trang ngành. Có thể ẩn nhóm mà vẫn giữ các sản phẩm đã gán.</p>
            <label>{editing?'Đổi tên nhóm':'Tên nhóm mới'}
              <input maxLength={100} value={label} onChange={e=>nameGroup(e.target.value)}/>
            </label>
            <div className={styles.row}>
              <button className={styles.primary} disabled={!label.trim()} onClick={()=>save(editing?'rename':'create',editing,{sector:area.key,label})}>{editing?'Lưu tên nhóm':'Tạo nhóm'}</button>
              {editing && <button onClick={()=>{rename('');nameGroup('')}}>Hủy</button>}
            </div>
            {local.map(g=><div className={styles.group} key={g.key}>
              <strong>{g.label} ({g.count}) {g.hidden && ' · Đang ẩn'}</strong>
              {g.builtin?<small>Nhóm chuẩn Leica · Điều chỉnh sản phẩm trong mục Gán danh mục</small>
                :<div className={styles.row}>
                  <button disabled={!!label} onClick={()=>{rename(g.key);nameGroup(g.label)}}>Đổi tên</button>
                  <button disabled={!!label} onClick={()=>save('toggle',g.key)}>{g.hidden?'Hiện nhóm':'Ẩn nhóm'}</button>
                  <button disabled={!!label||g.count>0} onClick={()=>{if(window.confirm('Xóa nhóm trống “'+g.label+'”?'))save('delete',g.key)}}>Xóa</button>
                </div>}
            </div>)}
          </>}
        </div>
      </div>}
      <div className={styles.bar}>
        {productTab && item && <>
          <button className={styles.primary} disabled={!draft||item.stale} onClick={()=>save('assign',item.key,draft)}>Lưu phân loại</button>
          <button disabled={!draft} onClick={()=>{edit(undefined);notify('')}}>Hủy thay đổi</button>
          <button disabled={!item.custom && !item.stale} onClick={()=>{if(window.confirm('Khôi phục danh mục và nhóm ứng dụng mặc định của sản phẩm này?'))save('reset',item.key)}}>Khôi phục mặc định</button>
        </>}
        <span role="status">{message || (draft?'Chưa lưu':'')}</span>
      </div>
    </fieldset>
  </section>
}
