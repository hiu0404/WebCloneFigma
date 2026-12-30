// Permanent catalogue identities, reviewed against the published category cards.
// Keep the numbers stable. They identify editable groups, not their order.
const definitions = [
  [1, 'equipment', 'Phẫu tích bệnh phẩm và chụp ảnh đại thể', ['t7636qy7zeh2','z8i93a0nn2si','1ve2h3474wmd']],
  [2, 'equipment', 'In mã định danh trên cassette và lam kính', ['x5naegdv6pws','2i1pwglz90ka','lnykovxw3295','167ag83tli52']],
  [3, 'equipment', 'Căng lát cắt mô trước khi đưa lên lam', ['qm9oxfszc4j2']],
  [4, 'equipment', 'Nhuộm hóa mô miễn dịch', ['kvns9yu4lmqy']],
  [5, 'equipment', 'Dán lamen tự động', ['beuvhzwx91j1']],
  [6, 'equipment', 'Quét và số hóa tiêu bản mô bệnh học', ['ia7ccxoa03z3','6pgnovr83cvu','c9lrs814ek2f','o25wyg9e0pjy']],

  [7, 'histology', 'Phẫu tích và chuẩn bị mẫu mô pháp y', ['mkkxn56lp8qp']],
  [8, 'histology', 'Định danh mẫu mô và tiêu bản giám định', ['2i1pwglz90ka','167ag83tli52']],
  [9, 'histology', 'Xử lý mô và đúc khối parafin', ['esa97g9i6in7','hteisb71v0nc']],
  [10, 'histology', 'Căng lát cắt và sấy tiêu bản', ['7jmcy66xtmse','6ee8xhiah749']],
  [11, 'histology', 'Nhuộm hóa mô miễn dịch và dán lamen', ['kvns9yu4lmqy','qz22b9zwuw5h']],
  [12, 'histology', 'Số hóa tiêu bản phục vụ giám định vi thể', ['kbog7oe1kd5r','6pgnovr83cvu','c9lrs814ek2f']],

  [13, 'forensic-science', 'So sánh dấu vết trên đầu đạn và vỏ đạn', ['7yje5e70ep7d']],

  [14, 'consumables', 'Lưu giữ mẫu mô trong cassette', ['u4apz8mzvuqd','5wbg1qw73wml']],
  [15, 'consumables', 'Đúc khối mô bằng parafin', ['ghcqeiar20qw','bl9oudmlze4w']],
  [16, 'consumables', 'Chuẩn bị lam kính và phủ lamen', ['9n3eil6kr1hd','ptgc9syjril7']],
  [17, 'consumables', 'Nhuộm tiêu bản bằng bể và giá nhuộm', ['rlxp45qtnhur','nadf5ia2f5eu','67k4r3zk9a23']],

  [18, 'chemicals', 'Nhuộm mô thường quy bằng hematoxylin và eosin (H&E)', ['hb7dhxb3cotn','t03d173qc7so']],
  [19, 'chemicals', 'Nhuộm tế bào học Papanicolaou (Pap)', ['sn5f1w9dscvm','7x7nztsispg8','vsgqfr2txkb5']],
  [20, 'chemicals', 'Nhuộm axit periodic – Schiff (PAS)', ['10ht9nuddidr','qe9eeg59vmor']],

  [21, 'antibodies', 'Hóa mô miễn dịch trong bệnh lý mô lympho', ['emhnogksl16g']],
  [22, 'antibodies', 'Bệnh lý phổi và màng phổi', ['kyovo99x2yry']],
  [23, 'antibodies', 'Bệnh lý mô mềm', ['6p87v1byim31']],
  [29, 'antibodies', 'Bệnh lý hệ thần kinh', ['3v7pltutg6m2']],
  [30, 'antibodies', 'Bệnh lý hệ tiết niệu', ['w62p6yjx4oji']],
  [24, 'antibodies', 'Bệnh lý nội tiết ở tuyến giáp và tuyến yên', ['8ychwkec9gcn','vdi7bpk1reft']],
  [25, 'antibodies', 'Hóa mô miễn dịch trong bệnh truyền nhiễm', ['cdw3i3kkyaar']],

  [26, 'intensive-care', 'Tiếp cận tĩnh mạch bằng buồng cấy kích thước nhỏ', ['i7cozpddj7xf']],
  [27, 'intensive-care', 'Tiếp cận tĩnh mạch bằng buồng cấy dạng thấp', ['yulpuptwkc3g','sasxwg5q4mls','i67szgdtbsqj']],
  [28, 'intensive-care', 'Buồng cấy dòng POWER hỗ trợ tiêm thuốc cản quang tùy cấu hình', ['3qse96487cxq','i67szgdtbsqj']],
]

export const industryGroups = definitions.map(([number,sector,label,ids])=>({
  key:'app-eca10000-0000-4000-8000-'+String(number).padStart(12,'0'),
  sector, label, ids,
}))

