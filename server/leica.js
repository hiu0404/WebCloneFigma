import {readFileSync} from 'node:fs'

const read = file => JSON.parse(readFileSync(new URL(file,import.meta.url),'utf8'))
const {products,applications,shortcuts} = read('./leica-approved.json')
const guides = read('./catalog-guides.json')
export const leica = new Map(products.map(row=>{
  const slug = row.path.slice('/san-pham/'.length)
  const {id,brand,model} = guides[slug]
  return [id,{...row,id,slug,brand,model}]
}))
const byRef = new Map([...leica.values()].map(row=>[row.ref,row]))

export function reviewedScope(item) {
  const row = leica.get(item.id)
  return row && item.brand===row.brand && item.slug===row.slug &&
    item.model?.toLowerCase()===row.model.toLowerCase() ? row : undefined
}

export function comparisonScope(item) {
  return item.categorySlug==='giam-dinh-truyen-thong-co-hoc-sung-dan' &&
    reviewedScope(item)?.id==='7yje5e70ep7d'
}

// Resolve against the active catalogue. Never publish the comparison data or ref keys.
export function applicationGroups(items) {
  const active = new Map(items.filter(p=>p.status==='active' && !p.editorial?.noindex &&
    reviewedScope(p) && (!p.type || (comparisonScope(p) ? p.type==='forensic' : p.type==='microscope')))
    .map(p=>[p.id,p]))
  return applications.flatMap(({anchor,label,items})=>{
    const links = items.flatMap(({ref,scope,linkLabel,requiresEvidence})=>{
      const row = byRef.get(ref)
      const p = active.get(row.id)
      if (!p) return []
      // These three optional configurations have been checked against Leica documentation.
      if (requiresEvidence && !['gwbrx2mer5l7','2h8mq1ca68s4','8b2hc2r3cgc8'].includes(p.id)) return []
      return [{href:row.path,name:linkLabel || p.name,badge:requiresEvidence ? scope : undefined}]
    })
    return links.length ? [{anchor,label,links}] : []
  })
}

export function scopeNavigation(groups) {
  const published = new Map(groups.flatMap(g=>g.links.map(link=>[link.href,link.name])))
  const [comparison,laser,automation] = shortcuts
  const quick = [comparison,laser].flatMap(({anchor,label})=>{
    const count = groups.find(g=>g.anchor===anchor)?.links.length
    return count ? [{href:'/kinh-hien-vi#'+anchor,label,count}] : []
  })
  const techniques = automation.refs.flatMap(ref=>{
    const href = byRef.get(ref).path
    return published.has(href) ? [{href,name:published.get(href),badge:automation.scope}] : []
  })
  return {quick, techniques}
}

// Selection notes complement the existing specification table and editable summary.
const variants = {
  '7yje5e70ep7d': [
    'Với hệ kính so sánh độ phóng đại thấp FS C, giám định viên có thể sử dụng bộ điều khiển để thay đổi cấu hình quan sát khi đối chiếu dấu vết trên đầu đạn và vỏ đạn.',
    'Ở phiên bản FS M, giám định viên thao tác bằng tay và trực tiếp đánh giá các dấu vết. Khi chọn cấu hình, cần đối chiếu loại bàn mẫu và hệ chiếu sáng với vật chứng thường gặp.'
  ],
  '8b2hc2r3cgc8': [
    'Khi luân phiên giữa các vật kính, người dùng nên kiểm tra những vị trí mà cấu hình DM4 B có thể ghi nhận và cách hiển thị thông tin này trên phần mềm.',
    'Nếu cần lặp lại một chuỗi quan sát trên nhiều tiêu bản, hãy xác định những thao tác cần tự động hóa và đối chiếu với các bộ phận có động cơ trong cấu hình DM6 B.'
  ],
  hafusi3x0lmj: [
    'Khi quan sát từng mẫu kim tương, người dùng điều chỉnh bằng tay để chọn vùng bề mặt cần kiểm tra.',
    'Nếu cần lưu thông tin cùng ảnh bề mặt, hãy kiểm tra các vị trí có mã hóa và cách phần mềm ghi nhận thông tin đó.',
    'Với công việc kiểm tra lặp lại trên nhiều vùng mẫu, cần xác định thao tác nào sẽ được tự động hóa trong cấu hình đặt mua.'
  ],
  jopto8gur3t4: [
    'Mateo TL phù hợp khi cần theo dõi hình thái tế bào trong bình hoặc đĩa nuôi cấy bằng ánh sáng truyền qua.',
    'Khi cần quan sát thêm tín hiệu huỳnh quang, hãy đối chiếu chất đánh dấu với cấu hình quang học của Mateo FL.'
  ],
}
export function variantBlocks(item) {
  const row = reviewedScope(item)
  return row?.variantHeadings.map((heading,i)=>({heading,text:variants[item.id][i]})) || []
}
