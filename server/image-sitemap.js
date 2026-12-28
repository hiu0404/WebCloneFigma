import { statSync } from 'node:fs'
import path from 'node:path'
import { productSeoImageUrls } from '../src/lib/productSeoSchema.js'

// Input is the same public profile as the detail page. Share cards may
// intentionally lead with an installation photo. XML leads with the cover.
export function sitemapProductImages(profile, site, root) {
  const images = new Set()
  for (const value of [profile.imageUrl, ...productSeoImageUrls(profile, site)]) {
    if (typeof value !== 'string' || !value.trim()) continue
    try {
      const url = new URL(value.trim(), site)
      if (url.origin !== new URL(site).origin || url.username || url.password) continue
      url.hash = ''
      const decoded = decodeURIComponent(url.pathname)
      if (!/^\/(?:uploads|webp|images|assetsFull)\//.test(decoded) ||
          /[\\:\0]|\/\./.test(decoded) || !/\.(?:jpe?g|png|webp|avif|gif|svg)$/i.test(decoded)) continue
      const file = path.join(root, decoded.startsWith('/uploads/') ? 'public' : 'dist', decoded)
      if (!statSync(file, {throwIfNoEntry:false})?.isFile()) continue
      images.add(url.href)
    } catch { /* Ignore malformed legacy URLs without dropping the rest of the gallery. */ }
  }
  return [...images]
}
