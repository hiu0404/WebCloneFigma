"""Explicit public audit. Run with Python -X utf8, lxml, urllib3, Pillow, PyMuPDF."""
import sys,json,re,socket,ipaddress,time,hashlib,csv,io,threading,urllib3
from urllib.parse import urlsplit,urljoin,urldefrag,unquote
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from collections import Counter,defaultdict,deque
from datetime import datetime,timezone
from lxml import etree,html
from PIL import Image
out=Path('reports/phase6')
cache=Path('tmp/p6')
cache.mkdir(exist_ok=True,parents=True)
hosts=dict(live='https://eco-link.vn',before='http://127.0.0.1:19660',after='http://127.0.0.1:19662')
history={x['path']:x for x in csv.DictReader((out/'history.csv').open(encoding='utf8'))}
def save(name,obj):
    (out/(name+'.json')).write_text(json.dumps(obj,ensure_ascii=False,indent=1),encoding='utf8')
def load(name):return json.loads((out/(name+'.json')).read_text(encoding='utf8'))
def now():return datetime.now(timezone.utc).isoformat()
def xml(data):return etree.fromstring(data,etree.XMLParser(resolve_entities=False,no_network=True,load_dtd=False))
locks=defaultdict(threading.Lock)
def get(url,base='',limit=5000000,headers=None):
    start=time.monotonic()
    info=dict(url=url,at=now(),chain=[])
    for hop in range(6):
        u=urlsplit(url)
        local=base in list(hosts.values())[1:] and url.startswith(base+'/')
        if (u.scheme not in ('https','http') or u.username!=None or '\\' in url or not u.hostname or
            (not local and (u.port not in (None,443,80) or (base and u.hostname not in ['eco-link.vn','www.eco-link.vn'])))):
            raise ValueError('blocked')
        if not local:
            ip=ipaddress.ip_address(socket.gethostbyname(u.hostname))
            if not ip.is_global or ip.is_multicast:raise ValueError('blocked IP')
        for attempt in range(2):
            pool=(urllib3.HTTPConnectionPool(u.hostname,u.port) if local else
                urllib3.HTTPSConnectionPool(str(ip),443,server_hostname=u.hostname,assert_hostname=u.hostname,cert_reqs='CERT_REQUIRED') if u.scheme=='https'
                else urllib3.HTTPConnectionPool(str(ip),80))
            try:
                with locks[u.hostname] if not local else threading.Lock():
                    if not local:time.sleep(.12)
                    resp=pool.urlopen('GET',urllib3.util.parse_url(url).request_uri,headers={'Host':u.netloc,'User-Agent':'Ecolink-PublicAudit/6.0','Accept-Encoding':'identity',**(headers or {})},redirect=False,retries=False,preload_content=False,timeout=urllib3.Timeout(connect=6,read=15))
                    code=resp.status
                    h=resp.headers
                    info['chain'].append([code,url])
                    if code in [429,503,502,504] and not attempt and h.get('Retry-After','1') in ['0','1','2','3']:
                        time.sleep(int(h.get('Retry-After','1')));continue
                    if code in [301,302,303,307,308] and h.get('Location'):
                        url=urljoin(url,h['Location']);break
                    data=resp.read(limit+1)
                    if len(data)>limit:raise ValueError('size limit')
                    return dict(info,status=code,final=url,robotsHeader=h.get('X-Robots-Tag',''),mime=h.get('Content-Type',''),range=h.get('Content-Range',''),size=len(data),sec=round(time.monotonic()-start,2)),data
            except (urllib3.exceptions.HTTPError,OSError):
                if attempt:raise
                time.sleep(1)
            finally:pool.close()
    raise ValueError('redirect limit')
def graph(o):
    if isinstance(o,list):
        for i in o:yield from graph(i)
    elif isinstance(o,dict):
        if '@type' in o:yield o
        yield from graph(o.get('@graph'))
