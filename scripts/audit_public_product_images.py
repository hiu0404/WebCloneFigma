"""Check the image signals exposed by every public Ecolink product page.

Usage: python scripts/audit_public_product_images.py
"""

from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from io import BytesIO
import json
import sys
from urllib.parse import urljoin
from urllib.request import Request, urlopen
import xml.etree.ElementTree as ET

from PIL import Image


BASE = "https://eco-link.vn"
HEADERS = {"User-Agent": "Mozilla/5.0 (compatible; EcolinkProductImageAudit/1.0)"}
SITEMAP_NS = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
IMAGE_NS = "{http://www.google.com/schemas/sitemap-image/1.1}"


def read_url(url, limit=16_000_000):
    with urlopen(Request(url, headers=HEADERS), timeout=20) as response:
        data = response.read(limit + 1)
        if len(data) > limit:
            raise ValueError(f"response exceeds {limit} bytes")
        return data, response.headers.get_content_type()


class PageSignals(HTMLParser):
    def __init__(self):
        super().__init__()
        self.meta = {}
        self.canonical = ""
        self.images = []
        self.schemas = []
        self._schema_text = None

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if tag == "meta":
            key = attrs.get("property") or attrs.get("name")
            if key:
                self.meta[key.lower()] = attrs.get("content", "")
        elif tag == "link" and attrs.get("rel") == "canonical":
            self.canonical = attrs.get("href", "")
        elif tag == "img":
            self.images.append(attrs)
        elif tag == "script" and attrs.get("type") == "application/ld+json":
            self._schema_text = ""

    def handle_data(self, data):
        if self._schema_text is not None:
            self._schema_text += data

    def handle_endtag(self, tag):
        if tag == "script" and self._schema_text is not None:
            try:
                schema = json.loads(self._schema_text)
                self.schemas.extend(schema.get("@graph", [schema]))
            except (ValueError, AttributeError):
                pass
            self._schema_text = None


def inspect_product(product, sitemap_images):
    url = f"{BASE}/san-pham/{product['slug']}"
    issues = []
    result = {"title": product.get("title") or product.get("name"), "url": url}
    image_url = urljoin(BASE, product.get("imageUrl") or "")
    result["stored_image"] = image_url
    result["gallery_count"] = len(product.get("imageUrls") or []) + len(product.get("installationPhotos") or [])
    seo_image = image_url

    try:
        page, content_type = read_url(url)
        if content_type != "text/html":
            issues.append(f"page_content_type:{content_type}")
        signals = PageSignals()
        signals.feed(page.decode("utf-8", errors="replace"))
        product_schemas = [node for node in signals.schemas if node.get("@type") == "Product"]
        schema_images = [urljoin(BASE, image) for node in product_schemas for image in node.get("image", [])]
        meta_description = signals.meta.get("description", "")
        seo_image = signals.meta.get("og:image") or image_url
        result["seo_image"] = seo_image
        if signals.canonical != url:
            issues.append("canonical_mismatch")
        if seo_image not in sitemap_images.get(url, []):
            issues.append("missing_sitemap_image")
        if seo_image not in schema_images:
            issues.append("missing_product_schema_image")
        if image_url not in schema_images:
            issues.append("missing_stored_image_in_schema")
        if not any(urljoin(BASE, img.get("src", "")) == seo_image for img in signals.images):
            issues.append("missing_html_image")
        if not meta_description:
            issues.append("missing_meta_description")
    except Exception as error:
        issues.append(f"page_error:{type(error).__name__}:{error}")

    try:
        image_data, content_type = read_url(seo_image)
        if not content_type.startswith("image/"):
            issues.append(f"image_content_type:{content_type}")
        with Image.open(BytesIO(image_data)) as image:
            image.verify()
        with Image.open(BytesIO(image_data)) as image:
            width, height = image.size
        result["dimensions"] = f"{width}x{height}"
        result["bytes"] = len(image_data)
        if min(width, height) < 300:
            issues.append("very_small_image")
        elif min(width, height) < 600:
            issues.append("small_image")
    except Exception as error:
        issues.append(f"image_error:{type(error).__name__}:{error}")

    result["issues"] = issues
    return result


def main():
    products = json.loads(read_url(f"{BASE}/api/products")[0])
    sitemap = ET.fromstring(read_url(f"{BASE}/sitemap.xml")[0])
    sitemap_images = {
        item.findtext(f"{SITEMAP_NS}loc"): [node.text for node in item.findall(f"{IMAGE_NS}image/{IMAGE_NS}loc")]
        for item in sitemap.findall(f"{SITEMAP_NS}url")
    }
    active = [product for product in products if product.get("status") == "active" and product.get("slug")
              and f"{BASE}/san-pham/{product['slug']}" in sitemap_images]
    with ThreadPoolExecutor(max_workers=6) as executor:
        results = list(executor.map(lambda product: inspect_product(product, sitemap_images), active))
    issues = Counter(issue for result in results for issue in result["issues"])
    print(f"Products in API: {len(products)}; active product pages in sitemap: {len(active)}")
    print("Issue counts:", json.dumps(issues, ensure_ascii=False, indent=2))
    for result in results:
        if result["issues"]:
            print(json.dumps({key: result[key] for key in ("title", "dimensions", "gallery_count", "issues") if key in result}, ensure_ascii=False))
    return 1 if any(key.startswith(("page_error", "image_error")) for key in issues) else 0


if __name__ == "__main__":
    sys.exit(main())
