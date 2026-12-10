import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FiArrowLeft, FiArrowRight, FiExternalLink } from 'react-icons/fi'
import { SeoHead } from '../components/SeoHead'
import { newsDate, type NewsArticle } from '../data/news'
import { apiGetNewsArticle } from '../services/newsService'
import styles from './NewsDetailPage.module.css'

export default function NewsDetailPage() {
  const { slug = '' } = useParams()
  return <NewsArticleView key={slug} slug={slug} />
}

function NewsArticleView({ slug }: { slug: string }) {
  const [article, setArticle] = useState<NewsArticle | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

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
            <img src={item[2]} alt={item[1] || article?.title || ''} loading="lazy" />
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
    let alive = true
    apiGetNewsArticle(slug).then((item) => { if (alive) setArticle(item) })
      .catch((cause) => { if (alive) setError(cause instanceof Error ? cause.message : 'Không tìm thấy bài viết') })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [slug])

  return <div className={styles.page}>
    <SeoHead title={article ? `${article.title} | Ecolink` : 'Tin tức | Ecolink'} description={article?.excerpt || 'Tin tức và cập nhật từ Ecolink.'} canonical={`/tin-tuc/${slug}`} image={article?.imageUrl || undefined} />
    <main className={styles.content}>
      <nav className={styles.breadcrumb} aria-label="Đường dẫn trang"><Link to="/">Trang chủ</Link><span>›</span><Link to="/tin-tuc">Tin tức</Link><span>›</span><span aria-current="page">{article?.title || 'Bài viết'}</span></nav>
      {loading ? <p>Đang tải bài viết...</p> : error || !article ? <div className={styles.empty}><h1>Không tìm thấy bài viết</h1><Link to="/tin-tuc"><FiArrowLeft /> Quay lại tin tức</Link></div> :
        <article className={styles.article}>
          <div className={styles.head}><span className={styles.category}>{article.category}</span><time dateTime={article.publishedAt}>{newsDate(article.publishedAt)}</time><span>Biên soạn bởi Ecolink</span></div>
          <h1>{article.title}</h1>
          <p className={styles.lead}>{article.excerpt}</p>
          {article.imageUrl && <img className={styles.hero} src={article.imageUrl} alt={article.title} />}
          <div className={styles.body}>{content}</div>
          <div className={styles.links}>
            {article.relatedProductUrl && <Link className={styles.primary} to={article.relatedProductUrl}>Xem sản phẩm liên quan <FiArrowRight /></Link>}
            {article.sourceUrl && <a href={article.sourceUrl} target="_blank" rel="noopener noreferrer">Nguồn tham khảo <FiExternalLink /></a>}
          </div>
          <Link className={styles.back} to="/tin-tuc"><FiArrowLeft /> Xem các tin khác</Link>
        </article>}
    </main>
  </div>
}
