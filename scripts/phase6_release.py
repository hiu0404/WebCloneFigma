"""Local files only. Compare the release audit with the actual sitemap, not a site-wide union."""
import json
import sys
from collections import Counter
from urllib.parse import urlsplit
from xml.etree import ElementTree as ET

def verify(report, sitemap):
    with open(report, encoding='utf8') as f:
        rows=json.load(f)
    root=ET.parse(sitemap).getroot()
    urls={u.findtext('{*}loc'):u for u in root}
    if len(urls)!=len(root) or len(urls)!=len(rows['pages']):
        raise ValueError('Unexpected XML count')
    n=0
    tested={x['url'] for x in rows['imageChecks'] if x.get('status')==200}
    for p in rows['pages']:
        u=urls[p['url']]
        if not u.findtext('{*}lastmod'):raise ValueError(p['path'])
        if p['type']!='product':continue
        n+=1
        images=[i.text for i in u.findall('{*}image/{*}loc')]
        if not images or not p['images'] or images[0]!=p['images'][0] or max(Counter(images).values())!=1:
            raise ValueError('Missing or duplicate cover '+p['path'])
        for image in images:
            if image not in tested or urlsplit(image).netloc!=urlsplit(p['url']).netloc:
                raise ValueError('Unchecked image '+image)
    if not n:raise ValueError('No products')
    print('PHASE6_IMAGES_OK',n)
if __name__=='__main__':verify(*sys.argv[1:])
