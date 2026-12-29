import { publicLink } from '../src/lib/publicLinks.js'
import { installationNewsPath } from '../src/lib/newsListing.js'

export function legacyPublicRedirect(pathname) {
  if (!/^\/(?!\/)/.test(pathname)) return null
  const target = publicLink(pathname)
  return target !== pathname ? target : null
}

export function retiredPublicRoute(pathname, searchParams) {
  if (pathname === '/') {
    const search = searchParams.get('s')?.trim()
    if (searchParams.has('wc-ajax') || search === '{search_term_string}') return { status: 410 }
    if (search) return { status: 301, target: '/tim-kiem?' + new URLSearchParams({ q: search }) }
  }
  if (/^\/comments\/feed\/?$/.test(pathname)) return { status: 410 }
  if (/^\/thiet-bi-da-trien-khai\/?$/.test(pathname)) return { status: 301, target: installationNewsPath }
  if (pathname.startsWith('/thiet-bi-da-trien-khai/')) return { status: 410 }
  return null
}
