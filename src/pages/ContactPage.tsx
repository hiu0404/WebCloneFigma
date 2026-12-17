import { useState, type FormEvent } from 'react'
import {
  FiArrowRight, FiBriefcase, FiChevronDown, FiExternalLink, FiFileText,
  FiHeadphones, FiHelpCircle, FiMail, FiMapPin, FiPhoneCall, FiSend,
  FiSettings, FiShield, FiUser,
} from 'react-icons/fi'
import { Link } from 'react-router-dom'
import { SeoHead } from '../components/SeoHead'
import { companyContact, googleMapsSearch } from '../data/companyContact'
import { sendContactMessage } from '../services/contactService'
import styles from './ContactPage.module.css'

const contactCards = [
  { icon: FiPhoneCall, title: 'Hotline tư vấn', detail: 'Liên hệ trực tiếp với Ecolink', value: companyContact.phoneDisplay, href: companyContact.phoneHref },
  { icon: FiMail, title: 'Email', detail: 'Gửi yêu cầu và nhận phản hồi', value: companyContact.email, href: 'mailto:' + companyContact.email },
  { icon: FiMapPin, title: 'Trụ sở Hà Nội', detail: companyContact.hanoiHeadquarters, value: 'Bản đồ trụ sở', href: googleMapsSearch(companyContact.hanoiHeadquarters), office: companyContact.hanoiOffice, officeHref: googleMapsSearch(companyContact.hanoiOffice) },
  { icon: FiMapPin, title: 'Văn phòng TP. HCM', detail: companyContact.hoChiMinhOffice, value: 'Xem bản đồ', href: googleMapsSearch(companyContact.hoChiMinhOffice) },
]

const supportNeeds = ['Tư vấn sản phẩm', 'Yêu cầu báo giá', 'Hỗ trợ kỹ thuật', 'Bảo hành, bảo trì thiết bị', 'Hợp tác kinh doanh', 'Yêu cầu khác']

const benefits = [
  { icon: FiHeadphones, title: 'Tư vấn giải pháp phù hợp', text: 'Trao đổi theo nhu cầu thực tế của đơn vị.' },
  { icon: FiFileText, title: 'Thông tin báo giá rõ ràng', text: 'Hỗ trợ đối chiếu model và cấu hình cần thiết.' },
  { icon: FiSettings, title: 'Hỗ trợ kỹ thuật và triển khai', text: 'Trao đổi về lắp đặt, hướng dẫn sử dụng và bảo trì.' },
  { icon: FiShield, title: 'Đồng hành sau bàn giao', text: 'Tiếp nhận yêu cầu và hướng dẫn liên hệ bộ phận phù hợp.' },
]

const faqs = [
  { question: 'Ecolink cung cấp những sản phẩm, dịch vụ nào?', answer: 'Ecolink giới thiệu thiết bị giải phẫu bệnh, kính hiển vi, vật tư tiêu hao, hóa chất, kháng thể và các giải pháp chuyên dụng. Anh/chị có thể gửi nhu cầu cụ thể để được tư vấn sản phẩm phù hợp.' },
  { question: 'Tôi có thể nhận báo giá như thế nào?', answer: 'Vui lòng chọn “Yêu cầu báo giá” trong biểu mẫu, ghi model, số lượng và địa điểm sử dụng nếu đã biết. Ecolink sẽ liên hệ qua số điện thoại hoặc email anh/chị cung cấp.' },
  { question: 'Ecolink có hỗ trợ lắp đặt và hướng dẫn sử dụng thiết bị không?', answer: 'Ecolink có thể trao đổi phương án lắp đặt, hướng dẫn sử dụng và hỗ trợ kỹ thuật theo từng thiết bị và phạm vi thỏa thuận trong đơn hàng.' },
  { question: 'Chính sách bảo hành thiết bị được áp dụng như thế nào?', answer: 'Điều kiện và thời hạn bảo hành tùy theo sản phẩm, nhà sản xuất và hồ sơ mua hàng. Hãy gửi model, số serial và thông tin đơn hàng để Ecolink kiểm tra chính xác.' },
]

