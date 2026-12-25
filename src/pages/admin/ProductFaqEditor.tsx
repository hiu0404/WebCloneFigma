import type { ProductFaq } from '../../lib/productFaqContent'
import styles from './ProductFaqEditor.module.css'

type Props = { value?: ProductFaq[]; onChange: (items: ProductFaq[]) => void }

export function ProductFaqEditor({ value = [], onChange }: Props) {
  const items = Array.isArray(value) ? value : []
  const update = (index: number, patch: Partial<ProductFaq>) => onChange(items.map((item, position) =>
    position === index ? { ...item, ...patch } : item))
  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction
    if (target < 0 || target >= items.length) return
    const next = [...items]
    ;[next[index], next[target]] = [next[target], next[index]]
    onChange(next)
  }
  return <fieldset className={styles.editor}>
    <legend>FAQ riêng của sản phẩm</legend>
    <p className={styles.hint}>Chỉ nhập câu trả lời đã được kiểm chứng. Khi chưa có FAQ riêng, trang sẽ dùng câu hỏi mặc định từ dữ liệu sản phẩm.</p>
    {items.map((item, index) => <div className={styles.item} key={index}>
      <div className={styles.toolbar}>
        <strong>Câu hỏi {index + 1}</strong>
        <label><input type="checkbox" checked={item.enabled !== false} onChange={(event) => update(index, { enabled: event.target.checked })} /> Hiển thị</label>
        <button type="button" onClick={() => move(index, -1)} disabled={index === 0} aria-label={`Đưa câu hỏi ${index + 1} lên`}>↑</button>
        <button type="button" onClick={() => move(index, 1)} disabled={index === items.length - 1} aria-label={`Đưa câu hỏi ${index + 1} xuống`}>↓</button>
        <button type="button" onClick={() => onChange(items.filter((_, position) => position !== index))}>Xóa</button>
      </div>
      <label>Câu hỏi<input value={item.question} maxLength={240} onChange={(event) => update(index, { question: event.target.value })} /></label>
      <label>Câu trả lời<textarea value={item.answer} rows={3} maxLength={4000} onChange={(event) => update(index, { answer: event.target.value })} /></label>
      <label>Nguồn kiểm chứng (HTTPS)<input type="url" value={item.sourceUrl || ''} placeholder="https://trang-hang/..." onChange={(event) => update(index, { sourceUrl: event.target.value })} /></label>
    </div>)}
    <button type="button" className={styles.add} onClick={() => onChange([...items, { question: '', answer: '', enabled: true }])} disabled={items.length >= 20}>Thêm câu hỏi</button>
    <p className={styles.hint}>Các mục chưa đủ câu hỏi và câu trả lời sẽ không được lưu.</p>
  </fieldset>
}
