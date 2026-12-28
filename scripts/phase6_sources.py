"""Public reference checks; isolated from tests. Do not distribute cached documents."""
from phase6_audit import *
import pymupdf
pages=load('live')['pages']
refs=defaultdict(list)
pdfs=set()
for path,row in pages.items():
    for u in row['external']+list(row['pdf']):
        u=urldefrag(u)[0]
        if path not in refs[u]:refs[u].append(path)
    pdfs.update(urldefrag(k)[0] for k in row['pdf'])
def key(s):return re.sub(r'[^a-z0-9]','',s.lower())
def check(u):
    try:
        if u.endswith('/catalogo-parte1.pdf') and (cache/'cito.pdf').exists():
            data=(cache/'cito.pdf').read_bytes()
            m,head=get(u,limit=65000000,headers={'Range':'bytes=0-31'})
            if m['status']!=206 or not m['range'].endswith('/'+str(len(data))) or data[:32]!=head:raise ValueError('Refresh the checked PDF before using the cache')
            m['rangeTest']=m['range'];m.update(size=len(data),full=200)
        else:
            m,data=get(u,limit=85000000 if u in pdfs or 'pdf' in u.lower() else 7000000)
        m['pages']=refs[u]
        if data.startswith(b'%PDF'):
            d=pymupdf.open(stream=data,filetype='pdf')
            m.update(count=len(d),repaired=d.is_repaired,sha256=hashlib.sha256(data).hexdigest(),hits={})
            texts=[p.get_text() for p in d]
            m['sample']=' '.join(' '.join(texts).split())[:140]
            for path in refs[u]:
                model=pages[path]['model'] or history.get(path,{}).get('model')
                if model:m['hits'][model]=[i+1 for i,t in enumerate(texts) if key(model) in key(t)][:10]
            if u.endswith('catalogo-parte1.pdf'):m['physical']={i:' '.join(texts[i-1].split())[:180] for i in [45,46]}
            d.close()
        elif 'html' in m['mime']:
            doc=html.fromstring(data)
            m['title']=' '.join(doc.xpath('//title/text()'))[:170]
            if 'vitro.bio' in u and 'antibodies' in u:m['panels']=[[clean(a)[:100],a.get('href')] for a in doc.xpath('//a[@href]') if 'pdf' in a.get('href').lower()][:32]
        return m
    except Exception as e:return dict(url=u,pages=refs[u],error=str(e)[:210],at=now())
if __name__=='__main__':
    with ThreadPoolExecutor(3) as pool:
        results=[]
        for item in pool.map(check,sorted(refs,key=lambda k:k not in pdfs)):
            results.append(item)
            save('external',results)
    print(len(results),len(pdfs),Counter(a.get('status') for a in results))
