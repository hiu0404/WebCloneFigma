"""Normalize the known Certbot-style HTTP www redirect, if identified unambiguously."""
import hashlib
import http.client
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import time

ROOT = Path('/etc/nginx')
ORIGIN = 'https://eco-link.vn/'
MARKER = 'url-vi-edge.json'
RULE = re.compile(rb'(\bif\s*\(\s*\$host\s*=\s*www\.eco-link\.vn\s*\)\s*\{\s*return\s+301\s+)https://\$host(\$request_uri\s*;\s*\})')


def digest(data):
    return hashlib.sha256(data).hexdigest()


def replace_file(path, data):
    status = path.stat()
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as temp:
        tmp = Path(temp.name)
        try:
            temp.write(data)
            temp.flush()
            os.fsync(temp.fileno())
            os.fchown(temp.fileno(), status.st_uid, status.st_gid)
            os.fchmod(temp.fileno(), status.st_mode & 0o7777)
            os.replace(tmp, path)
        finally:
            tmp.unlink(missing_ok=True)


def nginx(*args):
    subprocess.run(['nginx', *args], check=True, stdout=subprocess.DEVNULL)


def location():
    conn = http.client.HTTPConnection('www.eco-link.vn', timeout=8)
    try:
        conn.request('GET', '/', headers={'Cache-Control': 'no-cache'})
        answer = conn.getresponse()
        return answer.status, answer.getheader('Location')
    finally:
        conn.close()


def candidates():
    config = subprocess.run(['nginx', '-T'], check=True, capture_output=True).stdout
    files = set()
    for name in re.findall(rb'^# configuration file (/etc/nginx/[^:\r\n]+):$', config, re.M):
        path = Path(os.fsdecode(name)).resolve(strict=True)
        if path.is_relative_to(ROOT) and path.is_file():
            files.add(path)
    matches = []
    for path in sorted(files):
        original = path.read_bytes()
        revised, count = RULE.subn(rb'\g<1>https://eco-link.vn\g<2>', original)
        if count:
            matches.append((path, original, revised, count))
    return matches


def activate(backup):
    original_location = location()
    if original_location == (301, ORIGIN):
        print('URL_VI_EDGE_OK existing 301')
        return
    if original_location != (301, 'https://www.eco-link.vn/'):
        print('URL_VI_EDGE_PENDING unexpected HTTP redirect')
        return
    matches = candidates()
    if len(matches) != 1 or matches[0][3] != 1:
        print('URL_VI_EDGE_PENDING matching Certbot rule not unique')
        return
    path, original, revised, _ = matches[0]
    old_file = backup / 'url-vi-edge-original'
    marker = backup / MARKER
    with old_file.open('xb') as out:
        out.write(original)
    with marker.open('x', encoding='utf8') as out:
        json.dump(dict(path=str(path), previous=digest(original), current=digest(revised)), out)
    try:
        if path.read_bytes() != original:
            raise ValueError('Nginx configuration changed during inspection')
        replace_file(path, revised)
        nginx('-t')
        nginx('-s', 'reload')
        for _ in range(5):
            try:
                if location() == (301, ORIGIN):
                    print('URL_VI_EDGE_OK direct 301')
                    return
            except OSError:
                pass
            time.sleep(1)
        raise ValueError('Direct redirect was not confirmed')
    except (OSError, ValueError, subprocess.SubprocessError):
        rollback(backup)
        print('URL_VI_EDGE_PENDING rule restored')


def rollback(backup):
    marker = backup / MARKER
    if not marker.exists():
        return
    record = json.loads(marker.read_text(encoding='utf8'))
    path = Path(record['path']).resolve(strict=True)
    original = (backup / 'url-vi-edge-original').read_bytes()
    if not path.is_relative_to(ROOT) or digest(original) != record['previous']:
        raise ValueError('Invalid Nginx rollback record')
    current = digest(path.read_bytes())
    if current == record['current']:
        replace_file(path, original)
        nginx('-t')
        nginx('-s', 'reload')
    elif current != record['previous']:
        raise ValueError('Nginx changed after release. Review before restoring.')
    marker.rename(backup / 'url-vi-edge-reverted.json')
    print('URL_VI_EDGE_ROLLBACK_OK')


if __name__ == '__main__':
    mode, directory = sys.argv[1:]
    root = Path(directory)
    if not re.fullmatch(r'/root/ecolink-phase6\.[A-Za-z0-9]+', str(root)) or root.resolve() != root:
        raise ValueError('Invalid release backup path')
    if mode == 'activate':
        activate(root)
    elif mode == 'rollback':
        rollback(root)
    else:
        raise ValueError('Invalid edge operation')
