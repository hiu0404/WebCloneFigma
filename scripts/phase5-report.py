"""Offline review of Appendix A/B/C. Preserves distinct origins and query strings."""
import json,csv,statistics,re,collections
from pathlib import Path
from urllib.parse import urlsplit
root=Path('reports/seo-phase5')
def read(name):return json.loads((root/(name+'.json')).read_text('utf8'))
def write(name,header,rows):
 with (root/(name+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
  w=csv.writer(f,lineterminator='\n')
  w.writerow(header.split('|'))
  w.writerows(rows)
def rel(url):
 u=urlsplit(url)
 return u.path+('?' +u.query if u.query else '')
def related(item):
 return sorted({rel(x) for x in item['links'] if rel(x).startswith('/tin-tuc/' if item['products'] else '/san-pham/')})
def route(p):return ' → '.join(map(rel,p['route']))
def targets(row,kind):
 return [rel(u) for u,kinds in row['links'].items() if kind in kinds]
with (root/'history.csv').open(encoding='utf-8-sig') as f:hist={x['path']:x for x in csv.DictReader(f)}
sources={x['source']:x for x in read('sources')+read('supplement')}
names=['production-before','local-before','local-after']
sets=[]
summary={}
for name in names:
 data=read(name)
 items={rel(p['sitemap']):p for p in data['pages']}
 sets.append(items)
 res=data['resources']
 base=data['base']
 bad=[]
 for path,r in items.items():
  if (r['status']!=200 or r['url']!=r['sitemap'] or r['canonical']!=[r['url']] or
      not r['crawlAllowed'] or any(len(r[k])!=1 or not r[k][0].strip() for k in ['h1','title','description']) or
      r['invalidJsonLd'] or re.search(r'noindex|nosnippet|max-snippet:0',str(r['metaRobots'])+r['robots'],re.I) or
      'không tìm thấy' in str(r['h1']).lower() or r['depth'] is None):bad.append(path)
 products=[p for p in items.values() if p['products']]
 summary[name]=dict(data['summary'],time=data['time'],bad=bad,products=len(products),
  articles=sum('Article' in p['schemas'] for p in items.values()),lastmod=sum(bool(p['lastmod']) for p in items.values()),
  productDates=sum(bool(p['lastmod']) for p in products),imagePages=sum(bool(p['sitemapImages']) for p in items.values()),
  productMismatch=[p['url'] for p in products if len(p['products'])!=1 or p['products'][0]['url']!=p['url'] or p['products'][0]['name']!=p['h1'][0] or p['products'][0]['image']!=p['sitemapImages']],
  commercial=sum(any(p['products'][0][k] for k in ['offers','review','aggregateRating']) for p in products),
  duplicateTitles=[t for t,n in collections.Counter(p['title'][0] for p in items.values()).items() if n>1],
  duplicateDescriptions=[t for t,n in collections.Counter(p['description'][0] for p in items.values()).items() if n>1],
  pdfProducts=sum(bool(p['pdf']) for p in products),pdfFiles=len({p['pdf'].split('#')[0] for p in products if p['pdf']}),
  skipped=sum('skipped' in p for p in res),external=sum(not p.get('input',p['url']).startswith(base+'/') for p in res),resources=len(res),
  badResources=[p['input'] for p in res if not p.get('skipped') and p.get('status') not in [200,206]],
  maxDepth=max(r['depth'] for r in items.values()),linksToArticles=sum(len(related(p)) for p in products),
  linksToProducts=sum(len(related(p)) for k,p in items.items() if k.startswith('/tin-tuc/')))
 write(name+'-details','URL|Loại|Ngày sửa|Model schema|SKU|Schema|Ảnh sitemap|FAQ|PDF|Hãng|Vào|Điều hướng|Nội dung|Đường ngắn nhất',
   ([p['sitemap'],hist.get(k,{}).get('type','article' if k.startswith('/tin-tuc/') else 'other'),p['lastmod'],
    (p['products'] or [{}])[0].get('model'),(p['products'] or [{}])[0].get('sku'),' '.join(p['schemas']),' '.join(p['sitemapImages']),
    len(p.get('faqs',[])),p.get('pdf'),p.get('manufacturer'),len(p['inbound']),' '.join(targets(p,'navigation')),' '.join(targets(p,'content')),route(p)] for k,p in items.items()))
prod,old,now=sets
write('history-comparison','URL|Phụ lục B|Production trước|Local trước|Local sau|Kết luận',
  ([k,hist.get(k,{}).get('type',''),*[data.get(k,{}).get('status') for data in sets],
   'Giữ URL' if k in hist and k in prod else 'Trang phân trang mới do tăng số bài' if '?' in k else 'Bài mới ngoài bộ thử'] for k in dict.fromkeys([*hist,*prod,*now])))
a=[x.split('|') for x in (root/'history35.txt').read_text('utf-8-sig').splitlines() if x.strip()]
changed=set(read('local-activation')['changed'])
write('lastmod-35','URL|Phụ lục A|Nội dung từng đổi|Production trước|Local trước|Local sau|Căn cứ local|Production cần đối chiếu',
 ([u,d,t,prod[u]['lastmod'],old[u]['lastmod'],now[u]['lastmod'],
  'Dấu vân tay HTML/metadata khác, thời điểm activate thử' if u in changed else 'Không đổi trong lần phát hành thử, thiếu chứng cứ thời điểm áp dụng bản vá cũ nên tạm bỏ',
  'Ngày XML đã khác mốc A. Chưa có nhật ký kích hoạt để xác minh ý nghĩa ngày lưu.'] for u,d,t in a))
deep=[k for k,v in hist.items() if v['type']=='article' and int(v['depth'])>4]
def navpath(items,url):
 for k,row in items.items():
  if (k=='/tin-tuc' or k.startswith('/tin-tuc?')) and url in targets(row,'content'):
   return route(row)+' → '+url
 return ''
write('depth-11','Bài|Mốc B|Production|Local trước|Local sau|Đường production|Đường cũ|Đường mới|Qua phân trang|Nguồn cùng chủ đề mới',
 ([k,hist[k]['depth'],*[d[k]['depth'] for d in sets],*[route(d[k]) for d in sets],navpath(now,k),
  ' '.join(u for u,p in now.items() if u!='/' and not u.startswith('/tin-tuc?') and u!='/tin-tuc' and k in targets(p,'content'))] for k in deep))
def reason(k,v):
 if related(now[k]):return 'Có quan hệ theo model hoặc chủ đề trong bản thử'
 if related(prod[k]):return 'Có liên kết trên dữ liệu production mới, giữ khi phát hành'
 if 'thong-bao-' in k:return 'Thông báo pháp lý, không gắn sản phẩm'
 if 'b-print' in k or 'aus240' in k:return 'Không có model tương ứng, không chuyển sang máy khác'
 if 'khang-the' in k or 'he-phat-hien' in k:return 'Chủ đề thuốc thử, chưa xác minh đúng mã thiết bị hoặc sản phẩm'
 if v['type']=='article':return 'Không có sản phẩm cùng mã được xác nhận, giữ liên kết chủ đề nếu có'
 return 'Chưa có bài đúng sản phẩm hoặc cấu hình trên bộ thử, không ghép theo hãng'
write('related','URL|Loại|Đích ở B|Production|Local trước|Local sau|Thêm ở local|Đối chiếu',
 ([k,v['type'],v['related_paths'],*[' '.join(related(s[k])) for s in sets],' '.join(sorted(set(related(now[k]))-set(related(old[k])))),reason(k,v)]
  for k,v in hist.items() if v['type'] in ('product','article')))
def document(p):
 url=p.get('pdf') or p.get('manufacturer') or ''
 s=sources.get(url.split('#')[0],{})
 pages=url.split('#page=')[-1] if '#page=' in url else ','.join(list(s.get('matches',{}))[:8]) or ('1' if p.get('pdf') else 'HTML')
 if url.endswith('/BPRO450_en.pdf'):pages='2,3 (450 cassette tiêu chuẩn, RFID)'
 versions={v for values in s.get('matches',{}).values() for v in values if v.lower().startswith('rev')}
 return [url,pages,', '.join(sorted(versions)) or 'Chưa xác định',s.get('status'),s.get('signature'),s.get('heading','')]
write('pdf-15','URL|Model hoặc tên|Tài liệu|Trang đối chiếu|Phiên bản|HTTP PDF|Chữ ký|Đầu tài liệu|Tình trạng',
 ([k,p['h1'][0],*document(p),'Đã có PDF trước Phase 5, giữ liên kết' if p['pdf'] else 'Có trang PCI mới của hãng, chờ PDF xác nhận cùng phiên bản'] for k,p in prod.items() if hist.get(k,{}).get('pdf')=='0'))
write('external','URL|Đích|HTTP|MIME|Loại|PDF|Ảnh|Kích thước điểm ảnh|Số byte đọc đầy đủ|Trang PDF|Lỗi',
 ([s['input'],s['url'],s['status'],s['mime'],','.join(s['kinds']),s.get('pdf'),s.get('image'),str(t.get('pixels','')),t.get('bytes'),t.get('pages'),s.get('error','')] for s in read('production-before')['resources'] if not s['input'].startswith('https://eco-link.vn/') or 'pdf' in s['kinds'] for t in [sources.get(s['input'].split('#')[0],{})]))
cats=list(json.loads(Path('src/data/category-snippets.js').read_text('utf8').split(' = ',1)[1]))
checks=read('interactions')
write('categories-16','Danh mục|Mô tả|Sản phẩm|Bài viết|Nguồn|Đối chiếu HTML và React 4 cỡ|Ngày kiểm tra',
 ([k,now[k]['description'][0],' '.join(p for p in targets(now[k],'content') if p.startswith('/san-pham/')),
  ' '.join(p for p in targets(now[k],'content') if p.startswith('/tin-tuc/')),'sources-categories.csv',
  sum(1 for row in checks if row.get('path')==k and row.get('content') and row.get('open') and row.get('oneHeading') and not row['overflow']),summary[names[0]]['time'][:10]] for k in cats))
write('sources-categories','Danh mục|URL sản phẩm|Model hoặc tên|Đơn vị sử dụng trong bài|Tài liệu|Trang tham chiếu|Phiên bản|HTTP PDF|Chữ ký|Đầu tài liệu|Trang hãng|Ngày',
 ([k,'https://eco-link.vn'+u,prod[u]['h1'][0],'cassette mỗi chu trình' if u.endswith('may-xu-ly-mo') else 'Không suy thêm thông số',*document(prod[u]),prod[u]['manufacturer'],summary[names[0]]['time'][:10]]
  for k in cats for u in targets(now[k],'content') if u.startswith('/san-pham/') and u in prod))
chem='/hoa-chat/nhuom-thuong-quy'
write('chemicals-7','URL|H1|Model|REF|Hiển thị|Nguồn',
 ([u,p['h1'][0],p['products'][0]['model'],p['products'][0]['sku'],'Mã REF' if p['products'][0]['sku'] else 'Ẩn hàng trống',p['pdf']] for u,p in now.items() if u.startswith('/san-pham/') and u in targets(now[chem],'content')))
for filename in ['lastmod-35','pdf-15','chemicals-7','categories-16','depth-11','related']:
 with (root/(filename+'.csv')).open(encoding='utf-8-sig') as f:
  n=sum(1 for _ in csv.DictReader(f))
  assert n=={'lastmod-35':35,'pdf-15':15,'chemicals-7':7,'categories-16':16,'depth-11':11,'related':94}[filename]
perf=[]
for name in names[1:]:
 runs=read(name+'-browser')
 for w,k in dict.fromkeys((x['width'],x['path']) for x in runs):
  group=[x for x in runs if x['width']==w and x['path']==k]
  if len(group)<3:continue
  perf.append([name,w,k,len(group),*[statistics.median(x[field] for x in group) if all(x.get(field)!=None for x in group) else '' for field in ('lcp','cls','load')]])
 summary[name]['browser']={'observations':len(runs),'errors':sum(bool(x['errors']) for x in runs),'overflow':sum(x.get('overflow',False) for x in runs),'placeholder390':next(x.get('placeholder') for x in runs if x['path']==chem and x['width']==390)}
write('performance','Build|px|URL|N|LCP ms|CLS|loadEventEnd ms',perf)
(root/'summary.json').write_text(json.dumps(summary,indent=2,ensure_ascii=False),'utf8')
print('history',len(hist),'A',len(a),'changed',sum(k in changed for k,d,t in a),'deep',len(deep),'after',collections.Counter(now[k]['depth'] for k in deep))
for key,s in summary.items():print(key,{k:v for k,v in s.items() if k not in ['added','duplicateDescriptions']},'dup desc',len(s['duplicateDescriptions']))
