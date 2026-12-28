"""Run after phase6_audit.py. Match the first SSR detail image to its own parsed XML record."""
from phase6_audit import load,sys
def verify(env):
    rows=load(env)['pages']
    images={i['url']:i for i in load(env+'-images')}
    failed=[]
    products=0
    for path,r in rows.items():
        assert not r.get('error'),path
        if 'Product' not in r['types']:continue
        products+=1
        urls=r['images']
        if not r['primary'] or urls.count(r['primary'])!=1 or urls[0]!=r['primary']:
            failed.append(path+' missing or not first: '+r['primary'])
        assert len(urls)==len(set(urls)),path
        assert all(images.get(u,{}).get('status')==200 and images[u]['mime'].startswith('image/') and (images[u].get('decoded') or images[u].get('svg')) for u in urls),path
        assert set(urls)==set(r['schema']) or r['primary'] not in urls,path
    print(env,products,'products',len(failed),'failures')
    assert products and not failed,failed
if __name__=='__main__':verify(sys.argv[1])
