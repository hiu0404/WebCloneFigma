"""Read-only audit of the published product URLs in the live sitemap."""

import concurrent.futures
import html
import re
import sys
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET


BASE = "https://eco-link.vn"


def fetch(url):
    request = urllib.request.Request(url, headers={"User-Agent": "EcolinkProductAudit/1.0"})
    with urllib.request.urlopen(request, timeout=20) as response:
        return response.status, response.geturl(), response.read().decode("utf-8", "replace")


def check_product(url):
    problems = []
    try:
        status, final_url, body = fetch(url)
        canonical = re.search(r'<link rel="canonical" href="([^"]+)"', body)
        canonical_url = html.unescape(canonical.group(1)) if canonical else ""
        if status != 200 or final_url != url:
            problems.append(f"HTTP {status}, final URL {final_url}")
        if canonical_url != url:
            problems.append(f"canonical {canonical_url or 'missing'}")
        if not re.search(r"<title>[^<]+</title>", body):
            problems.append("missing title")
        if not re.search(r'<meta name="description" content="[^"]+"', body):
            problems.append("missing description")
        if not re.search(r"<h1>[^<]+</h1>", body):
            problems.append("product title absent from initial HTML")
        if re.search(r'<meta name="robots" content="[^"]*noindex', body, re.I):
            problems.append("noindex meta")
        if '"@type":"Product"' not in body:
            problems.append("missing Product structured data")
    except (urllib.error.URLError, TimeoutError) as error:
        problems.append(f"request failed: {error}")
    return url, problems


def main():
    _, _, sitemap = fetch(f"{BASE}/sitemap.xml")
    root = ET.fromstring(sitemap)
    urls = [item.text for item in root.findall(".//{*}loc")
            if item.text and item.text.startswith(f"{BASE}/san-pham/")]
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        results = list(pool.map(check_product, urls))
    issues = [(url, problems) for url, problems in results if problems]
    _, _, catalog = fetch(f"{BASE}/san-pham")
    linked = {url for url in urls if f'href="{url.removeprefix(BASE)}"' in catalog}
    print(f"Product URLs in sitemap: {len(urls)}")
    print(f"Product pages with technical issues: {len(issues)}")
    print(f"Product links in initial catalog HTML: {len(linked)}/{len(urls)}")
    for url, problems in issues:
        print(f"{url}: {', '.join(problems)}")
    for url in sorted(set(urls) - linked):
        print(f"Not linked from initial catalog HTML: {url}")
    if issues or len(linked) != len(urls):
        sys.exit(1)


if __name__ == "__main__":
    main()
