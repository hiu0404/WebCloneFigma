import { Link, useLocation } from 'react-router-dom'
import { Breadcrumb } from '../components/Breadcrumb'
import { CategorySeo } from '../components/CategorySeo'
import { catalogLookups } from '../data/catalogLookup'

export default function CatalogLookupPage() {
  const { pathname } = useLocation()
  const page = catalogLookups[pathname]
  const breadcrumbs = [
    { label: 'Trang chủ', to: '/' },
    { label: page.parentLabel, to: page.parent },
    { label: page.title },
  ]
  return <main style={{ maxWidth: 960, margin: '48px auto', padding: '0 24px' }}>
    <CategorySeo title={page.title} description={page.description} canonical={pathname} breadcrumbs={breadcrumbs} noindex />
    <Breadcrumb items={breadcrumbs} />
    <h1>{page.title}</h1>
    <p>{page.description}</p>
    <p><Link to={page.parent}>{page.parentLabel}</Link> · <Link to="/lien-he">Liên hệ Ecolink</Link></p>
  </main>
}
