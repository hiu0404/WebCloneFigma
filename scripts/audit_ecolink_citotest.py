import json
from pathlib import Path

ROOT = Path(".")

# Load categories
with open(ROOT / "server/data/categories.json", "r", encoding="utf-8") as f:
    cats = json.load(f)

print("=== ECOLINK CATEGORIES ===")
for c in cats:
    print(f"- {c.get('name')} ({c.get('slug')})")
    for sub in c.get('subcategories', []):
        print(f"    * {sub.get('name')} ({sub.get('slug')})")

# Load products
with open(ROOT / "server/data/products.json", "r", encoding="utf-8") as f:
    prods = json.load(f)

print(f"\n=== ECOLINK PRODUCTS ({len(prods)}) ===")
for p in prods[:15]:
    print(f"- [{p.get('category')}] {p.get('name')} ({p.get('slug')})")

# Load existing news
with open(ROOT / "server/data/news.json", "r", encoding="utf-8") as f:
    news = json.load(f)

print(f"\n=== EXISTING NEWS ({len(news)}) ===")
for n in news:
    print(f"- [{n.get('category')}] {n.get('title')} -> slug: {n.get('slug')}")
