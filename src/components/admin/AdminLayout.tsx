import { useEffect, useState } from 'react'
import { AdminContent } from './AdminContent'
import { AdminHeader } from './AdminHeader'
import { AdminSidebar } from './AdminSidebar'
import styles from './AdminLayout.module.css'

export function AdminLayout() {
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const notify = () => setFailed(true)
    window.addEventListener('catalog-load-failed', notify)
    return () => window.removeEventListener('catalog-load-failed', notify)
  }, [])
  return (
    <div className={styles.layout}>
      <AdminSidebar />
      <div className={styles.main}>
        <AdminHeader />
        {failed && <div role="alert" className={styles.alert}>
          Không tải được dữ liệu từ máy chủ. Vui lòng kiểm tra lại trước khi chỉnh sửa.
          <button type="button" onClick={() => window.location.reload()}>Tải lại trang</button>
        </div>}
        <AdminContent />
      </div>
    </div>
  )
}
