import { responsive } from '../lib/responsive'
import { initialDetail } from '../lib/initialDetail'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FiArrowLeft, FiArrowRight, FiDownload, FiExternalLink } from 'react-icons/fi'
import { SeoHead } from '../components/SeoHead'
import { newsDate, type NewsArticle } from '../data/news'
import { apiGetNewsArticle } from '../services/newsService'
import { attachmentPreview, buildArticleSeoSchema } from '../lib/articleSeoSchema'
import styles from './NewsDetailPage.module.css'

export default function NewsDetailPage() {
  const { slug = '' } = useParams()
  return <NewsArticleView key={slug} slug={slug} />
}

function NewsArticleView({ slug }: { slug: string }) {
  const [initial] = useState(()=>initialDetail<NewsArticle>('article',slug))
  const [article, setArticle] = useState<NewsArticle | null>(initial)
  const [loading, setLoading] = useState(!initial)
  const [error, setError] = useState('')
  const [showPdf, setShowPdf] = useState(false)

  const fields = article?.editorial
  const heading = fields?.heading || article?.title
  const blocks = article?.content.split(/\n\s*\n/).filter(Boolean) || []
  const content = []
  for (let index = 0; index < blocks.length; index += 1) {
    const block = blocks[index].trim()
    const photo = /^!\[([^\]]*)\]\((\/[^\s)]+|https:\/\/[^\s)]+)\)$/.exec(block)
    if (photo) {
      const photos = [photo]
      while (index + 1 < blocks.length) {
        const next = /^!\[([^\]]*)\]\((\/[^\s)]+|https:\/\/[^\s)]+)\)$/.exec(blocks[index + 1].trim())
        if (!next) break
        photos.push(next)
        index += 1
      }
      content.push(<div className={styles.photoGrid} key={`photos-${index}`}>
        {photos.map((item, photoIndex) => <figure key={`${item[2]}-${photoIndex}`}>
          <a href={item[2]} target="_blank" rel="noopener noreferrer" aria-label={`Xem ảnh lớn: ${item[1] || 'Hình ảnh thực tế'}`}>
            <img {...responsive(item[2], "(max-width: 900px) 94vw, 860px")} src={item[2]} alt={item[1] || article?.title || ''} loading="lazy" />
          </a>
          {item[1] && <figcaption>{item[1]}</figcaption>}
        </figure>)}
      </div>)
      continue
    }
    const lines = block.split('\n')
    if (lines.length === 1 && lines[0].startsWith('## ')) content.push(<h2 key={index}>{lines[0].slice(3)}</h2>)
    else if (lines.every((line) => line.startsWith('- '))) content.push(<ul key={index}>{lines.map((line, lineIndex) => <li key={lineIndex}>{line.slice(2)}</li>)}</ul>)
    else content.push(<p key={index}>{block}</p>)
  }

  useEffect(() => {
    if (initial) { document.getElementById('ecolink-detail')?.remove(); return }
    let alive = true
    apiGetNewsArticle(slug).then((item) => { if (alive) setArticle(item) })
      .catch((cause) => { if (alive) setError(cause instanceof Error ? cause.message : 'Không tìm thấy bài viết') })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [slug,initial])

  return <div className={styles.page}>
    <SeoHead robots={fields?.noindex || (!loading && !article) ? 'noindex,follow' : undefined} title={article ? fields?.seoTitle || `${heading} | Ecolink` : 'Tin tức | Ecolink'} description={fields?.seoDescription || article?.excerpt || 'Tin tức và cập nhật từ Ecolink.'} canonical={`/tin-tuc/${article?.slug || slug}`} image={fields?.ogImage || article?.imageUrl || (article && attachmentPreview(article)) || undefined} jsonLd={article ? buildArticleSeoSchema(article, window.location.origin) : undefined} />
    <main className={`${styles.content} ${article?.attachmentUrl ? styles.noticeContent : ''}`}>
      <nav className={styles.breadcrumb} aria-label="Đường dẫn trang"><Link to="/">Trang chủ</Link><span>›</span><Link to="/tin-tuc">Tin tức</Link><span>›</span><span aria-current="page">{heading || 'Bài viết'}</span></nav>
      {loading ? <p>Đang tải bài viết...</p> : error || !article ? <div className={styles.empty}><h1>Không tìm thấy bài viết</h1><Link to="/tin-tuc"><FiArrowLeft /> Quay lại tin tức</Link></div> :
        <article className={`${styles.article} ${article.attachmentUrl ? styles.notice : ''}`}>
          {article.attachmentUrl ? <>
            <div className={styles.noticeCategory}>{article.category}</div>
            <div className={styles.noticeMeta}><time dateTime={article.publishedAt}>Cập nhật: {newsDate(article.publishedAt)}</time></div>
          </> : <div className={styles.head}><span className={styles.category}>{article.category}</span><time dateTime={article.publishedAt}>{newsDate(article.publishedAt)}</time><span>Biên soạn bởi {fields?.author || 'Ecolink'}{fields?.author && fields.authorRole ? ' · ' + fields.authorRole : ''}</span></div>}
          <h1>{heading}</h1>
          {article.attachmentUrl && fields?.author && <p>Biên soạn bởi {fields.author} {fields.authorRole}</p>}
          {fields?.reviewer && <p>Kiểm duyệt kỹ thuật · {fields.reviewer}{fields.reviewerRole ? ' · ' + fields.reviewerRole : ''}</p>}
          {!article.attachmentUrl && <p className={styles.lead}>{article.excerpt}</p>}
          {article.imageUrl && <img className={styles.hero} {...responsive(article.imageUrl, "(max-width: 900px) 94vw, 860px")} src={article.imageUrl} alt={fields?.imageAlt || article.title} fetchPriority="high" />}
          <div className={styles.body}>{content}</div>
          {article.attachmentUrl && <div className={styles.noticeAttachment}>
            <p className={styles.noticeSource}>Nguồn tin: Công ty Cổ phần Đầu tư và Phát triển Ecolink</p>
            <a className={styles.pdfDownload} href={article.attachmentUrl} download><FiDownload aria-hidden="true" /> Tải thông báo đính kèm (PDF)</a>
            <button className={styles.pdfToggle} type="button" aria-expanded={showPdf} aria-controls="news-pdf-preview" onClick={() => setShowPdf((value) => !value)}>
              {showPdf ? 'Ẩn xem trước nội dung file đính kèm' : 'Xem trước nội dung file đính kèm'}
            </button>
            {showPdf && <div id="news-pdf-preview" className={styles.pdfPreview}>
              {attachmentPreview(article) ?
                <a href={article.attachmentUrl} target="_blank" rel="noopener noreferrer" aria-label="Mở PDF gốc trong tab mới"><img src={attachmentPreview(article)} alt={`Bản xem trước thông báo: ${article.title}`} loading="lazy" /></a> :
                <iframe src={article.attachmentUrl} title={`Xem trước PDF: ${article.title}`} loading="lazy" />}
              <p>Nếu không xem được PDF trên thiết bị này, <a href={article.attachmentUrl} target="_blank" rel="noopener noreferrer">mở file trong tab mới</a>.</p>
            </div>}
          </div>}
          <div className={styles.links}>
            {article.relatedProductUrl && <Link className={styles.primary} to={article.relatedProductUrl}>Xem sản phẩm liên quan <FiArrowRight /></Link>}
            {article.sourceUrl && <a href={article.sourceUrl} target="_blank" rel="noopener noreferrer">Nguồn tham khảo <FiExternalLink /></a>}
          </div>
          {article.related?.categories?.map(c=><p key={c.id}><Link to={c.href}>{c.name} <FiArrowRight /></Link></p>)}
          {article.related?.products.map(p=><p key={p.id}><Link to={p.href}>{p.name} <FiArrowRight /></Link></p>)}
          {!!article.related?.articles.length && <section><h2>Bài viết liên quan</h2>
            {article.related.articles.map(a=><p key={a.id}><Link to={a.href}>{a.name}</Link></p>)}
          </section>}
          <Link className={styles.back} to="/tin-tuc"><FiArrowLeft /> Xem các tin khác</Link>
        </article>}
    </main>
  </div>
}
