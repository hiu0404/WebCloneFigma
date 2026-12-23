import type { CSSProperties } from 'react'
import { NavLink } from 'react-router-dom'
import { FaEnvelope, FaMapMarkerAlt, FaPhoneAlt } from 'react-icons/fa'
import { FiBox, FiChevronRight, FiHeadphones, FiShield } from 'react-icons/fi'
import { openAnalyticsPreferences } from '../../lib/analyticsConsent'
import { companyContact } from '../../data/companyContact'
import styles from './Footer.module.css'

type FooterProps = {
  top?: number
}

const quickLinks = [
  { label: 'Trang chủ', to: '/' },
  { label: 'Giới thiệu', to: '/gioi-thieu' },
  { label: 'Sản phẩm', to: '/san-pham' },
  { label: 'Dịch vụ hỗ trợ', to: '/dich-vu-ho-tro' },
  { label: 'Tin tức', to: '/tin-tuc' },
  { label: 'Liên hệ', to: '/lien-he' },
]

const productLinks = [
  { label: 'Giải phẫu bệnh', to: '/giai-phau-benh' },
  { label: 'Giám định hình sự', to: '/giam-dinh-hinh-su' },
  { label: 'Kính hiển vi', to: '/kinh-hien-vi' },
  { label: 'Vật tư tiêu hao', to: '/vat-tu-tieu-hao' },
  { label: 'Hóa chất', to: '/hoa-chat' },
  { label: 'Kháng thể', to: '/khang-the' },
  { label: 'Đường tiếp cận mạch máu', to: '/hoi-suc-tich-cuc' },
]

const policyGroups = [
  {
    title: 'Chính sách và điều khoản',
    icon: FiShield,
    links: [
      { label: 'Chính sách bảo mật', to: '/chinh-sach-bao-mat' },
      { label: 'Điều khoản sử dụng', to: '/chinh-sach/dieu-khoan-su-dung' },
      { label: 'Chính sách nội dung', to: '/chinh-sach/chinh-sach-noi-dung' },
    ],
  },
  {
    title: 'Mua hàng và giao nhận',
    icon: FiBox,
    links: [
      { label: 'Chính sách giá và báo giá', to: '/chinh-sach/chinh-sach-gia' },
      { label: 'Chính sách thanh toán', to: '/chinh-sach/chinh-sach-thanh-toan' },
      { label: 'Điều kiện và hạn chế cung cấp', to: '/chinh-sach/dieu-kien-cung-cap' },
      { label: 'Giao hàng, kiểm hàng, đổi trả và hoàn tiền', to: '/chinh-sach/giao-hang-doi-tra-hoan-tien' },
    ],
  },
  {
    title: 'Hỗ trợ khách hàng',
    icon: FiHeadphones,
    links: [
      { label: 'Tiếp nhận và giải quyết phản ánh, yêu cầu, khiếu nại', to: '/chinh-sach/tiep-nhan-va-giai-quyet-khieu-nai' },
      { label: 'Hình thức hỗ trợ trực tuyến', to: '/chinh-sach/ho-tro-truc-tuyen' },
    ],
  },
]

export function Footer({ top }: FooterProps) {
  const footerStyle =
    typeof top === 'number'
      ? ({ position: 'absolute', left: 0, top, width: '100%' } as CSSProperties)
      : undefined

  return (
    <footer className={styles.footer} style={footerStyle}>
      <div className={styles.inner} data-nosnippet>
        <section className={styles.grid}>
          <div className={styles.brand}>
            <NavLink to="/" className={styles.logoLink}>
              <img src="/assetsFull/logo-trang 3.png" alt="Ecolink" />
            </NavLink>
            <p>CUNG CẤP GIẢI PHÁP CÔNG NGHỆ TIÊN TIẾN CHO KHOA HỌC, Y TẾ VÀ AN NINH</p>
            <div className={styles.brandContacts}>
              <div className={styles.taxCode}>Mã số thuế: {companyContact.taxCode}</div>
              <a href={'mailto:' + companyContact.email}><FaEnvelope aria-hidden="true" />{companyContact.email}</a>
              <a href={companyContact.phoneHref}><FaPhoneAlt aria-hidden="true" /> {companyContact.phoneDisplay}</a>
            </div>
          </div>

          <nav className={styles.column} aria-label="Liên kết nhanh">
            <h3>Liên kết nhanh</h3>
            {quickLinks.map((item) => <NavLink key={item.to} to={item.to}>{item.label}</NavLink>)}
          </nav>

          <nav className={styles.column} aria-label="Danh mục sản phẩm">
            <h3>Danh mục sản phẩm</h3>
            {productLinks.map((item) => <NavLink key={item.to} to={item.to}>{item.label}</NavLink>)}
          </nav>

          <div className={styles.office}>
            <h3>Hà Nội</h3>
            <p><FaMapMarkerAlt aria-hidden="true" /><span>Trụ sở chính: {companyContact.hanoiHeadquarters}.</span></p>
            <p><FaMapMarkerAlt aria-hidden="true" /><span>Văn phòng: {companyContact.hanoiOffice}.</span></p>
          </div>

          <div className={styles.office}>
            <h3>Hồ Chí Minh</h3>
            <p><FaMapMarkerAlt aria-hidden="true" /><span>Văn phòng TP. HCM: {companyContact.hoChiMinhOffice}.</span></p>
          </div>
        </section>

        <nav className={styles.policies} aria-label="Chính sách và điều khoản">
          {policyGroups.map((group) => <div className={styles.policyGroup} key={group.title}>
            <group.icon className={styles.policyIcon} aria-hidden="true" />
            <div>
              <h3>{group.title === 'Chính sách và điều khoản' ? <NavLink to="/chinh-sach">{group.title}</NavLink> : group.title}</h3>
              <div className={styles.policyLinks}>{group.links.map((item) => <NavLink key={item.to} to={item.to}>{item.label}</NavLink>)}</div>
            </div>
          </div>)}
        </nav>

        <div className={styles.bottom}>
          <a className={styles.callButton} href="tel:+84812119668"><FaPhoneAlt aria-hidden="true" /><span>Tư vấn sản phẩm: <strong>0812 119 668</strong></span><FiChevronRight aria-hidden="true" /></a>
          <span className={styles.copyright}>© 2026 Ecolink. All rights reserved.</span>
          <button type="button" className={styles.cookieSettings} onClick={openAnalyticsPreferences}>Cài đặt cookie</button>
        </div>
      </div>
    </footer>
  )
}
