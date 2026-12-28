"""Read only. Use trusted production audit. Restrict requests and redirects to audited domains."""
from pathlib import Path
import sys, re, json, datetime, time, urllib.parse as u, socket, ipaddress, concurrent.futures, io
import requests, pymupdf
from PIL import Image
from lxml import html
root=Path('reports/seo-phase5')
data=json.loads((root/'production-before.json').read_text('utf8'))
hosts=set('eco-link.vn www.eco-link.vn bio-optica.it www.bio-optica.it landing.bio-optica.it www.leica-microsystems.com downloads.leica-microsystems.com danaherls.scene7.com www.citotest.com www.p1h.it www.hurontechnologies.com vitro.bio www.vitro.bio www.islandpolymer.com casaalvarez.com bazar.lifem.cz www.lifem.eu 5irorwxhppnirik.leadongcdn.com www.vitomedical.no biohiggins.com www.lapmaster-wolters.com cdnc.heyzine.com'.split())
vitro='https://vitro.bio/en/anatomical-pathology-reagent/anatomical-pathology-immunohistochemistry-reagents-antibodies/'
def check(item):
 url,kind=item
 row=dict(source=url,kind=kind)
 try:
  for _ in range(5):
   p=u.urlsplit(url)
   if p.scheme!='https' or p.hostname not in hosts or p.username or p.password or p.port not in (443,None) or not all(ipaddress.ip_address(a[4][0]).is_global for a in socket.getaddrinfo(p.hostname,443)):raise ValueError('outside allowlist')
   time.sleep(.28)
   with requests.get(url,timeout=(6,16),stream=True,allow_redirects=False) as r:
    row.update(status=r.status_code,mime=r.headers.get('Content-Type'),final=url)
    if r.is_redirect:
     url=u.urljoin(url,r.headers['Location']);continue
    if r.status_code in [502,503,504] and _==0 and 'Retry-After' not in r.headers: time.sleep(2);continue
    if not r.ok:return row
    b=bytearray()
    for chunk in r.iter_content(65536):
     b.extend(chunk)
     if len(b)>65000000:raise ValueError('size limit')
    row['bytes']=len(b)
    if kind=='pdf':
     row['signature']=b.startswith(b'%PDF-')
     if row['signature']:
      doc=pymupdf.open(stream=b,filetype='pdf')
      row['pages']=len(doc)
      row['matches']={}
      for i,page in enumerate(doc):
       t=' '.join(page.get_text().split())
       if not i:row['heading']=t[:110]
       terms=re.findall(r'(?i)\b(?:B[- ]?PRO450|450\s*cassettes?|DM\s*(?:500|750|i8|IL LED)|TissueScope|VX504|HT540|LE120|LE|iQ|THUNDER|Mateo\s*(?:FL|TL)|LMD\s*[67]|Pathomat|Pathoslide|hematoxylin|haematoxylin|Mayer|Harris|Eosin|EA\s*50|OG\s*6|Periodic acid|Schiff|paraffin|05-[0-9]+|Trimming\s*Tech\s*130|BEC\s*150|BCP\s*(?:170|230)|WB\s*1770|PC\s*800|UC[- ]?(?:160|600)|US[- ]?100|HEALTHPORT|MINIMAX|POWER LPT|PLP|POWER TI|LP|DM\s*(?:ILM|4 B|6 B|i1)|PCI|FS [CM]|DVM6|Ivesta|VitroStainer|10-(?:10|30|42)|EM\s*10[29]|Paraffin wax|Base molds|Cover glass|lymphoid|infecciosas|oral|infectious|neuropatolog\w*|linfoide|pituitaria|Revision\s*\d+|Rev\.?\s*\d+)\b',t)
       if terms:row['matches'][i+1]=sorted(set(terms))[:15]
       if 'Panel-Enfermedades' in url and i==0:page.get_pixmap(matrix=pymupdf.Matrix(.5,.5)).save('tmp/p5vitro.png')
    elif kind=='image':
     if 'svg' in str(row['mime']):
      import base64
      b=base64.b64decode(re.search(rb'base64,([^"]+)',b)[1])
     im=Image.open(io.BytesIO(b));im.load();row['pixels']=im.size
    else:
     tree=html.fromstring(bytes(b));row['heading']=' '.join(tree.xpath('//title/text()'))[:150]
     if url==vitro:row['panels']=[a for a in tree.xpath('//a/@href') if '.pdf' in a][:22]
    return row
 except Exception as e:row['error']=str(e)[:160]
 return row
jobs={vitro:'html','https://vitro.bio/en/anatomical-pathology-instrumentation-vitrostainer/':'html','https://vitro.bio/wp-content/uploads/2026/07/Panel-Enfermedades-infecciosas.pdf':'pdf'}
for r in data['resources']:
 if r.get('pdf') or 'pdf' in r['kinds']:jobs[r['input'].split('#')[0]]='pdf'
for p in data['pages']:
 if p['products']:
  for img in p['sitemapImages'][:1]:jobs[img]='image'
target='sources.json'
if '--remaining' in sys.argv:
 target='supplement.json'
 old=json.loads((root/'sources.json').read_text('utf8'))
 jobs={s['source']:'pdf' for s in old if s['kind']=='pdf' and ('Citotest-Histopathology' in s['source'] or not s['matches'] or 'BPRO450' in s['source'])}
 local=json.loads((root/'local-after.json').read_text('utf8'))
 verified={r['input'] for r in data['resources']}
 for r in local['resources']:
  if r.get('skipped') and r['url'] not in verified:jobs[r['url']]='image' if 'image' in r['kinds'] else 'html'
with concurrent.futures.ThreadPoolExecutor(3) as pool:
 out=[]
 for x in pool.map(check,jobs.items()):
  out.append(x);(root/target).write_text(json.dumps(out,ensure_ascii=False,indent=1),'utf8')
print(len(out))
