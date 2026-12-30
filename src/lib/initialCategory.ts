// Capture once in the entry bundle, before createRoot replaces the server markup.
// A client-side navigation must never inherit another route's heading or SEO.
function readCategory() {
  const main = document.querySelector('#root .seo-initial-category')
  const title = main?.querySelector('h1')?.textContent?.trim()
  const canonical = location.pathname
  const link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!main || !title || !link || new URL(link.href, location.origin).pathname !== canonical) return
  const breadcrumbs = Array.from(main.querySelectorAll('nav[aria-label="Breadcrumb"] > *'), el => ({
    label: el.textContent || '', to: el.getAttribute('href') || undefined,
  }))
  if (!breadcrumbs.length) return
  return {
    title, canonical, breadcrumbs, entryKey: history.state?.key || 'default',
    metadata: { title: document.title, description: document.querySelector<HTMLMetaElement>('meta[name="description"]')?.content || '' },
    noindex: document.querySelector<HTMLMetaElement>('meta[name="robots"]')?.content.includes('noindex'),
  }
}

export const initialCategory = typeof document === 'undefined' ? undefined : readCategory()
