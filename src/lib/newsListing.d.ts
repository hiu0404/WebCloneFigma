export const installationNewsPath: string
export const installationNewsHeading: string
export const installationNewsDescription: string
export function filterNewsListing<T extends { title: string; category?: string; excerpt?: string }>(
  articles: T[],
  params: URLSearchParams,
): T[]
export function newsListingHref(page: number, params?: URLSearchParams): string
