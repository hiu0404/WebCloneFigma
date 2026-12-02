import { Link, Navigate, useParams } from 'react-router-dom'
import { SeoHead } from '../components/SeoHead'
import { findSitePolicy, sitePolicies } from '../data/sitePolicies'
import styles from './SitePoliciesPage.module.css'

const policyLinks = [
  { title: 'Chính sách bảo mật', summary: 'Cách Ecolink xử lý và bảo vệ thông tin khách hàng.', to: '/chinh-sach-bao-mat' },
  ...sitePolicies.map((policy) => ({ title: policy.title, summary: policy.summary, to: `/chinh-sach/${policy.slug}` })),
]

export function SitePoliciesIndexPage() {
  return (
    <main className={styles.page}>
      <SeoHead title="Chính sách và điều khoản | Ecolink" description="Xem điều khoản sử dụng, chính sách giá, thanh toán, giao nhận, đổi trả, bảo mật và hỗ trợ khách hàng của Ecolink." canonical="/chinh-sach" />
      <div className={styles.container}>
        <nav className={styles.breadcrumb} aria-label="Đường dẫn"><Link to="/">Trang chủ</Link><span aria-hidden="true">/</span><span>Chính sách và điều khoản</span></nav>
        <header className={styles.heading}>
          <h1>Chính sách và điều khoản</h1>
          <p>Thông tin về cách Ecolink giới thiệu sản phẩm, tiếp nhận yêu cầu và thực hiện giao dịch với khách hàng.</p>
        </header>
        <p className={styles.notice}>Ecolink tiếp nhận yêu cầu tư vấn và báo giá trên website. Giá, cấu hình, thanh toán và giao nhận được xác nhận cụ thể trước khi giao dịch.</p>
        <div className={styles.grid}>
          {policyLinks.map((policy) => <Link className={styles.card} key={policy.to} to={policy.to}>
            <h2>{policy.title}</h2>
            <p>{policy.summary}</p>
            <span>Xem chi tiết <span aria-hidden="true">→</span></span>
          </Link>)}
        </div>
      </div>
    </main>
  )
}

export function SitePolicyDetailPage() {
  const { slug } = useParams()
  const policy = findSitePolicy(slug)
  if (!policy) return <Navigate to="/chinh-sach" replace />

  const canonical = `/chinh-sach/${policy.slug}`
  return (
    <main className={styles.page}>
      <SeoHead title={`${policy.title} | Ecolink`} description={policy.summary} canonical={canonical} />
      <div className={styles.container}>
        <nav className={styles.breadcrumb} aria-label="Đường dẫn"><Link to="/">Trang chủ</Link><span aria-hidden="true">/</span><Link to="/chinh-sach">Chính sách và điều khoản</Link><span aria-hidden="true">/</span><span>{policy.title}</span></nav>
        <header className={styles.heading}>
          <h1>{policy.title}</h1>
          <p>{policy.summary}</p>
          <small>Cập nhật ngày 02/12/2026</small>
        </header>
        <div className={styles.article}>
          {policy.sections.map((section, index) => <section key={section.heading}>
            <h2>{index + 1}. {section.heading}</h2>
            {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            {section.points?.length ? <ul>{section.points.map((point) => <li key={point}>{point}</li>)}</ul> : null}
          </section>)}
        </div>
        <aside className={styles.contact}>
          <h2>Cần trao đổi thêm?</h2>
          <p>Gửi yêu cầu qua <Link to="/lien-he">trang Liên hệ</Link>, email <a href="mailto:info.ecolinkvn@gmail.com">info.ecolinkvn@gmail.com</a> hoặc gọi <a href="tel:+84812119668">+84 812 119 668</a>.</p>
        </aside>
        <Link className={styles.backLink} to="/chinh-sach">← Xem tất cả chính sách</Link>
      </div>
    </main>
  )
}
