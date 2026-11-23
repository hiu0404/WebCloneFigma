import urllib.request
import ssl
import re

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

req = urllib.request.Request("https://eco-link.vn/", headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'})
with urllib.request.urlopen(req, context=ctx, timeout=10) as resp:
    html = resp.read().decode('utf-8')

print("=== LIVE HOMEPAGE META INSPECTION ===")
print("Title:", re.findall(r'<title>(.*?)</title>', html))
print("Meta Description:", re.findall(r'<meta\s+name=["\']description["\']\s+content=["\'](.*?)["\']', html, re.I))
print("Meta Keywords:", re.findall(r'<meta\s+name=["\']keywords["\']\s+content=["\'](.*?)["\']', html, re.I))
print("Canonical:", re.findall(r'<link\s+rel=["\']canonical["\']\s+href=["\'](.*?)["\']', html, re.I))
print("OG Title:", re.findall(r'<meta\s+property=["\']og:title["\']\s+content=["\'](.*?)["\']', html, re.I))
print("OG Image:", re.findall(r'<meta\s+property=["\']og:image["\']\s+content=["\'](.*?)["\']', html, re.I))
print("Robots meta:", re.findall(r'<meta\s+name=["\']robots["\']\s+content=["\'](.*?)["\']', html, re.I))
print("Viewport:", re.findall(r'<meta\s+name=["\']viewport["\']\s+content=["\'](.*?)["\']', html, re.I))

# Check sitemap
sitemap_req = urllib.request.Request("https://eco-link.vn/sitemap.xml", headers={'User-Agent': 'Mozilla/5.0'})
with urllib.request.urlopen(sitemap_req, context=ctx, timeout=10) as resp:
    sitemap_data = resp.read().decode('utf-8')
    locs = re.findall(r'<loc>(.*?)</loc>', sitemap_data)
    print(f"\nSitemap URL count: {len(locs)}")
    print("Sample sitemap URLs:", locs[:10])

# Check robots.txt
robots_req = urllib.request.Request("https://eco-link.vn/robots.txt", headers={'User-Agent': 'Mozilla/5.0'})
with urllib.request.urlopen(robots_req, context=ctx, timeout=10) as resp:
    print("\nRobots.txt content:\n", resp.read().decode('utf-8'))
