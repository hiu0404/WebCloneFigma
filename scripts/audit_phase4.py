"""Read-only crawl of public pages. Install requests and lxml in the audit environment."""
import argparse
import collections
import concurrent.futures
import csv
import datetime
import email.utils
import ipaddress
import io
import json
import re
import socket
import time
import urllib.parse as u
import urllib.robotparser
from pathlib import Path

import requests
from lxml import html, etree

parser = argparse.ArgumentParser()
parser.add_argument('base')
parser.add_argument('output', type=Path)
parser.add_argument('--external', action='store_true')
args = parser.parse_args()
base = args.base.rstrip('/')
host = u.urlsplit(base).hostname
# Include only suppliers and public domains deliberately selected for this audit.
external_hosts = set("""eco-link.vn www.eco-link.vn bio-optica.it www.bio-optica.it landing.bio-optica.it
www.leica-microsystems.com downloads.leica-microsystems.com danaherls.scene7.com
www.citotest.com www.p1h.it www.hurontechnologies.com vitro.bio www.vitro.bio
www.islandpolymer.com casaalvarez.com bazar.lifem.cz www.lifem.eu 5irorwxhppnirik.leadongcdn.com
www.vitomedical.no biohiggins.com www.lapmaster-wolters.com cdnc.heyzine.com""".split())
agent = 'EcolinkPhase4Audit/1.0'

def allowed(url):
    p = u.urlsplit(url)
    if p.scheme not in ('http','https') or p.username or p.password:
        return False
    if p.netloc == u.urlsplit(base).netloc:
        return True
    if p.hostname not in external_hosts or p.port not in (None,80,443):
        return False
    return all(ipaddress.ip_address(x[4][0]).is_global for x in socket.getaddrinfo(p.hostname,p.port or 443))

def get(url):
    hops = []
    try:
        for _ in range(6):
            if not allowed(url):
                return dict(url=url, status=None, hops=hops, skipped='origin outside audit allowlist'), b''
            for attempt in range(2):
                with requests.get(url, headers={'User-Agent':agent}, allow_redirects=False, timeout=(5,10), stream=True) as response:
                    row = dict(url=response.url,status=response.status_code,mime=response.headers.get('Content-Type',''),
                               robots=response.headers.get('X-Robots-Tag',''),hops=hops)
                    loc = response.headers.get('Location')
                    if response.status_code in (301,302,303,307,308) and loc:
                        hops.append([response.status_code,url,loc])
                        url = u.urljoin(url,loc)
                        break
                    if response.status_code in (429,502,503,504) and attempt == 0:
                        retry = response.headers.get('Retry-After','')
                        try:
                            seconds = int(retry) if retry.isdigit() else (email.utils.parsedate_to_datetime(retry).timestamp()-time.time() if retry else 1)
                        except (ValueError,TypeError,OverflowError):
                            seconds = 1
                        if seconds > 8:
                            return {**row, 'skipped':'Retry-After'}, b''
                        time.sleep(max(1,seconds))
                        continue
                    if not response.ok:
                        return row, b''
                    # Audit file signatures without downloading complete PDFs or images.
                    mime = row['mime'].lower()
                    if mime.startswith('image/') or 'pdf' in mime or u.urlsplit(url).path.lower().endswith('.pdf'):
                        return row, next(response.iter_content(32768), b'')
                    return row, response.content[:12_000_000]
            else:
                break
        return dict(url=url,status=None,hops=hops,error='redirect limit'), b''
    except (requests.RequestException,ValueError,OSError) as err:
        return dict(url=url,status=None,hops=hops,error=str(err)[:240]), b''

def absolute(page, href):
    if not href or href.startswith(('#','data:','mailto:','tel:')):
        return ''
    resolved = u.urldefrag(u.urljoin(page,href))[0]
    return resolved if u.urlsplit(resolved).scheme in ('http','https') else ''