// Match both immutable CMS identity and reviewed destination. A replaced profile needs review.
const destinations = new Map([
  ['product:mkkxn56lp8qp', '/san-pham/ban-phau-tich-benh-pham'],
  ['product:esa97g9i6in7', '/san-pham/may-xu-ly-mo'],
  ['product:hteisb71v0nc', '/san-pham/may-duc-benh-pham'],
  ['product:7jmcy66xtmse', '/san-pham/be-cang-mo'],
  ['product:6ee8xhiah749', '/san-pham/ban-say-tieu-ban'],
  ['product:kvns9yu4lmqy', '/san-pham/may-nhuom-hoa-mo-mien-dich-tu-dong-vitrostainer'],
  ['product:beuvhzwx91j1', '/san-pham/may-dan-lamen-tu-dong-ipi-pathomat'],
  ['product:qz22b9zwuw5h', '/san-pham/may-dan-lamen-tung-lam-ipi-pathoslide'],
  ['product:kbog7oe1kd5r', '/san-pham/may-quet-tieu-ban-tu-dong-tissuescope-le'],
  ['product:ia7ccxoa03z3', '/san-pham/may-quet-tieu-ban-tu-dong-tissuescope-le120'],
  ['product:6pgnovr83cvu', '/san-pham/may-quet-tieu-ban-tu-dong-vx504'],
  ['product:c9lrs814ek2f', '/san-pham/may-quet-tieu-ban-tu-dong-ht540'],
  ['product:x5naegdv6pws', '/san-pham/may-in-ma-vach-cassette-uc-600'],
  ['product:2i1pwglz90ka', '/san-pham/may-in-ma-vach-cassette-uc-160'],
  ['product:167ag83tli52', '/san-pham/may-in-ma-vach-lam-kinh-us-100'],
  ['product:9n3eil6kr1hd', '/san-pham/lam-kinh-tich-dien-duong-pci'],
  ['product:ptgc9syjril7', '/san-pham/lamen-phu-lam-kinh'],
  ['product:u4apz8mzvuqd', '/san-pham/casette-co-nap'],
  ['product:5wbg1qw73wml', '/san-pham/cassette-khong-co-nap'],
  ['product:ghcqeiar20qw', '/san-pham/sap-parafin'],
  ['product:bl9oudmlze4w', '/san-pham/khuon-duc-inox-co-the-tai-su-dung'],
  ['product:hb7dhxb3cotn', '/san-pham/mayer-hematoxylin'],
  ['product:t03d173qc7so', '/san-pham/dung-dich-eosin-y-trong-con-0-5'],
  ['product:sn5f1w9dscvm', '/san-pham/harris-hematoxylin'],
  ['product:vsgqfr2txkb5', '/san-pham/papanicolaou-ea50'],
  ['product:7x7nztsispg8', '/san-pham/papanicolaou-og6'],
  ['product:10ht9nuddidr', '/san-pham/dung-dich-periodic-acid-1'],
  ['product:qe9eeg59vmor', '/san-pham/thuoc-thu-schiff-reagent-hotchkiss-mcmanus'],
  ['product:emhnogksl16g', '/khang-the/khang-the-vitro/benh-ly-mo-lympho'],
  ['product:kyovo99x2yry', '/khang-the/khang-the-vitro/benh-ly-phoi-mang-phoi'],
  ['product:6p87v1byim31', '/khang-the/khang-the-vitro/benh-ly-mo-mem'],
  ['product:3v7pltutg6m2', '/khang-the/khang-the-vitro/benh-ly-than-kinh'],
  ['product:w62p6yjx4oji', '/khang-the/khang-the-vitro/benh-ly-tiet-nieu'],
  ['product:8ychwkec9gcn', '/khang-the/khang-the-vitro/benh-ly-tuyen-giap'],
  ['product:vdi7bpk1reft', '/khang-the/khang-the-vitro/benh-ly-tuyen-yen'],
  ['product:cdw3i3kkyaar', '/khang-the/khang-the-vitro/benh-truyen-nhiem'],
  ['product:o25wyg9e0pjy', '/san-pham/may-quet-tieu-ban-tissuescope-iq-huron'],
  ['product:rlxp45qtnhur', '/san-pham/bo-be-nhuom-lien-hoan-12-be-bio-optica-10-10'],
  ['product:nadf5ia2f5eu', '/san-pham/be-nhuom-tieu-ban-300ml-bio-optica-10-30'],
  ['product:67k4r3zk9a23', '/san-pham/gia-nhuom-tieu-ban-25-lam-bio-optica-10-42'],
  ['product:t7636qy7zeh2', '/san-pham/ban-phau-tich-trimming-tech-150'],
  ['product:z8i93a0nn2si', '/san-pham/ban-phau-tich-trimming-tech-180'],
  ['product:1ve2h3474wmd', '/san-pham/camera-chup-anh-dai-the-b-macro'],
  ['product:qm9oxfszc4j2', '/san-pham/be-cang-mo-tron-wb100'],
  ['product:lnykovxw3295', '/san-pham/may-in-laser-cassette-b-print-c'],
  ['forensic:7yje5e70ep7d', '/san-pham/kinh-hien-vi-so-sanh-fs-c-fs-m'],
  ['picc:i7cozpddj7xf', '/san-pham/healthport-minimax'],
  ['picc:yulpuptwkc3g', '/san-pham/healthport-lp'],
  ['picc:sasxwg5q4mls', '/san-pham/healthport-plp'],
  ['picc:3qse96487cxq', '/san-pham/healthport-power-ti'],
  ['picc:i67szgdtbsqj', '/san-pham/healthport-power-lpt'],
])

export function reviewedGroups(product, roots) {
  if (destinations.get(product.type+':'+product.id)!==product.href) return []
  return industryGroups.filter(g=>roots.includes(g.sector) && g.ids.includes(product.id))
}
