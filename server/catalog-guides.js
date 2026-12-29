import { reviewedScope, variantBlocks } from './leica.js'
import { detailedPathology } from './bio-optica-four.js'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { publicProductSlug } from '../src/lib/publicLinks.js'

const editions = JSON.parse(readFileSync(new URL('./catalog-guides.json', import.meta.url), 'utf8'))
const publicEditions = Object.fromEntries(Object.entries(editions).map(([slug, edition])=>[publicProductSlug(slug),edition]))

// Advice about purchasing and documentation, never a replacement for an IFU.
const notes = {
  bench: ['Bố trí thiết bị trên bàn làm việc', 'Khi khảo sát mặt bằng, hãy đánh dấu cả phần đặt máy, vị trí để vật tư và lối tiếp cận khi bảo trì. Nếu nhiều người dùng chung bàn, nên xem xét hướng chuyển khay trong giờ làm việc đông nhất. Đối chiếu nguồn điện và điều kiện lắp đặt với tài liệu đúng phiên bản trước khi bàn giao.'],
  stainer: ['Chuẩn bị hồ sơ bàn giao máy nhuộm', 'Khoa chuyên môn và bộ phận thiết bị nên cùng rà soát danh sách khay, vị trí đặt máy và các yêu cầu bảo trì. Hồ sơ bàn giao cần phân biệt nội dung hướng dẫn sử dụng máy với trách nhiệm xác nhận quy trình chuyên môn của cơ sở.'],
  film: ['Dự toán vật tư dán phủ tiêu bản', 'Một cách so sánh chi phí là ghi số lam cần phủ trong một tháng, số cuộn phim cần dự trù và vật tư bảo trì của từng phương án. Nếu tiêu bản còn được số hóa, nên kiểm tra một bộ lam đã phủ trên máy quét hiện có để đánh giá độ phù hợp của cả hệ thống.'],
  scanner: ['Dự trù dung lượng lưu trữ ảnh toàn lam', 'Nên đo dung lượng trung bình của một nhóm tệp đại diện cho từng khổ lam, nhân với số lam dự kiến rồi tính thêm bản sao lưu. Ảnh nhiều lớp cần được tính thành nhóm riêng. Để kiểm tra khả năng trao đổi dữ liệu, hãy mở thử tệp trên chính phần mềm đọc ảnh của đơn vị và đối chiếu mã tiêu bản, thước tỷ lệ và các mức phóng đại.'],
  printer: ['Kiểm tra bản in và kết nối với phần mềm xét nghiệm', 'Khi bàn giao, có thể dùng một bộ mã giả lập gồm mã ngắn, mã dài và mã có số 0 ở đầu. Đối chiếu dữ liệu ban đầu với chữ trên vật tư và chuỗi trả về từ đầu đọc. Phần kết nối với LIS hoặc HIS cần có phạm vi công việc cụ thể cho nhà cung cấp máy in và đơn vị quản lý phần mềm.'],
  supply: ['Đối chiếu mẫu vật tư trước khi mua số lượng lớn', 'Hãy lưu lại mã trên hộp và quy cách của mẫu đã được khoa chấp thuận. Khi so sánh các báo giá, cần quy đổi về cùng đơn vị và kiểm tra số đơn vị trong mỗi hộp. Nếu thay đổi bao bì hoặc mã đặt hàng, nên đối chiếu lại với hồ sơ kỹ thuật và thiết bị đang dùng.'],
  reagent: ['Phiếu kỹ thuật, phiếu an toàn và hồ sơ lô', 'Phiếu kỹ thuật dùng để tra tên sản phẩm, mã chai và phạm vi sử dụng. Phiếu an toàn hóa chất (SDS) cung cấp thông tin về nguy cơ và yêu cầu bảo quản. Khi nhận hàng, cần đối chiếu thêm số lô và hạn dùng trên nhãn với chứng từ được giao. Các mã trong bảng phản ánh quy cách trong tài liệu hãng, tình trạng cung ứng tại Việt Nam cần được xác nhận theo từng đợt.'],
  bath: ['Cách tra bảng mã bộ bể và phụ kiện', 'Bio-Optica liệt kê bộ hoàn chỉnh, bể rời và giá lam trong cùng một phiếu kỹ thuật. Khi đọc bảng, hãy đối chiếu cột mã sản phẩm với cột đóng gói trên cùng một dòng. Phụ kiện xuất hiện trong ảnh minh họa của cả bộ chưa chắc đã nằm trong đơn vị bán của từng mã rời.'],
  scope: ['Đối chiếu cấu hình quang học khi bàn giao', 'Một danh sách cấu hình hữu ích cần ghi rõ mã thân kính, vật kính, hệ chiếu sáng và phụ kiện đi kèm từng vị trí quan sát. Nếu có camera, nên kiểm tra hình ảnh trên màn hình dự kiến sử dụng và mở lại tệp đã lưu. Với chức năng đo, cần xác nhận phạm vi hiệu chuẩn và giấy phép phần mềm được bàn giao.'],
  port: ['Kiểm tra hồ sơ theo mã bộ buồng truyền', 'Thông số trong bảng mô tả buồng của dòng sản phẩm. Để đối chiếu một bộ cụ thể, cơ sở y tế cần kiểm tra mã tham chiếu trên bao bì, vật liệu và kích thước catheter, danh mục phụ kiện và hướng dẫn sử dụng đi kèm. Việc lựa chọn và sử dụng cho từng người bệnh thuộc trách nhiệm của nhân viên y tế theo tài liệu được phê duyệt.'],
}

