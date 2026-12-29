import { publicEquipmentSlug } from '../lib/publicCategoryPaths.js'
// A second view of the equipment catalogue. Products retain their original CMS
// records and canonical URLs. Editorial defaults never overwrite CMS data.
export const histologyPath = '/giam-dinh-vi-the-phap-y'
export const histologyLabel = 'Giám định vi thể/ Pháp y'
export const histologyTitle = 'Thiết bị giám định vi thể và pháp y'
export const histologyDescription = 'Tìm thiết bị giám định vi thể và pháp y theo nhu cầu định danh mẫu mô, chuẩn bị lam kính, hoàn thiện tiêu bản và số hóa hình ảnh phục vụ nghiên cứu.'
export const histologyIntro = 'Trong giám định pháp y, một hồ sơ có thể gồm nhiều mẫu mô lấy từ các vị trí khác nhau. Mã trên cassette và lam kính giúp đối chiếu từng tiêu bản với khối mô gốc. Dưới đây là các thiết bị hỗ trợ định danh mẫu, chuẩn bị tiêu bản và số hóa hình ảnh vi thể phục vụ nghiên cứu, đào tạo.'

export function histologyFilterUrl(slug) {
  return histologyPath + '?nhom=' + encodeURIComponent(publicEquipmentSlug(slug))
}

// This is a catalogue placement rule, not an inactive status. Match record IDs
// so a rename keeps the placement and similar models (e.g. LE120) are unaffected.
const histologyOnlyIds = new Set([
  'mkkxn56lp8qp', // Trimming Tech 130
  'esa97g9i6in7', // B-PRO450
  'hteisb71v0nc', // BEC150 + BCP170
  '7jmcy66xtmse', // WB1770
  '6ee8xhiah749', // PC800
  'qz22b9zwuw5h', // IPI Pathoslide
  'kbog7oe1kd5r', // TissueScope LE
])

export function histologyOnly(item) {
  return histologyOnlyIds.has(item.id)
}

const pathologyOnlyIds = new Set([
  'beuvhzwx91j1', // IPI Pathomat
  'ia7ccxoa03z3', // Huron TissueScope LE120
  'x5naegdv6pws', // Citotest UC-600
  'o25wyg9e0pjy', // Huron TissueScope iQ
])

export function pathologyOnly(item) {
  return pathologyOnlyIds.has(item.id) || item.equipmentScope === 'pathology'
}

export function visibleEquipment(products, categories) {
  const parent = categories.find(item => item.slug === 'equipment' && (item.status ?? 'active') === 'active')
  const children = new Set(parent?.children?.filter(item => (item.status ?? 'active') === 'active').map(item => item.slug))
  return products.filter(item => (item.status ?? 'active') === 'active' &&
    (item.parentCategorySlug ?? item.category ?? 'equipment') === 'equipment' &&
    children.has(item.categorySlug || item.categoryId))
}

const notes = new Map([
  ['mkkxn56lp8qp', 'Tại bàn phẫu tích TrimmingTech130, người giám định có thể chọn vùng mô cần khảo sát và đối chiếu vị trí lấy mẫu với mã hồ sơ trước khi chuyển mô vào cassette.'],
  ['esa97g9i6in7', 'Khi một ca khám nghiệm có nhiều mẫu mô, B-PRO450 hỗ trợ xử lý mô trước khi đúc khối. Mã trên từng cassette giúp đối chiếu mẫu với vị trí đã ghi trong hồ sơ.'],
  ['hteisb71v0nc', 'Hướng đặt mẫu khi đúc khối quyết định mặt mô sẽ hiện trên lát cắt. Trạm BEC150 và BCP170 giúp kỹ thuật viên định hướng mẫu và làm lạnh khối paraffin trước khi cắt.'],
  ['wmp424dz53l7', 'Máy cắt MRP2015 tạo lát cắt từ khối mô đã đúc paraffin để người giám định khảo sát cấu trúc mô tại vị trí cần đánh giá.'],
  ['7jmcy66xtmse', 'Nếp gấp trên lát cắt có thể che khuất vùng mô cần xem xét. Bể WB1770 giúp trải phẳng lát cắt trước khi kỹ thuật viên thu mẫu lên lam kính.'],
  ['6ee8xhiah749', 'Sau khi thu lát cắt lên lam, kỹ thuật viên dùng bàn sấy PC800 để làm khô các lam mô của từng hồ sơ trước khi nhuộm.'],
  ['kvns9yu4lmqy', 'Khi cần khảo sát thêm một dấu ấn trên mô, phòng xét nghiệm có thể dùng VitroStainer 42 để nhuộm hóa mô miễn dịch theo chỉ định của người phụ trách chuyên môn.'],
  ['beuvhzwx91j1', 'Với các bộ lam đã nhuộm, IPI Pathomat tự động phủ màng để chuẩn bị tiêu bản cho việc đọc và lưu hồ sơ khi quy trình của đơn vị cho phép sử dụng màng phủ.'],
  ['qz22b9zwuw5h', 'Khi chỉ cần hoàn thiện một lam được chọn để xem lại, kỹ thuật viên có thể dùng IPI Pathoslide để phủ màng cho từng tiêu bản theo quy trình của đơn vị.'],
  ['kbog7oe1kd5r', 'Trong nghiên cứu pháp y, TissueScope LE tạo bản số của lam mô để nhóm nghiên cứu cùng xem và đối chiếu vùng cần khảo sát trên một hình ảnh.'],
  ['ia7ccxoa03z3', 'Với bộ tiêu bản được phép dùng cho đào tạo, TissueScope LE120 giúp số hóa các lam để giảng viên và học viên cùng so sánh hình ảnh vi thể giữa các vị trí lấy mẫu.'],
  ['6pgnovr83cvu', 'Nhóm nghiên cứu có thể dùng VX504 để số hóa các tiêu bản được phép khai thác, lưu lại hình ảnh và xem lại vùng mô đã thảo luận trong buổi trao đổi chuyên môn.'],
  ['c9lrs814ek2f', 'HT540 giúp xây dựng bộ ảnh tiêu bản số từ những hồ sơ được phép dùng cho nghiên cứu pháp y, phục vụ đối chiếu hình thái mô và đào tạo.'],
  ['x5naegdv6pws', 'Khi nhiều khối mô thuộc cùng một hồ sơ, UC-600 giúp in mã lên cassette để phân biệt từng khối theo vị trí lấy mẫu và đối chiếu với tiêu bản tương ứng.'],
  ['2i1pwglz90ka', 'Với UC-160, kỹ thuật viên có thể in mã hồ sơ, vị trí lấy mẫu và số khối trên cassette để nhận biết từng mẫu mô trong quá trình xử lý.'],
  ['167ag83tli52', 'US-100 in thông tin nhận dạng lên lam kính để người đọc đối chiếu tiêu bản với cassette và khối mô gốc, kể cả khi một hồ sơ có nhiều lam.'],
  ['o25wyg9e0pjy', 'TissueScope iQ giúp lưu hình ảnh vi thể của những mẫu được phép sử dụng trong nghiên cứu. Nhóm chuyên môn có thể dùng lại các hình ảnh này khi trao đổi hoặc giảng dạy.'],
])

export function histologyNote(product) {
  return product.histologyNote ?? notes.get(product.id) ?? ''
}
