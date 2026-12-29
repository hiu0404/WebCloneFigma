import { sharingImage } from '../lib/publicSeo'
import { useEffect } from 'react'

type Props = {
  title: string
  description: string
  canonical?: string
  image?: string
  jsonLd?: Record<string, unknown>
  robots?: string
  twitter?: boolean
}

function setMeta(attribute: 'name' | 'property', key: string, content: string) {
  let node = document.head.querySelector(`meta[${attribute}="${key}"]`) as HTMLMetaElement | null
  if (!node) {
    node = document.createElement('meta')
    node.setAttribute(attribute, key)
    document.head.appendChild(node)
  }
  node.content = content
}

export function SeoHead({ title, description, canonical, image, jsonLd, robots, twitter }: Props) {
  useEffect(() => {
    const absoluteCanonical = canonical ? new URL(canonical, window.location.origin).href : window.location.href.split('?')[0]
    document.title = title
    setMeta('name', 'description', description)
    if (robots) setMeta('name', 'robots', robots)
    else document.head.querySelector('meta[name="robots"]')?.remove()
    setMeta('property', 'og:type', canonical?.startsWith('/tin-tuc/') ? 'article' : 'website')
    setMeta('property', 'og:title', title)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:url', absoluteCanonical)
    setMeta('property', 'og:image', new URL(image || sharingImage(new URL(absoluteCanonical).pathname), window.location.origin).href)
    if (twitter) {
      setMeta('name','twitter:card','summary_large_image')
      setMeta('name','twitter:title',title)
      setMeta('name','twitter:description',description)
      setMeta('name','twitter:image',new URL(image || sharingImage(new URL(absoluteCanonical).pathname),window.location.origin).href)
    } else {
      document.head.querySelectorAll('meta[name^="twitter:"]').forEach(node=>node.remove())
    }
    let canonicalNode = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null
    if (!canonicalNode) {
      canonicalNode = document.createElement('link')
      canonicalNode.rel = 'canonical'
      document.head.appendChild(canonicalNode)
    }
    canonicalNode.href = absoluteCanonical
    let jsonLdNode = document.head.querySelector('script[data-ecolink-seo]') as HTMLScriptElement | null
    let schema = jsonLd
    const initial = document.getElementById('ecolink-collection')
    if (initial?.textContent) {
      const collection = JSON.parse(initial.textContent)
      if (collection.url === absoluteCanonical) {
        const graph = jsonLd?.['@graph']
        schema = Array.isArray(graph) ? { ...jsonLd, '@graph': graph.map(entity =>
          entity['@type'] === 'CollectionPage' ? collection : entity
        ) } : jsonLd || collection
      } else initial.remove()
    }
    if (schema) {
      if (!jsonLdNode) {
        jsonLdNode = document.createElement('script')
        jsonLdNode.type = 'application/ld+json'
        jsonLdNode.dataset.ecolinkSeo = 'true'
        document.head.appendChild(jsonLdNode)
      }
      jsonLdNode.text = JSON.stringify(schema)
    }
    return () => {
      jsonLdNode?.remove()
      if (robots) document.head.querySelector('meta[name="robots"]')?.remove()
    }
  }, [title, description, canonical, image, jsonLd, robots, twitter])
  return null
}