function specPairs(text) {
  return text.split(/\r?\n/).map(line => {
    const index = line.indexOf(':')
    return [line.slice(0,index).trim(), line.slice(index+1).trim()]
  })
}

function descriptionBlocks(text) {
  const [intro, fields] = text.replaceAll('\r\n','\n').split('Ứng dụng theo lĩnh vực:')
  const paragraphs = intro.trim().split(/\n\n+/).map(text => ({text}))
  const uses = (fields || '').trim().split('\n').filter(Boolean).map(line => {
    const pair = line.match(/^• ([^:]+): (.+)$/)
    return pair ? {heading:pair[1], text:pair[2].charAt(0).toUpperCase()+pair[2].slice(1)} : {text:line}
  })
  return { paragraphs, uses }
}

function alternatives(item, edition, catalog) {
  if (item.editorial?.disableSuggestions) return []
  return edition.related.flatMap(slug => {
    const other = catalog.find(p => p.canonicalPath === '/san-pham/'+publicProductSlug(slug) && p.status === 'active' && !p.editorial?.noindex)
    return other ? [[other.canonicalPath, reviewedScope(other) ? other.name : other.seoName || (!other.editorial?.seoTitle && editions[slug]?.headline) || other.seoTitle?.split(' | ')[0] || other.name]] : []
  })
}

// Render the editable CMS text and specs with the same mobile navigation as the rest of the catalogue.
const pathologyModels = new Map([
  ['Trimming Tech 150', ['Chọn hướng bồn rửa và đường hút hơi', 'Bổ sung camera cho bàn phẫu tích 150', 'Vui lòng cho biết hướng bồn rửa, vị trí cấp thoát nước, tuyến thải khí và nhu cầu ghi hình đại thể.']],
  ['Trimming Tech 180', ['So sánh không gian thao tác của bàn 180 và bàn 150', 'Bố trí camera trên bàn phẫu tích 180', 'Khoa cần bồn ở giữa hay ở một bên? Hãy cho biết thêm nhu cầu tích hợp thùng chất thải và camera.']],
  ['B-MACRO', ['Chú thích và lưu ảnh đại thể theo mã mẫu', 'Kết nối camera với hệ thống lưu trữ hình ảnh', 'Vui lòng gửi model bàn, thông tin về vị trí lắp camera và hệ thống lưu trữ hình ảnh dự kiến kết nối.']],
  ['WB100', ['Bố trí bể căng mô cạnh máy cắt', 'Điều nhiệt và bảo quản bể WB100', 'Khi đề nghị báo giá, khoa có thể nêu số bàn cắt cần trang bị và diện tích dự kiến dành cho mỗi bể.']],
  ['B-Print C', ['Sức chứa khay nạp và khay nhận cassette', 'Khả năng kết nối máy in với LIS', 'Vui lòng cho biết loại cassette, số lượng dự kiến mỗi ngày và cách chuyển dữ liệu từ phần mềm xét nghiệm.']],
])

function pathologyProfile(item, catalog) {
  const headings = pathologyModels.get(item.model)
  if (!headings || item.brand !== 'Bio-Optica' || item.equipmentScope !== 'pathology' ||
      !item.description || !item.specs) return
  const parts = item.description.trim().split(/(?:\r?\n){2,}/).map(text=>({text}))
  const rows = item.specs.trim().split(/\r?\n/).filter(Boolean)
  if (rows.some(row=>row.indexOf(':')<1)) return
  const specs = [['Model',item.model],['Nhà sản xuất',item.brand],...specPairs(rows.join('\n'))]
  const links = item.categorySlug === 'trimmingtech' && !item.editorial?.disableSuggestions
    ? catalog.filter(p=>p.id!==item.id && p.status==='active' && !p.editorial?.noindex &&
      p.categorySlug===item.categorySlug && p.brand===item.brand && p.equipmentScope==='pathology')
      .map(p=>[p.canonicalPath,p.seoName || p.name]) : []
  const enhanced = detailedPathology(item,parts,specs,links)
  if (enhanced) return enhanced
  const sections = [
    {id:'tong-quan',title:'Ứng dụng của '+item.model+' trong giải phẫu bệnh',blocks:parts.slice(0,1)},
    ...(parts[1] ? [{id:'lua-chon',title:headings[0],blocks:[parts[1]]}] : []),
    {id:'thong-so',title:'Thông số kỹ thuật của '+item.model,blocks:[{table:'specs'}]},
    ...(parts[2] ? [{id:'cau-hinh',title:headings[1],blocks:parts.slice(2)}] : []),
    ...(links.length ? [{id:'tham-khao',title:'Bàn phẫu tích và camera đại thể liên quan',blocks:[{links}]}] : []),
    {id:'bao-gia',title:'Yêu cầu báo giá '+item.model,blocks:[{text:headings[2],links:[['/lien-he','Liên hệ Ecolink để nhận báo giá']]}]},
  ]
  return {next:{...item},guide:{manufacturer:item.brand,category:item.categoryLabel || item.name,
    mobileContact:true,specs,facts:specs.slice(0,4),sections}}
}