def sitemap(url, seen):
    if url in seen or len(seen) >= 30:
        return
    seen.add(url)
    row, body = get(url)
    if row['status'] != 200:
        raise RuntimeError(row)
    try:
        tree = etree.fromstring(body, etree.XMLParser(resolve_entities=False,no_network=True))
    except etree.XMLSyntaxError as err:
        raise RuntimeError(row) from err
    for child in tree:
        loc = child.findtext('{*}loc')
        if not loc:
            continue
        if etree.QName(child).localname == 'sitemap':
            yield from sitemap(loc,seen)
        elif etree.QName(child).localname == 'url':
            yield dict(url=loc,lastmod=child.findtext('{*}lastmod'),
                       images=[x.text for x in child.findall('{*}image/{*}loc') if x.text])

def parse_page(entry):
    url = entry['url']
    row, body = get(url)
    row.update(sitemap=url,lastmod=entry['lastmod'],sitemapImages=entry['images'])
    if row['status'] != 200 or not body:
        return row
    doc = html.fromstring(body)
    title = doc.xpath('//head/title/text()')
    canonical = doc.xpath('//head/link[@rel="canonical"]/@href')
    meta = doc.xpath('//head/meta[translate(@name,"ABCDEFGHIJKLMNOPQRSTUVWXYZ","abcdefghijklmnopqrstuvwxyz")="robots"]/@content')
    desc = doc.xpath('//head/meta[@name="description"]/@content')
    anchors = collections.defaultdict(set)
    for a in doc.xpath('//a[@href]'):
        target = absolute(row['url'], a.get('href'))
        if not target:
            continue
        kind = 'navigation' if any(el.tag in ('nav','header','footer') for el in a.iterancestors()) else 'content'
        anchors[target].add(kind)
    images = set(entry['images'])
    paths = doc.xpath('//img/@src | //meta[@property="og:image"]/@content | //meta[@name="twitter:image"]/@content')
    for srcset in doc.xpath('//img/@srcset | //source/@srcset'):
        if not srcset.startswith('data:'):
            paths += [x.strip().split()[0] for x in srcset.split(',') if x.strip()]
    schemas, products, invalid = [], [], 0
    for raw in doc.xpath('//script[@type="application/ld+json"]/text()'):
        try:
            data = json.loads(raw)
            nodes = data if isinstance(data,list) else data.get('@graph',[data])
            for obj in nodes:
                schemas.append(obj.get('@type'))
                if obj.get('@type') == 'Product':
                    products.append({k:obj.get(k) for k in ['name','model','sku','url','image','offers','review','aggregateRating']})
                schema_images = obj.get('image',[])
                if isinstance(schema_images,str):
                    paths.append(schema_images)
                elif isinstance(schema_images,list):
                    paths.extend(x for x in schema_images if isinstance(x,str))
        except (ValueError,TypeError,AttributeError):
            invalid += 1
    images.update(absolute(row['url'],p) for p in paths)
    entry_base = url.split('?',1)[0]
    if '/san-pham/' in entry_base:
        api, data = get(base+'/api/public/products/'+u.urlsplit(url).path.rsplit('/',1)[-1])
        row['apiStatus']=api['status']
        if api['status'] == 200:
            item=json.loads(data)
            row.update(model=item.get('model') or item.get('sku'), pdf=item.get('pdfUrl'), manufacturer=item.get('manufacturerUrl'),
                       faqs=item.get('faqs',[]))
            images.update(absolute(url,p.get('url','')) for p in item.get('installationPhotos',[]) if isinstance(p,dict))
    row.update(title=title,canonical=canonical,metaRobots=meta,description=desc,
               h1=[' '.join(n.text_content().split()) for n in doc.xpath('//h1')], schemas=schemas,products=products,
               invalidJsonLd=invalid, images=sorted(images-{''}), links={k:sorted(v) for k,v in sorted(anchors.items())},
               htmlChars=len(' '.join(' '.join(doc.xpath('//main//text()')).split())))
    return row

robots, robots_body = get(base+'/robots.txt')
robot = urllib.robotparser.RobotFileParser()
robot.parse(robots_body.decode('utf8',errors='replace').splitlines())
entries = list(sitemap(base+'/sitemap.xml',set()))
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as work:
    pages = {p['sitemap']:p for p in work.map(parse_page,entries)}
