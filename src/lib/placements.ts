import { useEffect, useState } from 'react'
import type { ApplicationGroup } from './MicroscopeApplications'

export type Card = {
  name:string; href:string; brand?:string; model?:string; image?:string; slugs:string[]
}
type View = { cards: Card[]; groups: ApplicationGroup[] }
// The public snapshot travels with the document so category navigation does
// not depend on the admin session or another round trip.
const views: Record<string, View> = JSON.parse(
  typeof document === 'undefined' ? '{}' : document.getElementById('product-placements')?.textContent || '{}',
)

export function usePlacements(area:string, slug:string, base:Map<string,number>, existing:string[] = []) {
  const [snapshot,setSnapshot] = useState(views)
  useEffect(()=>{
    // Vite serves a plain shell during local editing.
    if (!import.meta.env.DEV) return
    const request=new AbortController()
    fetch('/api/public/placements',{signal:request.signal}).then(async r=>{
      if (r.ok) setSnapshot(await r.json())
    }).catch(()=>{})
    return ()=>request.abort()
  },[])
  const view = snapshot[area]
  const counts = new Map(base)
  for (const item of view?.cards || []) {
    for (const s of item.slugs) {
      if (s===slug && existing.includes(item.href)) continue
      counts.set(s,(counts.get(s) || 0)+1)
    }
  }
  const cards = (view?.cards || []).filter(c=>c.slugs.includes(slug) && !existing.includes(c.href))
  return {cards,counts,groups:slug==='all'?view?.groups:undefined}
}
