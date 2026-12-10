import {
  FiArrowRight, FiCalendar, FiCheckCircle, FiChevronDown, FiClipboard,
  FiFileText, FiHeadphones, FiMail, FiPackage, FiPhoneCall, FiRefreshCw,
  FiSettings, FiShield, FiTool, FiUsers,
} from 'react-icons/fi'
import { Link } from 'react-router-dom'
import { SeoHead } from '../components/SeoHead'
import { companyContact } from '../data/companyContact'
import styles from './SupportService.module.css'

const highlights = [
  { icon: FiTool, label: 'Hỗ trợ kỹ thuật 24/7', target: 'sua-chua' },
  { icon: FiSettings, label: 'Lắp đặt & hướng dẫn', target: 'lap-dat' },
  { icon: FiShield, label: 'Bảo trì – bảo dưỡng', target: 'bao-tri' },
  { icon: FiRefreshCw, label: 'Sửa chữa & khắc phục sự cố', target: 'sua-chua' },
  { icon: FiUsers, label: 'Đào tạo & chuyển giao', target: 'dao-tao' },
  { icon: FiHeadphones, label: 'Tư vấn giải pháp', target: 'tu-van' },
]

const services = [
  {
    id: 'tu-van', icon: FiHeadphones, title: 'Tư vấn giải pháp', image: '/assetsFull/GPB.jpg',
    description: 'Tìm hiểu nhu cầu, đề xuất thiết bị và giải pháp phù hợp với quy trình của từng đơn vị.',
  },
  {
    id: 'lap-dat', icon: FiSettings, title: 'Lắp đặt & vận hành', image: '/assetsFull/banphautich.jpg',
    description: 'Hỗ trợ lắp đặt, kiểm tra cấu hình và hướng dẫn vận hành theo tài liệu của nhà sản xuất.',
  },
  {
    id: 'bao-tri', icon: FiCalendar, title: 'Bảo trì định kỳ', image: '/assetsFull/Mica.webp',
    description: 'Trao đổi kế hoạch kiểm tra, vệ sinh và bảo trì phù hợp với từng thiết bị, hợp đồng.',
  },
  {
    id: 'sua-chua', icon: FiTool, title: 'Sửa chữa & khắc phục', image: '/assetsFull/dichvuhotro.jpeg',
    description: 'Tiếp nhận sự cố, hướng dẫn kiểm tra ban đầu và phối hợp xử lý theo phạm vi hỗ trợ.',
  },
  {
    id: 'dao-tao', icon: FiUsers, title: 'Đào tạo & chuyển giao', image: '/assetsFull/GPB.jpg',
    description: 'Hướng dẫn thao tác, an toàn và quy trình sử dụng cho nhân sự vận hành thiết bị.',
  },
  {
    id: 'vat-tu', icon: FiPackage, title: 'Hỗ trợ vật tư & hóa chất', image: '/assetsFull/Chemicals.png',
    description: 'Tư vấn mã hàng, quy cách và khả năng tương thích của vật tư, hóa chất với thiết bị.',
  },
]

const process = [
  { icon: FiFileText, title: '01. Tiếp nhận yêu cầu', detail: 'Qua hotline, email hoặc biểu mẫu liên hệ.' },
  { icon: FiClipboard, title: '02. Đánh giá & xử lý', detail: 'Xác nhận nhu cầu và phương án hỗ trợ.' },
  { icon: FiSettings, title: '03. Triển khai hỗ trợ', detail: 'Hướng dẫn từ xa hoặc tại cơ sở theo thỏa thuận.' },
  { icon: FiCheckCircle, title: '04. Nghiệm thu & phản hồi', detail: 'Xác nhận kết quả và tiếp nhận ý kiến.' },
]

