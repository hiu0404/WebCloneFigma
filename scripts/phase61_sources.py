"""Recheck the public URLs of the actual Phase 6.1 build. Keep PDF text and binaries out of Git."""
import phase6_audit as a
a.out=a.Path('reports/phase61/seo')
a.cache=a.Path('tmp/p61')
import phase6_sources as sources
sources.refs.clear()
sources.pdfs.clear()
sources.pages=a.load('after')['pages']
for path,page in sources.pages.items():
    for url in page['external']+list(page['pdf']):
        url=a.urldefrag(url)[0]
        if url.startswith(('http://','https://')) and path not in sources.refs[url]:
            sources.refs[url].append(path)
    sources.pdfs.update(a.urldefrag(k)[0] for k in page['pdf'])
hashes={x['url']:x.get('sha256') for x in a.json.loads(a.Path('reports/phase6/external.json').read_text(encoding='utf8'))}
results=[]
with a.ThreadPoolExecutor(2) as pool:
    for item in pool.map(sources.check,sorted(sources.refs,key=lambda k:k not in sources.pdfs)):
        row={k:item[k] for k in ['url','status','pages','at','final','mime','size','count','sha256','hits','error'] if k in item}
        if item.get('sha256'):
            row['samePDF']=item['sha256']==hashes.get(item['url'])
        results.append(row)
        a.save('references',results)
print(len(results),len(sources.pdfs),a.Counter(x.get('status') for x in results))
