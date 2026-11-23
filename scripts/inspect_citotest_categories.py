import urllib.request
import ssl
import gzip
from lxml import html
import re

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

def fetch_doc(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(req, context=ctx, timeout=10) as resp:
        data = resp.read()
        if data[:2] == b'\x1f\x8b':
            data = gzip.decompress(data)
        return html.fromstring(data.decode('utf-8', errors='ignore'))

doc = fetch_doc("https://www.citotest.com/Histopathology-pl3507896.html")
links = doc.xpath("//a")
seen = set()
for a in links:
    href = a.get('href', '')
    text = re.sub(r'\s+', ' ', a.text_content()).strip()
    if href and text and ('-pl' in href or 'histopathology' in href.lower() or 'microscope' in href.lower() or 'slide' in href.lower() or 'cassette' in href.lower()):
        if (text, href) not in seen:
            seen.add((text, href))
            print(f"{text} -> {href}")
