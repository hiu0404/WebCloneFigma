export function microscopeTerms(item:{id:string;name:string;model:string;brand?:string;slug?:string;seoName?:string;seoTitle?:string}): string
export function normalizeSiteSearch(value: string): string
export function normalizeSearchTerms(value: string): string
export function matchesSiteSearch(query: string, ...fields: Array<string | undefined>): boolean
export function siteSearchRank(query: string, title: string, identifiers?: readonly string[], heading?: string): number
