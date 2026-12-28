"""Local HTML schema review, independent from React and admin APIs."""
import json,re,requests
from pathlib import Path
from lxml import html
root=Path('reports/seo-phase5')
d=json.loads((root/'local-after.json').read_text('utf8'))
base=d['base']
assert re.fullmatch('http://127.0.0.1:[0-9]+',base)
rows=[]
session=requests.Session()
for p in d['pages']:
 url=p['sitemap']
 assert url.startswith(base+'/')
 r=session.get(url,timeout=10,allow_redirects=False)
 assert r.status_code==200
 dom=html.fromstring(r.content.decode('utf8'))
 entities=[]
 for raw in dom.xpath('//script[@type="application/ld+json"]/text()'):
  obj=json.loads(raw)
  entities.extend(obj.get('@graph',[obj]))
 types=[o['@type'] for o in entities]
 ids=[o['@id'] for o in entities if '@id' in o]
 problems=[]
 for typ in types:
  if types.count(typ)>1:problems.append('duplicate '+typ)
 for o in entities:
  typ=o['@type']
  if typ in ('WebPage','Product','Article','CollectionPage') and o.get('url',url)!=url:problems.append(typ+' URL')
  if typ=='Product' and (o.get('name')!=p['h1'][0] or o.get('image',[])!=p['sitemapImages']):problems.append('Product mismatch')
  if typ=='BreadcrumbList' and [i['position'] for i in o['itemListElement']]!=list(range(1,len(o['itemListElement'])+1)):problems.append('positions')
  if typ=='Article' and o.get('headline')!=p['h1'][0]:problems.append('headline')
 if len(ids)!=len(set(ids)):problems.append('duplicate @id')
 if any(not v.startswith(base+'/') for v in ids):problems.append('origin')
 rows.append(dict(url=url,ids=ids,types=types,issues=problems,cache=r.headers.get('Cache-Control')))
(root/'schema.json').write_text(json.dumps(rows,ensure_ascii=False,indent=1),'utf8')
issues=[x for x in rows if x['issues']]
print(len(rows),len(issues),issues[:1])
