"""Combine the cached public checks into portable audit tables, without fetching more data."""
from phase6_audit import *
from statistics import median

def write(name,rows):
    with (out/(name+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
        w=csv.DictWriter(f,fieldnames=rows[0].keys())
        w.writeheader()
        for row in rows:w.writerow({k:' '.join(map(str,v)) if isinstance(v,list) else v for k,v in row.items()})
def doc(env,path):
    return html.fromstring((cache/(env+hashlib.sha256(path.encode()).hexdigest()+'.html')).read_text(encoding='utf8'))
def paths(pages):
    route={'/':['/']};q=deque(['/'])
    while q:
        k=q.popleft()
        for i in pages[k]['internal']:
            if i not in route and i in pages:route[i]=route[k]+[i];q.append(i)
    return route
def day(s):return datetime.fromisoformat(s).replace(tzinfo=timezone.utc) if len(s)==10 else datetime.fromisoformat(s)
def title(a):return ' '.join(a['h1'])
def kind(a):return 'product' if 'Product' in a['types'] else 'article' if 'Article' in a['types'] else 'other'
def where(k):return hosts['live']+k
def audit():
    urls=[];images=[];proof=[];stats={};issues=[];categories=[];qa=[]
    for env in hosts:
        report=load(env);p=report['pages'];routes=paths(p)
        assets={x['url']:x for x in load(env+'-images')}
        summary=Counter()
        for k,a in p.items():
            d=doc(env,k)
            old=history.get(k,{})
            m=lambda n:d.xpath('//meta[@name=$n or @property=$n]/@content',n=n)
            main=d.xpath('//main')
            root=main[0] if main else d
            g=[x for t in d.xpath('//script[@type="application/ld+json"]/text()') for x in graph(json.loads(t))]
            summary[kind(a)]+=1
            tags=[('http',len(a['chain'])==1 and a['status']==200),('title',len(d.xpath('//title'))==1 and a['title']),('description',len(m('description'))==1 and a['desc']),('h1',len(a['h1'])==1 and title(a)),('canonical',len(d.xpath('//link[@rel="canonical"]'))==1 and a['canonical']==a['url']),('index',not re.search('noindex|nosnippet',a['robots']+a.get('robotsHeader',''),re.I)),('depth',k in routes and a['depth']<=3),('lastmod',a['lastmod'] and day(a['lastmod'])<=day(a['at'])),('content',len(clean(root))>55 and 'Không tìm thấy trang'!=title(a)),('og',m('og:url')==[a['url']] and m('og:title') and m('og:description') and a['og']),('duplicate image',len(set(a['images']))==len(a['images'])),('schema count',all(a['types'].count(x)<=1 for x in ['Product','Article','BreadcrumbList']))]
            for obj in g:
                if obj['@type']=='BreadcrumbList':
                    items=obj['itemListElement']
                    tags.append(('crumb position',[i['position'] for i in items]==list(range(1,len(items)+1))))
                if obj['@type'] in ('Product','Article'):
                    tags.append(('entity url',obj.get('url',a['url'])==a['url']))
                    if obj['@type']=='Product' and not any(obj.get(x) for x in ['offers','review','aggregateRating']):summary['withoutOffersOrReview']+=1
                    if obj['@type']=='Article':tags.append(('dateModified',obj.get('dateModified')==a['lastmod']))
            if a['primary']:
                tags.extend([('cover absent or duplicate',a['images'].count(a['primary'])==1),('cover not first',a['images'][:1]==[a['primary']]),('schema image',a['primary'] in a['schema'])])
                summary['models']+=bool(a['model'])
                summary['pdf']+=len(a['pdf'])
                summary['ogSVG']+=a['og'].endswith('.svg')
                summary['primarySVG']+=a['primary'].endswith('.svg')
                if a['related']:summary['withPost']+=1
            if kind(a)=='article' and a['related']:summary['withProduct']+=1
            summary['imageLoc']+=len(a['images'])
            summary['svg']+=sum(x.endswith('.svg') for x in a['images'])
            summary['noOgAlt']+=not bool(m('og:image:alt'))
            summary['noTwitterImage']+=not bool(m('twitter:image'))
            summary['flags35']+='date35' in old.get('flags','')
            for role,arr in [('primary',[a['primary']]),('image:loc',a['images']),('og',[a['og']]),('twitter',[a['twitter']])]:
                for u in filter(bool,arr):
                    asset=assets.get(u,{})
                    elements=[x for x in root.xpath('.//img') if urljoin(a['url'],x.get('src',''))==u]
                    el=elements[0].attrib if elements else {}
                    images.append(dict(env=env,page=a['url'],role=role,url=u,http=asset.get('status'),mime=asset.get('mime'),bytes=asset.get('size'),decoded=asset.get('decoded'),size=asset.get('dimensions'),viewBox=asset.get('svg'),script=asset.get('scripts'),remote=asset.get('external'),alt=m('og:image:alt') if role=='og' else el.get('alt'),width=el.get('width'),height=el.get('height'),srcset=el.get('srcset'),sizes=el.get('sizes'),loading=el.get('loading'),priority=el.get('fetchpriority'),error=asset.get('error')))
                    if u.startswith(hosts[env]+'/'):tags.append(('media',asset.get('status')==200 and asset['mime'].startswith('image/') and (asset.get('decoded') or asset.get('svg'))))
            failures=[label for label,val in tags if not val]
            if failures:issues.append([env,k,failures])
            urls.append(dict(env=env,url=a['url'],path=k,kind=kind(a),flags=old.get('flags','new'),initial=a['chain'][0][0],final=a['status'],canonical=a['canonical'],robots=a['robots'],header=a.get('robotsHeader'),indexable='index' not in failures,h1=title(a),schema=a['types'],model=a['model'],depth=a['depth'],route=' → '.join(routes.get(k,[])),incoming=a['inlinks'],primary=a['primary'],imageLoc=a['images'],og=a['og'],schemaImages=a['schema'],previous=old.get('lastmod_utc'),lastmod=a['lastmod'],result='review' if failures else 'pass',reason=failures,related=a['related']))
            if env!='after':continue
            if a['primary']:
                raw=json.loads(d.xpath('//*[@id="ecolink-detail"]/text()')[0])
                q=[x for x in root.xpath('.//h3') if clean(x).endswith('?') and x.getnext() is not None and x.getnext().tag=='p']
                for el in q:
                    ans=clean(el.getnext())
                    qa.append(dict(url=where(k),question=clean(el),chars=len(ans),start=ans[:118],empty=not ans,link=el.getparent().xpath('.//a/@href')[:1]))
                proof.append(dict(url=where(k),h1=title(a),brand=(a['brand'] or {}).get('name'),historical=old.get('model'),model=a['model'],specs=len(raw.get('guide',{}).get('specs',[])),source=list(a['pdf']),FAQ=len(q),decision='Dòng cassette, không phải mã màu' if a['model'].startswith('EM ') else 'Hai mô-đun riêng' if 'BEC150' in a['model'] else 'Giữ model' if a['model'] else 'CODE theo Set10-10, không gán model' if old.get('model') else 'Không suy model từ REF, tên hoặc quy cách'))
            if 'cat16' in old.get('flags',''):
                categories.append(dict(url=where(k),heading=a['headings'][-1],answer=' '.join(clean(i) for i in root.xpath('.//p')[:2])[:260],criteria=' '.join(clean(i) for i in root.xpath('.//p')[2:5]),faq=[clean(i) for i in root.xpath('.//summary')],productLinks=[x for x in a['internal'] if x.startswith('/san-pham/')],sources=a['external'],review='Tài liệu Bio-Optica, xem pdf-details / pdf-review' if a['external'] else 'Giữ phạm vi Pháp y, chỉ hướng dẫn chọn' if k.endswith(('tissue-processing','drying-table')) else 'Giữ nội dung. Đối chiếu qua trang chi tiết, chưa duyệt mới mọi phát biểu.'))
        summary.update(dict(urls=len(p),depth=max(i['depth'] for i in p.values()),uniquePDF=len({urldefrag(i)[0] for a in p.values() for i in a['pdf']}),duplicatesTitle=sum(c>1 for c in Counter(i['title'] for i in p.values()).values()),duplicateDesc=sum(c>1 for c in Counter(i['desc'] for i in p.values()).values()),external=len({u for a in p.values() for u in a['external']})))
        stats[env]=summary
    for name,data in [('urls',urls),('images',images),('products',proof),('categories',categories),('faq',qa)]:write(name,data)
    save('metrics',dict(stats=stats,issues=issues))
    print(stats['after'],len(issues),issues[:2])
def sources():
    p=load('after')['pages'];ext={x['url']:x for x in load('external')}
    evidence={x['url']:x for x in load('pdf-details')}
    result=[]
    for k,a in p.items():
        for link,label in a['pdf'].items():
            url,fragment=urldefrag(link)
            m=ext[url];detail=evidence.get(url,{})
            model=a['model'] or history.get(k,{}).get('model','')
            pages=m['hits'].get(model,[])
            point=fragment.replace('page=','')
            match=bool(pages and (not point or int(point) in pages))
            checked='Đối chiếu thêm' if detail.get('matches') else 'Tìm thấy chuỗi' if match else 'Cần đọc theo cấu hình'
            printed=''
            if 'biohiggins' in link:
                printed={'45':'79–80','46':'81–82'}[point]
                checked='Đã đọc hình và chữ, đúng model'
            if model in ('EM 102','EM 109'):checked='Dòng cassette trong bảng, xem cassette-review'
            extra=next((x for x in load('name-check') if x['page']==where(k)),{})
            if extra:
                point=extra['physical']
                checked='Tên hoặc nhóm vật tư trên trang' if not model else 'LP Low Profile, cần duyệt cấu hình' if model=='LP' else 'Trang 1 nêu TB686, đối chiếu tên thương mại qua hãng'
            result.append(dict(page=where(k),url=link,label=label,brand=(a['brand'] or {}).get('name'),model=model,physical=point or pages,printed=printed,bytes=m['size'],http=m['status'],mime=m['mime'],pageCount=m['count'],repaired=m['repaired'],hash=m['sha256'],at=m['at'],version=detail.get('version',extra.get('revision',[])),evidence=extra.get('excerpt') or detail.get('matches') or pages or m['sample'][:70],result=checked,approval='Chưa thay thế phê duyệt chuyên môn',next='Giữ catalogue và báo dung lượng' if printed else 'Xác minh tiếp. Không suy model từ mã' if not match else 'Giữ URL'))
    write('sources',result)
    write('external',[dict(url=u,status=m['status'],final=m['final'],seconds=m['sec'],source=m['pages'],result='Chuyển hướng, đã tải đích' if len(m['chain'])>1 else 'Đọc được PDF' if m.get('count') else 'HTTP thành công, chưa duyệt toàn văn',title=m.get('title','')) for u,m in ext.items()])
def labs():
    rows=[]
    for env in ['before','after']:
        runs=load(env+'-lab')
        for k in dict.fromkeys(x['path'] for x in runs):
            data=[r for r in runs if r['path']==k]
            rows.append(dict(env=env,path=k,runs=len(data),**{n:round(median(i[n] for i in data),3) for n in ['largest-contentful-paint','cumulative-layout-shift','total-blocking-time','total-byte-weight']}))
    write('lab',rows)
if __name__=='__main__':
    audit();sources();labs()
