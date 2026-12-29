const json = typeof document === 'undefined' ? null : document.getElementById('responsive-images')?.textContent
const images: Record<string,[number,number,string]> = JSON.parse(json || '{}')

export function responsive(url: string, sizes = '(max-width: 600px) 92vw, 360px') {
  if (!Object.prototype.hasOwnProperty.call(images,url)) return {}
  const [width,height,srcSet] = images[url]
  return srcSet ? {width,height,srcSet,sizes} : {width,height}
}

// Read the heading once, before React replaces the public HTML.
export const initialPage = typeof document === 'undefined' ? null : {
  path: location.pathname,
  title: document.querySelector('#root main h1')?.textContent?.trim(),
}
