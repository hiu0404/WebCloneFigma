import fs from 'node:fs'
import assert from 'node:assert/strict'

const dir = 'reports/phase61/'
const read = name => JSON.parse(fs.readFileSync(dir+name+'.json'))
const groups=['before','after'].map(read)
if(fs.existsSync(dir+'news.json')){
  const updated=read('news')
  assert.equal(updated.length,6)
  groups[1]=groups[1].map(row=>row.path==='/tin-tuc'?updated.find(x=>x.run===row.run&&x.device===row.device&&x.path===row.path):row)
}
const paths=groups[0].slice(0,11).map(x=>x.path)
const labels=['Trang chủ','Giải phẫu bệnh','Kính hiển vi','Trimming Tech 130','B-PRO450','Bài AUS240 / CVR909 Plus','VitroStainer 42','UC-160','Tin tức','Bài lắp đặt UC-160','Danh mục máy dán lamen']
const median = values => {
  assert.ok(values.every(Number.isFinite))
  const v=values.slice().sort((a,b)=>a-b)
  return v[Math.floor(v.length/2)]
}
const csv=(name,rows)=>{
  const encode=cell=>'"'+String(cell).replaceAll('"','""')+'"'
  fs.writeFileSync(dir+name+'.csv','\uFEFF'+[Object.keys(rows[0]),...rows.map(Object.values)].map(row=>row.map(encode).join(',')).join('\n')+'\n')
}
const rows=[],summary=[],phases=[],details=[]
for(const group of groups){
  assert.equal(group.length,66)
  assert.ok(group.every(x=>x.version===groups[0][0].version))
}
const select=(group,device,path)=>{
  const matches=group.filter(x=>x.device===device&&x.path===path)
  assert.deepEqual(matches.map(x=>x.run),[1,2,3])
  const mid=fn=>median(matches.map(fn))
  const row={}
  for(const k of ['score','lcp','cls','tbt','ttfb','jsTime','main','requests','bytes','img','css','js','font']){
    row[k]=+mid(x=>x[k]).toFixed(k==='cls'?4:1)
  }
  for(const [i,k] of ['TTFB','loadDelay','duration','renderDelay'].entries()){
    row[k]=Math.round(mid(x=>x.el[1].items[i].timing))
  }
  row.blockingCSS=mid(x=>x.blocking?.filter(([u])=>u.endsWith('.css')).length||0)
  row.api=mid(x=>x.api.length)
  row.lcpSelector=matches.find(x=>Math.abs(x.lcp-row.lcp)<0.1).el[0].items[0].node.selector
  row.lcpRange=matches.map(x=>Math.round(x.lcp)).join(' / ')
  row.tbtRange=matches.map(x=>Math.round(x.tbt)).join(' / ')
  return row
}
const pair=(a,b,div=1,places=0)=>[a,b].map(n=>(n/div).toFixed(places).replace('.',',')).join(' → ')
for (const device of ['mobile','desktop']){
  const deviceRows=[]
  const head='## '+(device==='mobile'?'Điện thoại':'Máy tính')
  details.push(head,'','| Trang | Điểm | LCP (s) | CLS | TBT (ms) | HTTP | Ảnh (KiB) | JS (KiB) | CSS (KiB) | Tổng (KiB) |','|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|')
  phases.push(head,'','| Trang | TTFB | Chờ tải | Tải | Chờ hiển thị | CPU JS | CSS chặn (tệp) | API (yêu cầu) |','|---|---:|---:|---:|---:|---:|---:|---:|')
  for(const [i,path] of paths.entries()){
    const [a,b]=groups.map(group=>select(group,device,path))
    const p=(name,...args)=>pair(a[name],b[name],...args)
    deviceRows.push([a,b])
    for(const [j,v] of [a,b].entries())rows.push({device,path,env:j?'after':'before',...v})
    const link='['+labels[i]+'](https://eco-link.vn'+path+')'
    details.push('| '+[link,p('score'),p('lcp',1000,2),p('cls',1,3),p('tbt'),' '+p('requests'),...['img','js','css','bytes'].map(k=>p(k,1024,1))].join(' | ')+' |')
    phases.push('| '+[labels[i],...['TTFB','loadDelay','duration','renderDelay','jsTime','blockingCSS','api'].map(k=>p(k))].join(' | ')+' |')
  }
  const targets={score:n=>n>=(device==='mobile'?90:95),lcp:n=>n<=2500,cls:n=>n<=0.1,tbt:n=>n<=200}
  for(const [j,env] of ['before','after'].entries()){
    const obj={device,env}
    for(const key of Object.keys(rows[0]).slice(3)){
      if(!Number.isFinite(deviceRows[0][j][key]))continue
      obj[key]=median(deviceRows.map(x=>x[j][key]))
      if(targets[key])obj[key+'Passed']=deviceRows.filter(x=>targets[key](x[j][key])).length
    }
    summary.push(obj)
  }
  details.push('')
  phases.push('')
}
fs.writeFileSync(dir+'summary.json',JSON.stringify(summary,null,2)+'\n')
csv('medians',rows)
fs.writeFileSync(dir+'performance.md',[
  '# Kết quả đo trên bản build production cục bộ','',
  'Mỗi ô ghi trung vị trước → sau của ba lượt độc lập. Các liên kết là địa chỉ công khai tương ứng. Số đo lấy từ loopback. KiB tính theo 1.024 byte truyền tải, có cả tiêu đề HTTP. Cột tổng gồm cả HTML, font và API.','',
  ...details,'# Phân rã LCP','',
  'Thời gian tính bằng mili giây. Bốn cột đầu là các pha trong báo cáo LCP mô phỏng của Lighthouse, mỗi cột lấy trung vị riêng nên tổng có thể lệch trung vị LCP. Với đoạn văn, hai pha tải ảnh bằng 0. CPU JS là thời gian công việc JavaScript theo bootup-time. CSS ghi số tệp được đánh dấu chặn hiển thị.','',
  ...phases,'[Từng phần tử LCP, ba lượt LCP và TBT, byte truyền, thời gian máy chủ và luồng chính](medians.csv) · [Dữ liệu trước](before.json) · [Dữ liệu sau](after.json) · [Sáu lượt đo lại thay cho Tin tức sau bản sửa CSS](news.json)',''
].join('\n'))
console.log(summary.map(x=>[x.device,x.env,x.score,x.lcp,x.cls,x.tbt,x.scorePassed,x.lcpPassed,x.clsPassed,x.tbtPassed]))
