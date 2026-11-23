import urllib.request
import ssl
import json

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

def get_api(endpoint):
    url = f"https://eco-link.vn{endpoint}"
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(req, context=ctx, timeout=10) as resp:
        return json.loads(resp.read().decode('utf-8'))

products = get_api('/api/products')
categories = get_api('/api/categories')
brands = get_api('/api/brands')
news = get_api('/api/news')

print("=== LIVE CATEGORIES ===")
for c in categories:
    print(f"- {c.get('label')} (slug: {c.get('slug')}, id: {c.get('id')})")
    for child in c.get('children', []):
        print(f"    * {child.get('label')} ({child.get('slug')})")

print(f"\n=== LIVE PRODUCTS ({len(products)}) ===")
# breakdown products by category
from collections import Counter
cat_counts = Counter()
for p in products:
    cat = p.get('parentCategorySlug') or p.get('category') or 'unknown'
    cat_counts[cat] += 1
for cat, cnt in cat_counts.items():
    print(f"Category '{cat}': {cnt} products")

print("\nSample Products:")
for p in products[:10]:
    print(f"- [{p.get('category')}] {p.get('title')} (slug: {p.get('slug')}) - Img: {bool(p.get('imageUrl'))} - Desc: {bool(p.get('shortDescription') or p.get('description'))}")

print(f"\n=== LIVE NEWS ({len(news)}) ===")
news_cat_counts = Counter(n.get('category') for n in news)
for ncat, cnt in news_cat_counts.items():
    print(f"News category '{ncat}': {cnt} articles")
print("Latest 5 news:")
for n in news[:5]:
    print(f"- [{n.get('category')}] {n.get('title')} ({n.get('publishedAt')})")

print(f"\n=== LIVE BRANDS ({len(brands)}) ===")
for b in brands:
    print(f"- {b.get('name')} ({b.get('country')}) - {b.get('url')}")
