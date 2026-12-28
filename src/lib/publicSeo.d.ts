type Crumb = { label: string; to?: string }
export const vitroPath: string
export const vitroDossier: string
export function sharingImage(path: string): string
export function breadcrumbSchema(site: string, path: string, items: Crumb[]): Record<string, unknown>
export function vitroTrail(title?: string): Crumb[]
