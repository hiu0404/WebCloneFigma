import { PrivacySections } from '../data/privacyContent'
import { Link } from 'react-router-dom'
import { SeoHead } from '../components/SeoHead'
import styles from './PrivacyPolicyPage.module.css'

export function PrivacyPolicyPage() {
  return (
    <main className={styles.page}>
      <SeoHead title="Chính sách bảo mật thông tin khách hàng | Ecolink" description="Tìm hiểu Ecolink thu thập, sử dụng, lưu giữ và bảo vệ thông tin khách hàng khi truy cập website, gửi yêu cầu tư vấn hoặc báo giá." canonical="/chinh-sach-bao-mat" />
      <div className={styles.container}>
        <nav className={styles.breadcrumb} aria-label="Đường dẫn"><Link to="/">Trang chủ</Link><span aria-hidden="true">/</span><span>Chính sách bảo mật</span></nav>
        <header className={styles.heading}>
          <h1>Chính sách bảo mật thông tin khách hàng</h1>
          <p>Cập nhật ngày 02/12/2026</p>
        </header>

        <PrivacySections />
        <Link className={styles.morePolicies} to="/chinh-sach">← Xem các chính sách và điều khoản khác</Link>
      </div>
    </main>
  )
}
