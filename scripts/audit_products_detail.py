import urllib.request
import ssl
import json

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

req = urllib.request.Request("https://eco-link.vn/api/products", headers={'User-Agent': 'Mozilla/5.0'})
with urllib.request.urlopen(req, context=ctx, timeout=10) as resp:
    products = json.loads(resp.read().decode('utf-8'))

print(f"Total products: {len(products)}\n")

for i, p in enumerate(products, 1):
    title = p.get('title') or p.get('name')
    slug = p.get('slug')
    cat = p.get('category')
    parent = p.get('parentCategorySlug')
    child = p.get('categorySlug') or p.get('childCategorySlug')
    img = p.get('imageUrl')
    short_desc = p.get('shortDescription')
    content = p.get('content') or p.get('description')
    specs = p.get('specifications') or p.get('specs')
    brochure = p.get('brochureUrl') or p.get('brochure') or p.get('documentUrl')
    
    issues = []
    if not slug:
        issues.append("MISSING_SLUG")
    if not img:
        issues.append("MISSING_IMAGE")
    if not short_desc:
        issues.append("MISSING_SHORT_DESC")
    if not content or len(content) < 50:
        issues.append("SHORT_OR_NO_CONTENT")
    if not specs:
        issues.append("NO_SPECS")
    if not brochure:
        issues.append("NO_BROCHURE")
        
    print(f"#{i:02d} [{cat} -> {child}] {title} | slug: {slug} | issues: {', '.join(issues) if issues else 'OK'}")