const faqs = [
  {
    question: 'Thời gian hỗ trợ kỹ thuật của Ecolink là khi nào?',
    answer: 'Hotline tiếp nhận yêu cầu 24/7. Thời gian phản hồi và xử lý trực tiếp được xác nhận theo loại thiết bị, địa điểm và thỏa thuận dịch vụ.',
  },
  {
    question: 'Thiết bị do Ecolink cung cấp có được bảo trì định kỳ không?',
    answer: 'Nhu cầu bảo trì được xem xét theo model, hướng dẫn của nhà sản xuất và điều kiện bảo hành hoặc hợp đồng. Hãy gửi model và số serial để được tư vấn lịch phù hợp.',
  },
  {
    question: 'Tôi có thể yêu cầu đào tạo lại sau khi bàn giao thiết bị không?',
    answer: 'Có thể gửi yêu cầu đào tạo hoặc hướng dẫn bổ sung qua biểu mẫu liên hệ. Ecolink sẽ trao đổi nội dung, hình thức và thời gian phù hợp.',
  },
  {
    question: 'Khi thiết bị gặp sự cố, tôi cần liên hệ như thế nào?',
    answer: 'Vui lòng cung cấp tên thiết bị, model, số serial, mô tả hiện tượng và hình ảnh hoặc video lỗi nếu có. Với sự cố ảnh hưởng đến an toàn, hãy ngừng sử dụng thiết bị và liên hệ hotline.',
  },
  {
    question: 'Ecolink có cung cấp vật tư, hóa chất chính hãng không?',
    answer: 'Ecolink có danh mục vật tư tiêu hao và hóa chất cho các quy trình liên quan. Mã hàng, khả năng cung cấp và độ tương thích sẽ được xác nhận khi tư vấn hoặc báo giá.',
  },
]

const documentRequests = [
  { title: 'Hướng dẫn sử dụng thiết bị', detail: 'Nhận đúng tài liệu cho model đang sử dụng.' },
  { title: 'Hướng dẫn bảo trì định kỳ', detail: 'Trao đổi lịch kiểm tra và nội dung bảo trì.' },
  { title: 'Thông tin bảo hành', detail: 'Kiểm tra điều kiện theo thiết bị và đơn hàng.' },
]