export function ContactPage() {
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    const form = event.currentTarget
    const values = new FormData(form)
    setSubmitting(true)
    setFeedback(null)
    try {
      await sendContactMessage({
        name: String(values.get('name') ?? '').trim(),
        phone: String(values.get('phone') ?? '').trim(),
        company: String(values.get('company') ?? '').trim(),
        email: String(values.get('email') ?? '').trim(),
        subject: String(values.get('subject') ?? '').trim(),
        message: String(values.get('message') ?? '').trim(),
        website: String(values.get('website') ?? ''),
      }, 'contact')
      form.reset()
      setFeedback({ type: 'success', text: 'Yêu cầu đã được gửi. Ecolink sẽ liên hệ lại qua thông tin anh/chị cung cấp.' })
    } catch (error) {
      setFeedback({ type: 'error', text: error instanceof Error ? error.message : 'Không thể gửi yêu cầu. Vui lòng thử lại.' })
    } finally {
      setSubmitting(false)
    }
  }

  return <div className={styles.page}>
    <SeoHead title="Liên hệ Ecolink | Tư vấn thiết bị và giải pháp" description="Liên hệ Ecolink qua hotline, email hoặc biểu mẫu để được tư vấn thiết bị, hóa chất, vật tư và giải pháp cho phòng xét nghiệm." canonical="/lien-he" />

    <section className={styles.hero} aria-labelledby="contact-title">
      <div className={styles.heroContent}>
        <h1 id="contact-title">Liên hệ</h1>
        <p>Kết nối với Ecolink để được tư vấn thiết bị, hóa chất và vật tư cho phòng xét nghiệm.</p>
        <nav className={styles.breadcrumb} aria-label="Đường dẫn trang"><Link to="/">Trang chủ</Link><span>›</span><span aria-current="page">Liên hệ</span></nav>
      </div>
    </section>

    <main className={styles.main}>
      <section className={styles.infoGrid} aria-label="Thông tin liên hệ Ecolink">
        {contactCards.map((item) => <article className={styles.infoCard} key={item.title}>
          <span className={styles.infoIcon}><item.icon aria-hidden="true" /></span>
          <div><h2>{item.title}</h2><p>{item.detail}</p>{'office' in item && <p className={styles.officeDetail}><strong>Văn phòng: </strong>{item.office}</p>}<div className={styles.cardLinks}><a href={item.href} target={item.href.startsWith('https:') ? '_blank' : undefined} rel={item.href.startsWith('https:') ? 'noopener noreferrer' : undefined}>{item.value}{item.href.startsWith('https:') && <FiExternalLink aria-hidden="true" />}</a>{'officeHref' in item && <a href={item.officeHref} target="_blank" rel="noopener noreferrer">Bản đồ văn phòng <FiExternalLink aria-hidden="true" /></a>}</div></div>
        </article>)}
      </section>

      <div className={styles.consultGrid}>
        <section className={styles.formPanel} id="contact-form" aria-labelledby="form-title">
          <h2 id="form-title">Gửi yêu cầu tư vấn</h2>
          <p className={styles.sectionIntro}>Để lại thông tin, Ecolink sẽ liên hệ để trao đổi về nhu cầu của anh/chị.</p>
          <form onSubmit={(event) => void handleSubmit(event)}>
            <div className={styles.formGrid}>
              <label className={styles.field}><span><FiUser aria-hidden="true" /> Họ và tên <b>*</b></span><input name="name" autoComplete="name" required minLength={2} maxLength={120} placeholder="Họ và tên" /></label>
              <label className={styles.field}><span><FiPhoneCall aria-hidden="true" /> Số điện thoại <b>*</b></span><input name="phone" type="tel" autoComplete="tel" required maxLength={24} placeholder="Số điện thoại" /></label>
              <label className={styles.field}><span><FiBriefcase aria-hidden="true" /> Đơn vị công tác</span><input name="company" autoComplete="organization" maxLength={160} placeholder="Bệnh viện, phòng xét nghiệm..." /></label>
              <label className={styles.field}><span><FiMail aria-hidden="true" /> Email</span><input name="email" type="email" autoComplete="email" maxLength={254} placeholder="Email liên hệ" /></label>
              <label className={styles.field + ' ' + styles.fieldWide}><span>Nhu cầu hỗ trợ <b>*</b></span><span className={styles.selectWrap}><select name="subject" required defaultValue=""><option value="" disabled>Lựa chọn nhu cầu hỗ trợ</option>{supportNeeds.map((need) => <option key={need} value={need}>{need}</option>)}</select><FiChevronDown aria-hidden="true" /></span></label>
              <label className={styles.field + ' ' + styles.fieldWide}><span>Nội dung yêu cầu / Ghi chú <b>*</b></span><textarea name="message" required minLength={10} maxLength={5000} rows={5} placeholder="Mô tả thiết bị, model hoặc nội dung anh/chị cần tư vấn" /></label>
            </div>
            <div className={styles.honeypot} aria-hidden="true"><label htmlFor="contact-website">Website</label><input id="contact-website" name="website" tabIndex={-1} autoComplete="off" /></div>
            <div className={styles.formBottom}>
              <label className={styles.privacyNote}><input type="checkbox" required /><span>Tôi đồng ý với <Link to="/chinh-sach-bao-mat">Chính sách bảo mật</Link> thông tin của Ecolink.</span></label>
              <button className={styles.submitBtn} type="submit" disabled={submitting}><FiSend aria-hidden="true" />{submitting ? 'Đang gửi...' : 'Gửi yêu cầu'}</button>
            </div>
            {feedback && <p className={styles.formFeedback + (feedback.type === 'error' ? ' ' + styles.formFeedbackError : '')} role={feedback.type === 'error' ? 'alert' : 'status'}>{feedback.text}</p>}
          </form>
        </section>

        <aside className={styles.whyPanel} aria-labelledby="why-title">
          <h2 id="why-title">Vì sao nên liên hệ Ecolink?</h2>
          <div className={styles.benefits}>{benefits.map((item) => <div className={styles.benefit} key={item.title}><span><item.icon aria-hidden="true" /></span><div><h3>{item.title}</h3><p>{item.text}</p></div></div>)}</div>
        </aside>
      </div>

      <section className={styles.locationSection} aria-labelledby="location-title">
        <h2 className={styles.sectionTitle} id="location-title"><FiMapPin aria-hidden="true" /> Vị trí của chúng tôi</h2>
        <div className={styles.locationGrid}>
          <div className={styles.mapFrame}>
            <iframe title="Bản đồ khu vực trụ sở Ecolink tại Hà Nội" src={'https://www.google.com/maps?q=' + encodeURIComponent(companyContact.hanoiHeadquarters) + '&output=embed'} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            <a href={googleMapsSearch(companyContact.hanoiHeadquarters)} target="_blank" rel="noopener noreferrer">Xem trên Google Maps <FiExternalLink aria-hidden="true" /></a>
          </div>
          <div className={styles.officeCard}><h3><FiMapPin aria-hidden="true" /> Hà Nội</h3><p><strong>Trụ sở chính</strong><br />{companyContact.hanoiHeadquarters}</p><p><strong>Văn phòng</strong><br />{companyContact.hanoiOffice}</p><a href={googleMapsSearch(companyContact.hanoiHeadquarters)} target="_blank" rel="noopener noreferrer">Chỉ đường <FiExternalLink aria-hidden="true" /></a></div>
          <div className={styles.officeCard}><h3><FiMapPin aria-hidden="true" /> TP. Hồ Chí Minh</h3><p><strong>Văn phòng</strong><br />{companyContact.hoChiMinhOffice}</p><a href={googleMapsSearch(companyContact.hoChiMinhOffice)} target="_blank" rel="noopener noreferrer">Chỉ đường <FiExternalLink aria-hidden="true" /></a></div>
        </div>
        <div className={styles.legalInfo}><strong>{companyContact.legalName}</strong><span>Mã số thuế: {companyContact.taxCode}</span></div>
      </section>

      <section className={styles.faqSection} aria-labelledby="faq-title"><h2 className={styles.sectionTitle} id="faq-title"><FiHelpCircle aria-hidden="true" /> Câu hỏi thường gặp</h2><div className={styles.faqList}>{faqs.map((item) => <details key={item.question}><summary>{item.question}<FiChevronDown aria-hidden="true" /></summary><p>{item.answer}</p></details>)}</div></section>

      <section className={styles.bottomCta} aria-label="Liên hệ tư vấn"><FiHeadphones aria-hidden="true" /><div><h2>Cần tư vấn giải pháp cho phòng xét nghiệm?</h2><p>Liên hệ Ecolink để trao đổi về thiết bị và nhu cầu triển khai.</p></div><a href={companyContact.phoneHref}><FiPhoneCall aria-hidden="true" />{companyContact.phoneDisplay}</a><a className={styles.ctaOutline} href="#contact-form">Gửi yêu cầu tư vấn <FiArrowRight aria-hidden="true" /></a></section>
    </main>
  </div>
}