export function catalogProfile(item, catalog) {
  if (!Object.hasOwn(publicEditions, item.slug)) return pathologyProfile(item, catalog)
  const e = publicEditions[item.slug]
  const scope = reviewedScope(item)
  if (item.name !== e.name && item.name !== scope?.cardName) return
  if (['id','brand','model','sku'].some(k => (item[k] || '') !== e[k])) return
  const source = [item.description,item.specs,item.pdfUrl,item.manufacturerUrl].join('\n').replaceAll('\r\n','\n')
  if (createHash('sha256').update(source).digest('hex') !== e.review) return

  const { paragraphs, uses } = descriptionBlocks(item.description)
  const [noteTitle, note] = notes[e.family]
  const goods = ['supply','reagent','bath','port'].includes(e.family)
  const pairs = specPairs(item.specs)
  const maker = pairs.find(([k])=>/^(Hãng|Nhà) sản xuất$/.test(k))?.[1] || item.brand
  const manufacturer = maker.replace(/, (Đức|Canada|Tây Ban Nha)$/, '')
  const details = pairs.filter(([k])=>!['Model','Hãng sản xuất','Nhà sản xuất'].includes(k) && !(e.packs && k==='Quy cách'))
  details.push(...(e.properties || []))
  if (e.packs) details.push(['Quy cách',e.packs.map(([code,size])=>code+' ('+size+')').join(', ')])
  const identifier = pairs.find(([k])=>k==='Model') || ['Sản phẩm',e.label]
  const facts = [identifier, ['Thương hiệu',item.brand], ...details.filter(([k,v])=>v.length<85 && !/^(Dòng sản phẩm|Loại vật tư|Loại hóa chất|Xuất xứ)/.test(k)).slice(0,2)]
  const links = alternatives(item,e,catalog)
  const extra = paragraphs.splice(2)
  const sections = [
    {id:'tong-quan',title:'Tổng quan về '+e.label,blocks:paragraphs},
    {id:'lua-chon',title:e.heading,blocks:[{text:e.example},...variantBlocks(item)]},
    {id:'thong-so',title:(goods?'Đặc điểm và quy cách ':'Thông số kỹ thuật ')+e.label,blocks:[{table:'specs'}]},
    {id:'doi-chieu',title:goods?'Cách đối chiếu khi đặt hàng':'Các điểm cần kiểm tra khi chọn cấu hình',blocks:[
      {heading:'Đối chiếu '+e.label+' với nhu cầu của đơn vị',columns:['Hạng mục','Nội dung cần đối chiếu'],rows:e.criteria},
      ...(e.packs?[{heading:'Mã đặt hàng Bio-Optica',columns:['Mã sản phẩm','Dung tích chai'],rows:e.packs}]:[]),
      ...extra,
    ]},
    ...(uses.length ? [{id:'ung-dung',title:'Ứng dụng của '+e.label,blocks:uses}] : []),
    {id:'tai-lieu',title:noteTitle,blocks:[{text:note}]},
    ...(links.length ? [{id:'tham-khao',title:'Sản phẩm liên quan để tham khảo',blocks:[{links}]}] : []),
    {id:'bao-gia',title:'Yêu cầu báo giá '+e.label,blocks:[{text:e.request},
      {text:'Để Ecolink lập báo giá, vui lòng cho biết số lượng, nơi nhận và thời gian dự kiến giao hàng.',links:[['/lien-he','Liên hệ Ecolink để được tư vấn và nhận báo giá']]}]},
  ]
  const next = {...item}
  if (e.headline && !item.editorial?.heading && !item.seoName) next.seoName = e.headline
  if (e.headline && !item.editorial?.seoTitle && item.seoTitle===e.originalTitle) next.seoTitle = e.headline+' | Ecolink'
  return {next,guide:{manufacturer,includeSku:true,...(e.mpn ? {mpn:e.mpn} : {}),category:item.categoryLabel || item.name, mobileContact:true,
    specs:[identifier,['Nhà sản xuất',maker],...details],facts,sections}}
}
