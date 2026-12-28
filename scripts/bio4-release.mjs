import assert from 'node:assert/strict'
import fs from 'node:fs'
import { pathToFileURL } from 'node:url'
import { profiles, reviewedModel } from '../server/bio-optica-four.js'

const more = {
  'Trimming Tech 150': [
    ['Mặt bàn Trimming Tech 150 cao bao nhiêu?', 'Mặt bàn cao 900 mm. Chiều cao tổng thể của thiết bị là 2.330 mm, chưa tính khoảng trống dành cho đường ống phía trên.'],
    ['Bàn rộng 1.500 mm có mấy tấm đỡ đục lỗ?', 'Bản 150 có hai bồn. Một bồn có tấm đỡ bằng thép không gỉ đục lỗ tháo rời, bồn còn lại dùng để rửa.']
  ],
  'Trimming Tech 180': [
    ['Vùng làm việc của bản 180 rộng hơn bản 150 bao nhiêu?', 'Chiều rộng hữu dụng tăng từ 1.460 lên 1.760 mm, chênh lệch 300 mm. Cả hai bàn đều có chiều sâu hữu dụng 640 mm.'],
    ['Có thể đặt thùng chất thải và bồn rửa cùng một bên không?', 'Hai phiên bản tích hợp thùng có nắp trong tài liệu Bio-Optica đều bố trí thùng và bồn nước ở hai đầu đối diện nhau.']
  ],
  'WB100': [
    ['Bể WB 100 có dung tích bao nhiêu?', 'Dung tích lòng bể là 1,5 lít. Đường kính trong là 225 mm và chiều sâu là 50 mm.'],
    ['Hãng công bố độ chính xác nhiệt độ của WB100 ở điểm nào?', 'Bio-Optica nêu độ chính xác ±2 °C tại 40 °C. Dải cài đặt của bể là 30–80 °C.']
  ],
  'B-Print C': [
    ['B-Print C hỗ trợ những góc mặt in nào?', 'Theo tài liệu hãng, máy hỗ trợ cassette tiêu chuẩn có góc mặt in 30°, 35° hoặc 45°. Khoa nên đối chiếu thêm kích thước và kiểu cassette đang dùng.'],
    ['Có cần máy tính riêng để thiết lập mẫu in trên B-Print C không?', 'Máy tính tích hợp và màn hình cảm ứng cho phép thiết lập, xem trước mẫu in ngay trên thiết bị. Nếu kết nối LIS, hai bên cần xác nhận giao diện truyền dữ liệu của bệnh viện.']
  ]
}

export function update(records) {
  for (const [id,p] of Object.entries(profiles)) {
    const matches = records.filter(x=>x.id===id || x.slug===p.slug || x.legacySlugs?.includes(p.slug) ||
      (x.brand==='Bio-Optica' && x.model===p.model))
    assert.equal(matches.length,1,p.slug)
    const [x] = matches
    assert.equal(reviewedModel(x),p,p.slug)
    assert.equal(x.imageUrl,p.previous,p.slug)
    assert.ok(!x.editorial?.imageAlt && !x.editorial?.noindex && !x.editorial?.ogImage &&
      !x.editorial?.suppressFaq && x.faqs?.length===2 && x.faqs.every(f=>f.enabled!==false &&
        f.sourceUrl===x.pdfUrl && !more[x.model].some(([q])=>q===f.question)),p.slug)
  }
  return records.map(x=>{
    if (!Object.hasOwn(profiles,x.id)) return x
    const p=profiles[x.id]
    return {...x,imageUrl:p.image,editorial:{...x.editorial,imageAlt:p.alt},
      faqs:[...x.faqs,...more[x.model].map(([question,answer])=>({question,answer,enabled:true,sourceUrl:x.pdfUrl}))]}
  })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file='server/data/products.json'
  const original=fs.readFileSync(process.argv[2],'utf8')
  const result=JSON.stringify(update(JSON.parse(original)),null,2)+'\n'
  const restore=process.argv[3]==='--restore'
  const current=fs.readFileSync(file,'utf8')
  if (!restore || current!==original) {
    assert.ok(current===(restore?result:original),'CMS changed. Preserve edits for review.')
    if (!restore) for (const {image} of Object.values(profiles)) assert.ok(fs.statSync('public'+image).size>0)
    const tmp=file+'.bio4-'+process.pid
    fs.writeFileSync(tmp,restore?original:result,{mode:fs.statSync(file).mode & 0o777,flag:'wx'})
    fs.renameSync(tmp,file)
  }
  console.log('BIO4_RECORDS_OK',restore?'restore':'update')
}
