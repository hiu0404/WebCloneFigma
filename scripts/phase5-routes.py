"""Appendix C and browser-independent HTML link checks."""
import argparse, requests, time, json, re
from urllib.parse import urlsplit,urljoin
from pathlib import Path
from lxml import html
out=Path('reports/seo-phase5')
p=argparse.ArgumentParser()
p.add_argument('name',choices=['local-after','production-before','local-before','production-after'])
name=p.parse_args().name
data=json.loads((out/(name+'.json')).read_text('utf8'))
base=data['base']
prod=base=='https://eco-link.vn'
assert prod or re.fullmatch('http://127.0.0.1:[0-9]+',base)
paths=['/san-pham/kiem-tra-seo-url-khong-ton-tai-20261225','/kiem-tra-seo-khong-ton-tai-20261225','/giai-phau-benh/','/san-pham/may-xu-ly-mo/','http://eco-link.vn/','https://www.eco-link.vn/','https://www.eco-link.vn/san-pham/may-xu-ly-mo','/cassette-nhua-co-nap-lo-nho/','/cassette-nhua-co-nap-lo-nho']
session=requests.Session()
checks=[]
def check(path):
 url=urljoin(base,path)
 row=dict(input=url,hops=[])
 if not prod and not path.startswith('/'):
  return dict(input=url,result='N/A edge')
 for _ in range(5):
  if not any(url.startswith(h+'/') for h in ([base,'https://www.eco-link.vn','http://eco-link.vn'] if prod else [base])):raise ValueError(url)
  time.sleep(.33 if prod else .01)
  r=session.get(url,allow_redirects=False,timeout=15)
  row['hops'].append([url,r.status_code])
  if r.status_code==429: raise RuntimeError('429, retry after '+r.headers.get('Retry-After','later'))
  if not r.is_redirect:
   meta=html.fromstring(r.content).xpath('//meta[@name="robots"]/@content') if 'html' in r.headers.get('Content-Type','') else []
   return dict(row,first=row['hops'][0][1],final=r.status_code,url=url,robots=' '.join([r.headers.get('X-Robots-Tag',''),*meta]).strip())
  url=urljoin(url,r.headers['Location'])
 raise ValueError('loop')
known={r['url'] for r in data['pages']}
extra=sorted({href.split('#')[0] for r in data['pages'] for href in r['links'] if href.startswith(base+'/') and href.split('#')[0] not in known})
for path in paths+[u[len(base):] for u in extra if not '/uploads/' in u and not '/api/' in u]:
 try:checks.append(check(path))
 except requests.RequestException as exc:checks.append(dict(input=path,error=str(exc)[:90]))
 (out/(name+'-routes.json')).write_text(json.dumps(checks,ensure_ascii=False,indent=2),'utf8')
print([(x.get('first'),x.get('final'),x.get('robots')) for x in checks[:9]],len(extra))
