const API_PORT = Number(import.meta.env.VITE_API_PORT) || 5175

function envReferencesLoopback(base: string): boolean {
  return /\blocalhost\b|127\.0\.0\.1|\[::1\]/i.test(base)
}

function pageIsPublicOrigin(): boolean {
  if (typeof window === 'undefined') return false
  const h = window.location.hostname
  return h !== 'localhost' && h !== '127.0.0.1' && h !== '[::1]'
}

function resolveApiBase(): string {
  // Dev: same-origin paths -> Vite proxies /api and /uploads.
  if (import.meta.env.DEV) return ''

  const raw = import.meta.env.VITE_API_BASE as string | undefined
  if (raw !== undefined) {
    const trimmed = String(raw).trim()
    if (trimmed === '' || trimmed === '/' || trimmed === '.') return ''
    const fromEnv = trimmed.replace(/\/$/, '')
    if (fromEnv && !(pageIsPublicOrigin() && envReferencesLoopback(fromEnv))) return fromEnv
  }

  // Production default: relative /api and /uploads behind the same reverse proxy.
  if (typeof window !== 'undefined') return ''

  return `http://localhost:${API_PORT}`
}

let cachedBase: string | null = null

export function apiBase(): string {
  if (cachedBase == null) cachedBase = resolveApiBase()
  return cachedBase
}

export function apiUrl(path: string) {
  const p = path.startsWith('/') ? path : `/${path}`
  return `${apiBase()}${p}`
}

// One editor tab holds its own optimistic concurrency token for each collection.
const versions = new Map<string,string>()
export async function catalogFetch(url:string, init:RequestInit = {}) {
  const match = new URL(url, window.location.origin).pathname.match(/\/api\/(admin\/news|products|categories|microscopes|microscope-categories|brands|forensic-products|picc-products)(?:\/|$)/)
  if (!match || !window.location.pathname.startsWith('/admin') || url.endsWith('/upload-image')) return fetch(url,init)
  const key=match[1]
  const headers=new Headers(init.headers)
  const writing=!!init.method && init.method!=='GET'
  const token=versions.get(key)
  if (writing && !token) throw new Error('Hãy tải lại danh sách trước khi lưu.')
  headers.set('X-Catalog-Version',writing ? token! : 'read')
  if (!writing) versions.delete(key)
  const response=await fetch(url,{...init,headers}).catch(error=>{
    if (!writing) window.dispatchEvent(new Event('catalog-load-failed'))
    throw error
  })
  if (!writing && !response.ok) window.dispatchEvent(new Event('catalog-load-failed'))
  const next=response.headers.get('X-Catalog-Version')
  if (response.ok && next) versions.set(key,next)
  return response
}
