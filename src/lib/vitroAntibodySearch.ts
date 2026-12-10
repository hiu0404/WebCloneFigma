import antibodyNames from '../data/vitroAntibodyNames.json'
import { VITRO_ANTIBODY_PANELS, vitroPanelUrl } from '../data/vitroAntibodyPanels'
import { parseVitroAntibody } from '../data/vitroAntibodies'
import { normalizeSiteSearch } from './siteSearch'

export type VitroAntibodySearchItem = {
  name: string
  fullName: string
  clone: string
  panel: string
  href: string
}

const namesByPanel = antibodyNames as Record<string, string[]>
const seen = new Set<string>()

export const vitroAntibodySearchItems: VitroAntibodySearchItem[] = VITRO_ANTIBODY_PANELS.flatMap((panel) =>
  (namesByPanel[panel.slug] || []).flatMap((fullName) => {
    const key = fullName.toLocaleLowerCase('vi')
    if (seen.has(key)) return []
    seen.add(key)
    const antibody = parseVitroAntibody(fullName)
    return [{ name: antibody.name, fullName, clone: antibody.clone, panel: panel.title, href: vitroPanelUrl(panel.slug) }]
  }),
)

export function matchesVitroAntibodySearch(query: string, fullName: string): boolean {
  const terms = normalizeSiteSearch(query).split(' ').filter((term) => term && !['khang', 'the', 'vitro'].includes(term))
  if (!terms.length) return false
  const name = normalizeSiteSearch(fullName)
  const words = name.split(' ')
  const compact = words.join('')
  return terms.every((term) => words.includes(term) || (term.length > 2 && (name.includes(term) || compact.includes(term))))
}