def clean(n):return ' '.join(n.text_content().split())
def run(env):
    base=hosts[env]
    def read(path):return get(base+path,base)
    info,s=read('/sitemap.xml')
    root=xml(s)
    entries={}
    for item in root:
        path=item[0].text.removeprefix(base)
        if path in entries or not path.startswith('/'):raise ValueError(path)
        entries[path]=dict(lastmod=item.findtext('{*}lastmod'),images=[x.text for x in item.findall('{*}image/{*}loc')])
        if path=='/san-pham/ban-phau-tich-benh-pham':(out/(env+'-tt130.xml')).write_bytes(etree.tostring(item,pretty_print=True))
    robots=read('/robots.txt')[1].decode()
    def page(path):
        try:
            m,b=read(path)
            doc=html.fromstring(b.decode())
            def one(x):return next(iter(doc.xpath(x)),'')
            main=one('//main')
            if isinstance(main,str):main=doc
            g=[x for t in doc.xpath('//script[@type="application/ld+json"]/text()') for x in graph(json.loads(t))]
            def meta(n):return one('//meta[@name="'+n+'" or @property="'+n+'"]/@content')
            p=next((e for e in g if e['@type']=='Product'),{})
            def link(x):return urldefrag(urljoin(base+path,x))[0]
            links={link(a):None for a in doc.xpath('//a/@href') if link(a).startswith(('https://','http://'))}
            internal=[i[len(base):] for i in links if i.startswith(base+'/') and not re.search(r'\.(pdf|png|webp|jpg|svg|docx?)(\?|$)',i,re.I)]
            cross='/tin-tuc/' if p else '/san-pham/' if path.startswith('/tin-tuc/') else '#'
            related=sorted(set(link(a)[len(base):] for a in main.xpath('.//a/@href') if link(a).startswith(base+cross)))
            src=main.xpath('.//img/@src')
            primary=link(src[0]) if src and p else ''
            pdf={urljoin(base+path,a.get('href')):clean(a) for a in main.xpath('.//a[@href]') if re.search(r'tải tài liệu|catalogue citotest|PDF,',clean(a),re.I)}
            data=dict(**m,**entries[path],h1=[clean(a) for a in doc.xpath('//h1')],title=one('//title/text()'),desc=meta('description'),robots=meta('robots'),canonical=one('//link[@rel="canonical"]/@href'),types=[e['@type'] for e in g],model=p.get('model',''),brand=p.get('brand'),schema=p.get('image'),primary=primary,og=meta('og:image'),twitter=meta('twitter:image'),related=related,pdf=pdf,headings=[clean(a) for a in main.xpath('.//h2|.//h3')],internal=internal,external=[i for i in links if not i.startswith(base+'/')],pics=[link(a) for a in src if link(a).startswith(base+'/')],missingAlt=len(main.xpath('.//img[not(@alt)]')))
            (cache/(env+hashlib.sha256(path.encode()).hexdigest()+'.html')).write_bytes(b)
            return path,data
        except Exception as e:return path,dict(**entries[path],error=str(e))
    with ThreadPoolExecutor(3) as pool:pages=dict(pool.map(page,entries))
    dist={'/':0};queue=deque(['/']);incoming=Counter()
    for k,row in pages.items():incoming.update(i for i in row.get('internal',[]) if i!=k)
    while queue:
        k=queue.popleft()
        for i in pages[k].get('internal',[]):
            if i in pages and i not in dist:dist[i]=dist[k]+1;queue.append(i)
    for k,row in pages.items():row.update(depth=dist.get(k),inlinks=incoming[k])
    save(env,dict(info=info,robots=robots,pages=pages,extra=sorted(entries.keys()-history.keys()),lost=sorted(history.keys()-entries.keys()),unlisted=sorted(incoming.keys()-entries.keys())))
    print(env,len(pages),Counter(x.get('status') for x in pages.values()),Counter(dist.values()),flush=True)
    http=[]
    for url,expected,target in load('http-history'):
        if env!='live' and not url.startswith(hosts['live']+'/'):continue
        try:
            mi,b=get(url.replace(hosts['live'],base),base)
            http.append(dict(**mi,expected=expected,target=target,noindex='noindex' in mi['robotsHeader'] or bool(re.search(br'<meta[^>]+noindex',b))))
        except Exception as e:http.append(dict(url=url,error=str(e)))
    save(env+'-http',http)
    images=sorted({u for row in pages.values() for u in row['images']+row.get('pics',[])+[row.get('og',''),row.get('twitter','')] if u.startswith(base+'/')})
    def asset(u):
        try:
            mi,b=get(u,base,16000000)
            if 'svg' in mi['mime']:
                tree=xml(b)
                refs=[a for a in tree.xpath('//@*[local-name()="href"]') if not a.startswith('#')]
                mi.update(svg=tree.get('viewBox'),external=sum(not a.startswith('data:') for a in refs),scripts=len(tree.findall('.//{*}script')))
                import base64
                b=base64.b64decode(next((a.split(',',1)[1] for a in refs if a.startswith('data:image/') and ';base64,' in a),''))
                if not b:return mi
            img=Image.open(io.BytesIO(b));img.load()
            return dict(**mi,decoded=img.format,dimensions=img.size)
        except Exception as e:return dict(url=u,error=str(e))
    with ThreadPoolExecutor(3) as pool:save(env+'-images',list(pool.map(asset,images)))
    print(len(images))
if __name__=='__main__':run(sys.argv[1])