seen = set()
routes = {}
assets = collections.defaultdict(set)
inbound = collections.defaultdict(set)
queue = collections.deque([(base+'/',[])])
while queue:
    url, trail = queue.popleft()
    if url in seen or url not in pages:
        continue
    seen.add(url)
    routes[url] = trail + [url]
    queue.extend((target,routes[url]) for target in pages[url].get('links',{}))
for url,page in pages.items():
    for link in page.get('links',{}):
        if link != url:
            inbound[link].add(url)
        if link not in pages:
            assets[link].add('link')
            if u.urlsplit(link).path.lower().endswith('.pdf'):
                assets[link].add('pdf')
    for image in page.get('images',[]):
        assets[image].add('image')
    for key in ('pdf','manufacturer'):
        if page.get(key):
            assets[absolute(url,page[key])].add(key)
    for faq in page.get('faqs',[]):
        if faq.get('sourceUrl'):
            assets[absolute(url,faq['sourceUrl'])].add('faq-source')
    page['crawlAllowed'] = robot.can_fetch('Googlebot',url)
for url,page in pages.items():
    page['depth'] = len(routes[url])-1 if url in routes else None
    page['route'] = routes.get(url,[])
    page['inbound'] = sorted(inbound[url])

def asset_check(url):
    external = u.urlsplit(url).netloc != u.urlsplit(base).netloc
    if external and not args.external:
        return dict(url=url,status=None,skipped='external audit disabled',kinds=sorted(assets[url]))
    row, data = get(url)
    row.update(input=url,kinds=sorted(assets[url]),pdf=data.startswith(b'%PDF-'))
    if 'image' in assets[url]:
        row['image'] = (row.get('mime','').startswith('image/') and bool(data))
    return row

with concurrent.futures.ThreadPoolExecutor(max_workers=4) as work:
    checked = list(work.map(asset_check, sorted(set(assets)-{''})))
historic = Path(__file__).with_name('phase4-historical-urls.txt').read_text(encoding='utf8').splitlines()
historic = {base+u.urlsplit(x).path+('?' + u.urlsplit(x).query if u.urlsplit(x).query else '') for x in historic if x}
missing = sorted(historic-pages.keys())
matched = historic & pages.keys()
summary = dict(total=len(pages),historical=len(historic),historicalRetained=len(matched),added=sorted(pages.keys()-historic),lost=missing,
               health=collections.Counter(str(x['status']) for x in pages.values()),
               orphans=sum(x['depth'] is None for x in pages.values()),
               models=sum(bool(p.get('model')) for x in pages.values() for p in x.get('products',[])),
               relatedProductArticles=sum('/san-pham/' in u.urlsplit(k).path and any('/tin-tuc/' in u.urlsplit(l).path for l in v.get('links',{})) for k,v in pages.items()),
               articlesWithProducts=sum('/tin-tuc/' in u.urlsplit(k).path and any('/san-pham/' in u.urlsplit(l).path for l in v.get('links',{})) for k,v in pages.items()))
report = dict(time=datetime.datetime.now(datetime.timezone.utc).isoformat(),base=base,summary=summary,robots=robots_body.decode('utf8',errors='replace'),pages=list(pages.values()),resources=checked)
args.output.parent.mkdir(parents=True,exist_ok=True)
args.output.write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
out=io.StringIO()
w=csv.writer(out)
w.writerow(['URL','HTTP','URL cuối','MIME','H1','Title','Description','Canonical','Robots','Model API','Model JSON-LD','FAQ','Độ sâu','Liên kết vào','Liên kết ra'])
for p in pages.values():
    w.writerow([p['sitemap'],p['status'],p['url'],p.get('mime'),'; '.join(p.get('h1',[])),'; '.join(p.get('title',[])),'; '.join(p.get('description',[])),'; '.join(p.get('canonical',[])),p.get('robots'),p.get('model'),', '.join(v['model'] for v in p.get('products',[]) if v.get('model')),len(p.get('faqs',[])),p['depth'],len(p['inbound']),len(p.get('links',{}))])
args.output.with_suffix('.csv').write_text(out.getvalue(),encoding='utf-8-sig')
print(json.dumps(summary,ensure_ascii=False))
