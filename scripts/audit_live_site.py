import urllib.request
import ssl
import re

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

urls_to_test = [
    "https://eco-link.vn/",
    "https://eco-link.vn/gioi-thieu",
    "https://eco-link.vn/san-pham",
    "https://eco-link.vn/giai-phau-benh",
    "https://eco-link.vn/vat-tu-tieu-hao",
    "https://eco-link.vn/hoa-chat",
    "https://eco-link.vn/khang-the",
    "https://eco-link.vn/kinh-hien-vi",
    "https://eco-link.vn/tin-tuc",
    "https://eco-link.vn/lien-he",
    "https://eco-link.vn/hang-dai-dien",
    "https://eco-link.vn/dich-vu-ho-tro",
    "https://eco-link.vn/sitemap.xml",
    "https://eco-link.vn/robots.txt"
]

for url in urls_to_test:
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'})
    try:
        with urllib.request.urlopen(req, context=ctx, timeout=10) as resp:
            data = resp.read().decode('utf-8', errors='ignore')
            title_match = re.search(r'<title>(.*?)</title>', data, re.IGNORECASE)
            title = title_match.group(1) if title_match else 'No title'
            print(f"[{resp.status}] {url} -> Title: {title} | Length: {len(data)}")
    except urllib.error.HTTPError as e:
        print(f"[{e.code}] {url} -> Error: {e.reason}")
    except Exception as e:
        print(f"[ERR] {url} -> {e}")
