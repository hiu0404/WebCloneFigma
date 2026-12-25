import { useEffect, useState } from 'react'
import { apiUrl } from '../../lib/apiClient'
import type { Editorial } from '../../lib/editorial'
import styles from './AdminPages.module.css'

type Option = {id: string; title: string}
type Props = { value?: Editorial; onChange: (value: Editorial) => void; id?: string | null; article?: boolean; slug?: string }

export function EditorialFields({ value = {}, onChange, id, article, slug }: Props) {
  const [options, setOptions] = useState<{products: Option[]; articles: Option[]}>()
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    fetch(apiUrl('/api/admin/editorial-options'), {credentials:'include', signal:controller.signal})
      .then(res => { if (!res.ok) throw Error(); return res.json() })
      .then(setOptions).catch(()=>{ if (!controller.signal.aborted) setFailed(true) })
    return () => controller.abort()
  }, [])
  function field(key: keyof Editorial, name: string, maxLength = 180) {
    return <label className={styles.field}><span className={styles.label}>{name}</span>
      <input className={styles.input} maxLength={maxLength} value={String(value[key] || '')}
        onChange={e=>onChange({...value, [key]:e.target.value})} /></label>
  }
  function choices(key: 'articleIds' | 'productIds', name: string, items: Option[] = []) {
    const ids = value[key] || []
    const self = (key === 'articleIds') === Boolean(article)
    return <details className={styles.full}><summary>{name} ({ids.length}/20)</summary>
      <div style={{maxHeight:240, overflowY:'auto', padding:'8px 0'}}>
        {items.filter(item=>!self || item.id !== id).map(item=>
          <label key={item.id} className={styles.switchRow}>
            <input type="checkbox" checked={ids.includes(item.id)} disabled={ids.length >= 20 && !ids.includes(item.id)}
              onChange={e=>onChange({...value,[key]:e.target.checked ? [...ids,item.id] : ids.filter(x=>x!==item.id)})} />
            {item.title}
          </label>)}
        {options && ids.filter(x=>!items.some(i=>i.id===x)).map(x=><button key={x} type="button" className={styles.secondaryButton}
          onClick={()=>onChange({...value,[key]:ids.filter(v=>v!==x)})}>Bỏ liên kết đã ẩn hoặc xóa ({x})</button>)}
      </div>
    </details>
  }
  return <details className={styles.full}>
    <summary>SEO và liên kết liên quan{article ? ' · Tác giả và kiểm duyệt' : ''}</summary>
    <p className={styles.muted}>URL chính thức tự lấy theo slug{slug ? ' · https://eco-link.vn/' + (article ? 'tin-tuc/' : 'san-pham/') + slug : ''}</p>
    <div className={styles.formGrid}>
      {article && <>
        {field('heading','H1 riêng (mặc định theo tiêu đề)')}
        {field('seoTitle','SEO Title')}
        {field('seoDescription','Meta Description',320)}
        <p className={styles.full}>Chỉ ghi nhận tác giả và người đã thực sự kiểm duyệt bài này. Để trống nếu chưa xác nhận.</p>
        {field('author','Họ tên tác giả')}
        {field('authorRole','Vai trò tác giả')}
        {field('reviewer','Người kiểm duyệt kỹ thuật')}
        {field('reviewerRole','Vai trò người kiểm duyệt')}
      </>}
      {field('imageAlt','Mô tả ảnh đại diện',300)}
      {field('ogImage','Ảnh chia sẻ (https:// hoặc /uploads/...)',1500)}
      <label className={styles.switchRow}><input type="checkbox" checked={!!value.noindex}
        onChange={e=>onChange({...value,noindex:e.target.checked})}/>Không lập chỉ mục và bỏ khỏi sitemap</label>
      {!article && <label className={styles.switchRow}><input type="checkbox" checked={!!value.suppressFaq}
        onChange={e=>onChange({...value,suppressFaq:e.target.checked})}/>Ẩn toàn bộ FAQ, kể cả câu mặc định</label>}
      <label className={styles.switchRow}><input type="checkbox" checked={!!value.disableSuggestions}
        onChange={e=>onChange({...value,disableSuggestions:e.target.checked})}/>Chỉ dùng liên kết đã chọn thủ công</label>
      {failed && <p role="alert">Không tải được danh sách. Các lựa chọn cũ được giữ nguyên.</p>}
      {choices('productIds','Sản phẩm liên quan',options?.products)}
      {choices('articleIds','Bài viết liên quan',options?.articles)}
    </div>
  </details>
}
