import type schema from './vitroPanels.json'
type Panel=(typeof schema)[number]&{cover:string;icon:string;names:string[]}
const embedded=document.getElementById('product-panels')?.textContent
const extra=document.getElementById('product-solutions')?.textContent
export const solutions:{image:string;title:string;description:string;to:string;label:string}[]=extra?JSON.parse(extra):
  await fetch('/api/public/product-solutions').then(r=>r.json()).catch(()=>[])
const panels:Panel[]=embedded?JSON.parse(embedded):await fetch('/api/public/product-panels').then(r=>r.json()).catch(()=>[])
export const antibodyNames=Object.fromEntries(panels.map(p=>[p.slug,p.names]))

export const VITRO_ANTIBODY_SOURCE = 'https://vitro.bio/en/anatomical-pathology-reagent/anatomical-pathology-immunohistochemistry-reagents-antibodies/'
export const VITRO_ANTIBODY_DESCRIPTION = 'Tìm hiểu tám nhóm kháng thể hóa mô miễn dịch được Vitro giới thiệu, xem tài liệu nhà sản xuất và các sản phẩm hiện có tại Ecolink.'
export const vitroPanelUrl = (slug: string) => `/khang-the/khang-the-vitro/${slug}`

export const VITRO_ANTIBODY_PANELS = panels
