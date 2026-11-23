import re
from pathlib import Path

ROOT = Path(".")
routes_file = ROOT / "src" / "App.tsx"
if routes_file.exists():
    text = routes_file.read_text(encoding="utf-8")
    routes = re.findall(r'<Route\s+path=["\']([^"\']+)["\']', text)
    print("=== ROUTES IN APP.TSX ===")
    for r in routes:
        print(" ", r)
else:
    print("App.tsx not found, checking src...")
