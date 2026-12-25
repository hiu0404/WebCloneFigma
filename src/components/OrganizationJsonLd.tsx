import { useEffect } from 'react'
import { buildOrganizationSeoSchema } from '../lib/organizationSeoSchema'

export function OrganizationJsonLd() {
  useEffect(() => {
    let node = document.head.querySelector('script[data-ecolink-organization]') as HTMLScriptElement | null
    if (!node) {
      node = document.createElement('script')
      node.type = 'application/ld+json'
      node.dataset.ecolinkOrganization = 'true'
      node.text = JSON.stringify(buildOrganizationSeoSchema(window.location.origin))
      document.head.appendChild(node)
    }
  }, [])
  return null
}
