import { createHash } from 'node:crypto'
import { cover, factsheet, guide, heading, makerPage, seoDescription, seoTitle, summary } from './trimming-tech-130.js'

// Only upgrade reviewed public fields. A CMS edit to either long field restores both native tabs.
const hash = text => createHash('sha256').update(String(text ?? '').replaceAll('\r\n','\n')).digest('hex')
const originalPhotos = {
  "/webp/64f35d2cb93d6688b7529720395c56e086f8b958ca9974cf8663bdbc15d92a87.webp": [1086, 1448],
  "/webp/e405d103c0f8712845c60a17be8560268f1b113d6ced022c06e21bc2c8094007.webp": [1086, 1448],
  "/webp/92577943874f7a81ceae10b1cc7ac0b166ca09c5ab6e5599c4762363bf2ed50a.webp": [1086, 1448],
  "/webp/c835dcc6d008635f034e3711c520d5dd315785b1748fa35804a35bd4347d04a3.webp": [1086, 1448],
  "/webp/d6f250a4b4df3da9938473306aa441656966c0226b2e4ea45b571394a2e3a6c2.webp": [1086, 1448],
  "/webp/f864262f9fa0f2011cec2dd0eb4ca4776daaef9f126d0b457019686879f2da06.webp": [1086, 1448],
  "/webp/389e00e24de1b8da71bed1aefdbc535edc64d6cf8769e3f03e0104b777ac449e.webp": [1448, 1086],
  "/webp/c42c48c5f1600545fd0bdd6b083593eb4c9ec9b548363e37b002804c8df99d94.webp": [1448, 1086],
  "/webp/b44742756bc82667c731a28e710191bf7a1ae321af5031000cb96a8e8f30cc7d.webp": [1086, 1448],
  "/webp/a591636b4da1639c2395582979da4c3fd9347518146bab46e3a02e3b813b7f5f.webp": [1448, 1086]
}

export function productProfile(item, catalog = []) {
  if (item.id !== 'mkkxn56lp8qp' || item.slug !== 'ban-phau-tich-benh-pham' ||
      item.model !== 'TrimmingTech130' || item.origin !== 'Ý' || item.brand !== 'Bio-Optica' ||
      item.name !== 'Bàn phẫu tích bệnh phẩm' || item.categorySlug !== 'trimmingtech') return item
  const next = { ...item, model: 'Trimming Tech 130', seoName: item.seoName || heading }
  if (item.seoTitle === 'Bàn phẫu tích Trimming Tech 130 Bio-Optica | Ecolink') next.seoTitle = seoTitle
  if (item.seoDescription === 'Bàn phẫu tích Trimming Tech 130 của Bio-Optica cho thao tác cắt đại thể bệnh phẩm, có hệ thống hút hơi formalin. Xem thông số và yêu cầu báo giá tại Ecolink.') next.seoDescription = seoDescription
  if (item.shortDescription === 'Bàn phẫu tích bệnh phẩm Trimming Tech 130 Bio-Optica dùng để tiếp nhận và cắt đại thể mẫu mô cố định formalin. Thiết kế thép không gỉ AISI 304 và hệ hút hơi ở mặt bàn, phía trước, phía trên hỗ trợ thao tác an toàn trong phòng giải phẫu bệnh.') next.shortDescription = summary
  if (item.manufacturerUrl === factsheet) next.manufacturerUrl = makerPage
  if (item.imageUrl === '/uploads/products/1798209712562_Eco-ban-phau-tich-benh-pham.svg') {
    next.imageUrl = cover
    next.editorial = { ...item.editorial, imageAlt: item.editorial?.imageAlt || 'Bàn phẫu tích Trimming Tech 130 của Bio-Optica với khoang thao tác và tủ chứa can phía dưới' }
    next.imageSizes = { [cover]: [1670,1402] }
  }
  for (const photo of item.installationPhotos || []) {
    if (Object.hasOwn(originalPhotos, photo.url)) {
      next.imageSizes ??= {}
      next.imageSizes[photo.url] = originalPhotos[photo.url]
    }
  }
  if (hash(item.description) === '345812f9ef628e5f116370d755bed385ccb476f3b7036f40496bd8498a8ad65d' &&
      hash(item.specs) === '488e72dc566351f980f00fc0bcec93df8644aae08626f5039cf3b2543c45c323') {
    const active = new Set(catalog.map(p => p.canonicalPath))
    const sections = guide.sections.map(section => ({ ...section, blocks: section.blocks.map(block =>
      block.links ? { ...block, links: block.links.filter(([url]) => !url.startsWith('/san-pham/') || active.has(url)) } : block
    ) }))
    next.guide = { ...guide, sections }
    next.description = sections.flatMap(s=>[s.title,...s.blocks.flatMap(b=>[b.heading,b.text])]).filter(Boolean).join('\n\n')
    next.specs = guide.specs.map(pair=>pair.join(': ')).join('\n')
  }
  return next
}
