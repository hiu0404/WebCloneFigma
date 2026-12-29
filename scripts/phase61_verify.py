"""Use the Phase 6 audit unmodified on two loopback production builds and the public site."""
import sys
import shutil
import phase6_audit as a

a.out = a.Path('reports/phase61/seo')
a.cache = a.Path('tmp/p61')
a.hosts.update(before='http://127.0.0.1:19662', after='http://127.0.0.1:19663')
a.out.mkdir(parents=True, exist_ok=True)
a.cache.mkdir(parents=True, exist_ok=True)
for f in ['http-history.json', 'history.csv']:
    shutil.copyfile(a.Path('reports/phase6') / f, a.out / f)

import phase6_verify
import phase6_report

for name in sys.argv[1:]:
    if name not in a.hosts:
        raise ValueError(name)
    a.run(name)
for name in ['before', 'after']:
    phase6_verify.verify(name)
phase6_report.audit()
before, after, live = [a.load(x)['pages'] for x in ['before','after','live']]
assert len(before) == 168 and before.keys() == after.keys() == live.keys()
rows = []
for k, row in after.items():
    for field in ['images','h1','title','desc','canonical','types','model','schema','primary','related','pdf','headings','internal']:
        assert a.json.dumps(row[field]).replace(':19663/',':19662/') == a.json.dumps(before[k][field]), (k,field)
    if 'Product' not in row['types']:
        continue
    assert 'Product' in live[k]['types']
    fields = ['title','h1','desc','brand','model','primary','images','schema','pdf','related']
    changed = [f for f in fields if a.json.dumps(row[f]).replace(a.hosts['after'],a.hosts['live'])!=a.json.dumps(live[k][f])]
    rows.append(dict(path=k,production=live[k]['model'],local=row['model'],differences=changed,
        liveLastmod=live[k]['lastmod'],localLastmod=row['lastmod']))
assert len(rows)==57 and sum(bool(x['local']) for x in rows)==43
assert {x['local'] for x in rows if x['local']!=x['production']}=={'EM 102','EM 109'}
phase6_report.write('reconciliation',rows)
assert not [x for x in a.load('metrics')['issues'] if x[0]=='after']
print('PARITY_OK',len(rows))
