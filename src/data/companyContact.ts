import content from './contactContent.json'

export const companyContact = content.companyContact

export function googleMapsSearch(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
}
