// Public membership is independent of the CMS tree used for URLs and breadcrumbs.
const copy = {
  "/kinh-hien-vi": {
    "heading": "Kính hiển vi Leica",
    "title": "Kính hiển vi Leica cho xét nghiệm, nghiên cứu và công nghiệp",
    "description": "Chọn kính hiển vi Leica theo mẫu quan sát và ứng dụng, từ đọc tiêu bản, nuôi cấy tế bào đến kiểm tra vật liệu, giám định và vi phẫu laser."
  },
  "/kinh-hien-vi/kinh-hien-vi-quang-hoc": {
    "heading": "Kính hiển vi quang học Leica",
    "title": "Kính hiển vi quang học Leica thẳng đứng, đảo ngược và soi nổi",
    "description": "So sánh kính hiển vi thẳng đứng, đảo ngược và soi nổi Leica theo cách đặt mẫu, nhu cầu quan sát tiêu bản, tế bào hoặc bề mặt linh kiện."
  },
  "/kinh-hien-vi/kinh-hien-vi-quang-hoc/kinh-hien-vi-thang-dung": {
    "heading": "Kính hiển vi thẳng đứng Leica",
    "title": "Kính hiển vi thẳng đứng Leica cho mô học và giảng dạy",
    "description": "Chọn DM500, DM750 cho thực hành, Visoria B, DM4 B và DM6 B cho quan sát mô hoặc tìm hệ vi phẫu laser LMD6 và LMD7."
  },
  "/kinh-hien-vi/kinh-hien-vi-quang-hoc/kinh-hien-vi-dao-nguoc": {
    "heading": "Kính hiển vi đảo ngược Leica",
    "title": "Kính hiển vi đảo ngược Leica cho tế bào và vật liệu",
    "description": "Phân biệt kính đảo ngược cho nuôi cấy tế bào với kính kim tương. Xem DMi1, DM IL LED, Mateo, THUNDER Imager Cell, DM ILM và DMi8 M/C/A."
  },
  "/kinh-hien-vi/kinh-hien-vi-quang-hoc/kinh-hien-vi-soi-noi": {
    "heading": "Kính hiển vi soi nổi Leica",
    "title": "Kính hiển vi soi nổi Leica cho kiểm tra linh kiện",
    "description": "Tìm hiểu kính soi nổi Leica Ivesta 3 cho quan sát bề mặt và thao tác trên linh kiện. Chọn khoảng làm việc và chiếu sáng theo kích thước mẫu."
  },
  "/kinh-hien-vi/kinh-hien-vi-ky-thuat-so": {
    "heading": "Kính hiển vi kỹ thuật số Leica",
    "title": "Kính hiển vi kỹ thuật số Leica DVM6 A và Mateo",
    "description": "So sánh DVM6 A để kiểm tra bề mặt với Mateo TL và Mateo FL để quan sát nuôi cấy tế bào. Xem ứng dụng và cấu hình của từng dòng kính."
  }
}

export function scopeSeo(path, rows) {
  const entry = copy[path]
  if (!entry || !rows.length || !rows.every(p => p.brand === 'Leica Microsystems')) return
  return {...entry, title:entry.title + ' | Ecolink'}
}

export function scopeModel(item) {
  return item.id === 'fcjckll1dnjy' && item.model === 'THUNDER' ? 'THUNDER Imager Cell' : item.model
}

export function scopeList(scopes, comparison, categories, slug='all') {
  const active = new Set(categories.filter(c=>c.status==='active').map(c=>c.slug))
  const parents = new Map(categories.map(c=>[c.slug,c.parentSlug]))
  const byPath = new Map()
  const extra = p => !p.excludeDigital && slug==='digital-microscopes' && p.id==='jopto8gur3t4' &&
    p.categorySlug==='kinh-hien-vi-dao-nguoc' && p.model==='Mateo FL, Mateo TL'
  function add(item) {
    if (!item.slug || item.status!=='active' || item.editorial?.noindex) return
    if (!byPath.has(item.slug)) byPath.set(item.slug,item)
  }
  for (const item of scopes) {
    const group = item.categorySlug
    const parent = parents.get(group)
    if (!active.has(group) || (parent && !active.has(parent))) continue
    if (slug==='all' || slug===group || slug===parent || (active.has(slug) && extra(item))) add(item)
  }
  // Comparison rows are vetted at the API boundary against the forensic source.
  if (slug==='all') comparison.forEach(add)
  return [...byPath.values()].sort((a,b)=>Number(extra(a))-Number(extra(b)) ||
    (a.sortOrder??Infinity)-(b.sortOrder??Infinity) ||
    (a.createdAt||a.updatedAt||0)-(b.createdAt||b.updatedAt||0))
}
