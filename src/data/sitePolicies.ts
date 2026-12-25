import data from './sitePolicies.json'

export type SitePolicy = {
  slug: string
  title: string
  summary: string
  sections: { heading: string; paragraphs: string[]; points?: string[] }[]
}

export const sitePolicies: SitePolicy[] = data

export function findSitePolicy(slug: string | undefined) {
  return sitePolicies.find((policy) => policy.slug === slug)
}