export default function SupportService() {
  return (
    <div className={styles.page}>
      <SeoHead title="Dịch vụ hỗ trợ | Ecolink" description="Ecolink hỗ trợ tư vấn, lắp đặt, hướng dẫn vận hành, bảo trì và xử lý sự cố thiết bị. Gửi yêu cầu để nhận phương án phù hợp." canonical="/dich-vu-ho-tro" />

      <section className={styles.hero} aria-labelledby="support-title">
        <div className={styles.heroContent}>
          <h1 id="support-title">Dịch vụ hỗ trợ</h1>
          <p>Đồng hành cùng khách hàng trong suốt vòng đời thiết bị</p>
          <nav className={styles.breadcrumb} aria-label="Đường dẫn trang"><Link to="/">Trang chủ</Link><span aria-hidden="true">›</span><span aria-current="page">Dịch vụ hỗ trợ</span></nav>
        </div>
      </section>

      <main className={styles.main}>
        <nav className={styles.highlightStrip} aria-label="Nhóm dịch vụ hỗ trợ">
          {highlights.map((item) => <a href={`#${item.target}`} key={item.label}><item.icon aria-hidden="true" /><span>{item.label}</span></a>)}
        </nav>

        <section className={styles.introSection} aria-labelledby="intro-title">
          <div className={styles.introText}>
            <span className={styles.eyebrow}>GIẢI PHÁP TOÀN DIỆN</span>
            <h2 id="intro-title">TẠI SAO CHỌN ECOLINK?</h2>
            <ul>
              <li><strong>Sản phẩm chính hãng 100%:</strong> Cam kết cung cấp thiết bị từ các thương hiệu toàn cầu, đầy đủ chứng nhận xuất xứ (CO) và chất lượng (CQ).</li>
              <li><strong>Đội ngũ chuyên gia kỹ thuật:</strong> Đội ngũ kỹ sư, chuyên viên được đào tạo chính hãng từ nhà sản xuất, am hiểu sâu sắc quy trình vận hành và sẵn sàng hỗ trợ kỹ thuật 24/7.</li>
              <li><strong>Dịch vụ trọn gói:</strong> Tư vấn giải pháp tối ưu theo ngân sách, cung ứng thiết bị, lắp đặt, hiệu chuẩn và chuyển giao công nghệ bài bản.</li>
            </ul>
            <p className={styles.commitment}>ECOLINK cam kết không ngừng đổi mới và đồng hành bền vững cùng sự phát triển khoa học, công nghệ và sức khỏe cộng đồng tại Việt Nam.</p>
            <Link className={styles.primaryLink} to="/lien-he#contact-form">Liên hệ tư vấn <FiArrowRight aria-hidden="true" /></Link>
          </div>
          <img className={styles.introImage} src="/assetsFull/GPB.jpg" alt="Nhân sự trao đổi giải pháp thiết bị y tế" loading="lazy" />
        </section>

        <section className={styles.serviceSection} aria-labelledby="services-title">
          <div className={styles.sectionHeading}><span className={styles.eyebrow}>ĐỒNG HÀNH CÙNG KHÁCH HÀNG</span><h2 id="services-title">Dịch vụ của chúng tôi</h2><p>Chọn nội dung cần hỗ trợ để gửi yêu cầu tới Ecolink.</p></div>
          <div className={styles.serviceGrid}>
            {services.map((item) => <article className={styles.serviceCard} id={item.id} key={item.id}>
              <div className={styles.serviceImage}><img src={item.image} alt="" loading="lazy" /><span><item.icon aria-hidden="true" /></span></div>
              <div className={styles.serviceBody}><h3>{item.title}</h3><p>{item.description}</p><Link to="/lien-he#contact-form">Gửi yêu cầu <FiArrowRight aria-hidden="true" /></Link></div>
            </article>)}
          </div>
        </section>

        <section className={styles.processSection} aria-labelledby="process-title">
          <div className={styles.processHeading}><h2 id="process-title">Quy trình hỗ trợ khách hàng</h2><span /></div>
          <ol className={styles.processGrid}>{process.map((step) => <li key={step.title}><span className={styles.processIcon}><step.icon aria-hidden="true" /></span><h3>{step.title}</h3><p>{step.detail}</p></li>)}</ol>
        </section>

        <section className={styles.supportBanner} aria-label="Yêu cầu hỗ trợ kỹ thuật">
          <div><h2>Hỗ trợ kỹ thuật chuyên sâu 24/7</h2><p>Gửi thông tin thiết bị và vấn đề cần hỗ trợ để Ecolink phối hợp xử lý phù hợp.</p></div>
          <div className={styles.bannerActions}><a href={companyContact.phoneHref}><FiPhoneCall aria-hidden="true" /> {companyContact.phoneDisplay}</a><Link to="/lien-he#contact-form"><FiMail aria-hidden="true" /> Gửi yêu cầu hỗ trợ</Link></div>
        </section>

        <div className={styles.bottomGrid}>
          <section className={styles.faqSection} aria-labelledby="faq-title"><h2 id="faq-title"><FiHeadphones aria-hidden="true" /> Câu hỏi thường gặp</h2><div className={styles.faqList}>{faqs.map((item) => <details key={item.question}><summary>{item.question}<FiChevronDown aria-hidden="true" /></summary><p>{item.answer}</p></details>)}</div></section>
          <section className={styles.documentsSection} aria-labelledby="documents-title"><h2 id="documents-title"><FiFileText aria-hidden="true" /> Tài liệu & hướng dẫn</h2><p>Tài liệu được cung cấp theo đúng model và phạm vi hỗ trợ của thiết bị.</p><div className={styles.documentGrid}>{documentRequests.map((item) => <article key={item.title}><FiFileText aria-hidden="true" /><h3>{item.title}</h3><p>{item.detail}</p><Link to="/lien-he#contact-form">Yêu cầu tài liệu <FiArrowRight aria-hidden="true" /></Link></article>)}</div></section>
        </div>
      </main>
    </div>
  )
}
