"""Read-only check of published news pages, sitemap, and canonical tags."""

import concurrent.futures
import html
import json
import math
import re
import sys
import urllib.error
import urllib.parse
import urllib.request


BASE = "https://eco-link.vn"
TIMEOUT = 15


def get(path):
    request = urllib.request.Request(f"{BASE}{path}", headers={"User-Agent": "EcolinkNewsAudit/1.0"})
    with urllib.request.urlopen(request, timeout=TIMEOUT) as response:
        return response.status, response.geturl(), response.read().decode("utf-8", "replace")


def check_article(article, sitemap):
    path = f"/tin-tuc/{urllib.parse.quote(article['slug'])}"
    problems = []
    try:
        status, final_url, body = get(path)
        canonical_match = re.search(r'<link rel="canonical" href="([^"]+)"', body)
        canonical = html.unescape(canonical_match.group(1)) if canonical_match else ""
        if status != 200 or final_url != f"{BASE}{path}":
            problems.append(f"HTTP {status}, final URL {final_url}")
        if canonical != f"{BASE}{path}":
            problems.append(f"canonical {canonical or 'missing'}")
        if "<h1>" not in body or html.escape(article["title"], quote=False) not in body:
            problems.append("title absent from initial HTML")
        if re.search(r'<meta name="robots" content="[^\"]*noindex', body, re.I):
            problems.append("noindex meta")
        if f"{BASE}{path}</loc>" not in sitemap:
            problems.append("missing from sitemap")
    except (urllib.error.URLError, TimeoutError) as error:
        problems.append(f"request failed: {error}")
    return path, problems


def check_index_pages(articles, sitemap):
    expected = {f"/tin-tuc/{urllib.parse.quote(article['slug'])}" for article in articles}
    found = set()
    problems = []
    page_count = max(1, math.ceil(len(articles) / 6))
    for page in range(1, page_count + 1):
        path = "/tin-tuc" if page == 1 else f"/tin-tuc?page={page}"
        try:
            status, final_url, body = get(path)
            canonical_match = re.search(r'<link rel="canonical" href="([^"]+)"', body)
            canonical = html.unescape(canonical_match.group(1)) if canonical_match else ""
            if status != 200 or final_url != f"{BASE}{path}":
                problems.append(f"{path}: HTTP {status}, final URL {final_url}")
            if canonical != f"{BASE}{path}":
                problems.append(f"{path}: canonical {canonical or 'missing'}")
            if f"{BASE}{path}</loc>" not in sitemap:
                problems.append(f"{path}: missing from sitemap")
            if re.search(r'<meta name="robots" content="[^\"]*noindex', body, re.I):
                problems.append(f"{path}: noindex meta")
            found.update(re.findall(r'href="(/tin-tuc/[^"?#]+)"', body))
            if page < page_count and f'href="/tin-tuc?page={page + 1}"' not in body:
                problems.append(f"{path}: next-page link missing from initial HTML")
        except (urllib.error.URLError, TimeoutError) as error:
            problems.append(f"{path}: request failed: {error}")
    for path in sorted(expected - found):
        problems.append(f"{path}: not linked from initial news index HTML")
    return page_count, problems


def main():
    _, _, data = get("/api/news")
    _, _, sitemap = get("/sitemap.xml")
    _, _, robots = get("/robots.txt")
    articles = json.loads(data)
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        results = list(pool.map(lambda article: check_article(article, sitemap), articles))
    issues = [(path, problems) for path, problems in results if problems]
    page_count, index_issues = check_index_pages(articles, sitemap)
    print(f"Published news articles: {len(articles)}")
    print(f"News index pages: {page_count}")
    print(f"News index in sitemap: {f'{BASE}/tin-tuc</loc>' in sitemap}")
    print(f"Sitemap declared in robots.txt: {'Sitemap: ' + BASE + '/sitemap.xml' in robots}")
    print(f"Article pages with technical issues: {len(issues)}")
    for path, problems in issues:
        print(f"{path}: {', '.join(problems)}")
    print(f"Index page and crawlable-link issues: {len(index_issues)}")
    for issue in index_issues:
        print(issue)
    if issues or index_issues:
        sys.exit(1)


if __name__ == "__main__":
    main()
