import { publicLink } from '../src/lib/publicLinks.js'

export function legacyPublicRedirect(pathname) {
  if (!/^\/(?!\/)/.test(pathname)) return null
  const target = publicLink(pathname)
  return target !== pathname ? target : null
}
