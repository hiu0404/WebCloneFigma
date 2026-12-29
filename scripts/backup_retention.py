"""Ecolink deployment retention. Linux production paths are not configurable."""
import argparse
import contextlib
import datetime
import hashlib
import json
import os
import posixpath
from pathlib import Path
import re
import shutil
import stat
import subprocess
import sys
import tarfile
import tempfile
import time
import xml.etree.ElementTree as ET

ROOT = Path('/root')
APP = ROOT / 'WebCloneFigma'
LOCK = ROOT / '.ecolink-phase3.lock'
REPORTS = ROOT / '.ecolink-retention-reports'
SITE = 'https://eco-link.vn'
PATTERN = re.compile(r'ecolink-(phase6|phase51|phase5|catalog|lastmod|seo-parity|tt130|bpro450|catalog-guides|mobile-news|product-display|pathology-scope|equipment-scope|pathology-five|bio4)\.([a-zA-Z0-9]{8})')
SHA = re.compile('[a-f0-9]{40}')
DATA = ('public/uploads/', 'server/data/')
MIB = 1024 ** 2


class Unsafe(Exception):
    pass


def require(condition, reason):
    if not condition:
        raise Unsafe(reason)


def run(*args, timeout=180, cwd=None):
    return subprocess.run(args, cwd=cwd, check=True, capture_output=True,
                          timeout=timeout, stdin=subprocess.DEVNULL).stdout


def git(*args):
    return run('git', '--no-optional-locks', *args, cwd=APP)


def rev(ref):
    return git('rev-parse', '--verify', '--end-of-options', ref + '^{commit}').decode().strip()


def text(path):
    require(path.is_file() and not path.is_symlink() and path.stat().st_size <= 512, 'metadata')
    return path.read_text().strip()


def sha(source):
    h = hashlib.sha256()
    for chunk in iter(lambda: source.read(MIB), b''):
        h.update(chunk)
    return h.hexdigest()


def digest(path):
    with path.open('rb') as f:
        return sha(f)


def manifest(path):
    result = {}
    for line in path.read_text().splitlines():
        value, sep, name = line.partition('  ')
        require(sep and name and re.fullmatch('[a-f0-9]{64}', value) and name not in result
                and '..' not in Path(name).parts, 'manifest')
        result[name] = value
    require(result, 'empty-manifest')
    return result


def strict_tree(folder):
    # Do not traverse symlinks, bind mounts, special files or multi-link files.
    # The one project-created node_modules link is only unlinked, never followed.
    require(folder.parent == ROOT and PATTERN.fullmatch(folder.name)
            and folder.resolve(strict=True) == folder and folder.is_dir(), 'path')
    dev = ROOT.stat().st_dev
    mounts = mount_paths()
    fingerprint = hashlib.sha256()
    pending = [folder]
    files = {}
    while pending:
        p = pending.pop()
        st = p.lstat()
        name = p.relative_to(folder).as_posix()
        require(p.name != '.git', 'nested-git')
        require(st.st_dev == dev and str(p) not in mounts and
                (os.name != 'posix' or st.st_uid == os.geteuid()), 'mount/owner')
        fingerprint.update(repr((name, st.st_ino, st.st_size, st.st_ctime_ns, st.st_mode)).encode())
        if stat.S_ISLNK(st.st_mode):
            safe_links = {'stage/node_modules': str(APP / 'node_modules'),
                          'stage/scripts/media/node_modules/.bin/semver': '../semver/bin/semver.js'}
            require(os.readlink(p) == safe_links.get(name)
                    and not (APP / 'node_modules').is_symlink(), 'symlink')
        elif stat.S_ISDIR(st.st_mode):
            # git archive emits 0775 directories. Only allow those inside
            # the private mktemp directory and with our own trusted group.
            if os.name == 'posix':
                require(not st.st_mode & 0o002 and
                        (not st.st_mode & 0o020 or st.st_gid == os.getegid()) and
                        (p != folder or not st.st_mode & 0o077), 'writable-dir')
            pending.extend(sorted(p.iterdir()))
        else:
            require(stat.S_ISREG(st.st_mode) and st.st_nlink == 1, 'hardlink/special')
            files[name] = st.st_size
    return fingerprint.hexdigest(), files


def mount_paths():
    return {re.sub(r'\\([0-7]{3})', lambda m: chr(int(m[1], 8)), s.split()[4])
            for s in Path('/proc/self/mountinfo').read_text().splitlines()}


def references():
    """Report holders without logging command lines, environment or file content."""
    used = set()
    deleted = {}
    def record(value):
        used.update(re.findall(r'/root/ecolink-[a-zA-Z0-9-]+\.[A-Za-z0-9]{8}', value))
    for proc in Path('/proc').glob('[0-9]*'):
        if int(proc.name) == os.getpid():
            continue
        try:
            record((proc / 'cmdline').read_bytes().decode(errors='ignore'))
            for link in [proc / 'cwd', proc / 'root', proc / 'exe', *(proc / 'fd').iterdir()]:
                try:
                    value = os.readlink(link)
                    record(value)
                    if value.startswith('/') and value.endswith(' (deleted)'):
                        st = link.stat()
                        if stat.S_ISREG(st.st_mode) and st.st_dev == ROOT.stat().st_dev:
                            deleted[(st.st_dev, st.st_ino)] = st.st_blocks * 512
                except (FileNotFoundError, ProcessLookupError):
                    pass
            record((proc / 'maps').read_text(errors='ignore'))
        except (FileNotFoundError, ProcessLookupError):
            pass
    for parent in (APP, Path('/etc/nginx'), Path('/etc/systemd/system'), Path('/etc/cron.d'),
                   Path('/var/spool/cron'), Path('/etc/cron.daily')):
        if not parent.is_dir():
            continue
        for directory, dirs, files in os.walk(parent, onerror=fail):
            for name in dirs + files:
                obj = Path(directory) / name
                if obj.is_symlink():
                    record(str(obj.resolve()))
                elif parent != APP and obj.is_file():
                    record(obj.read_text(errors='ignore'))
    for path in (ROOT/'.pm2/dump.pm2',Path('/etc/crontab')):
        if path.is_file():
            record(path.read_text(errors='ignore'))
    return used, sum(deleted.values())


def fail(exc):
    raise exc


def check_logical_path(name):
    require(name and not name.startswith('/') and '..' not in Path(name).parts
            and '\n' not in name and posixpath.normpath(name)==name, 'archive-path')


def nginx_link(name, link):
    # Work on POSIX archive names, not files on the machine doing the audit.
    # Do not resolve, follow or extract a symlink. Only the deploy runner's
    # Nginx tree may contain it, never a CMS file, upload or build asset.
    require(name.startswith('etc/nginx/') and link and '\n' not in link, 'nginx-link')
    dest = posixpath.normpath(posixpath.join('/',posixpath.dirname(name),link))
    require(dest.startswith(('/etc/nginx/', '/usr/share/nginx/modules-available/'))
            and name != 'etc/nginx/nginx.conf' and dest != '/'+name, 'nginx-link')
    return 'link:' + link


def runtime_archive(b, state):
    # Read regular members as streams. Never extract paths or dereference tar links.
    verified = {}
    names = set()
    parents = set()
    with tarfile.open(b/'runtime.tgz', 'r|gz') as ar:
        for entry in ar:
            name = entry.name.removeprefix('./')
            check_logical_path(name)
            # tar ... . -C /etc nginx writes "nginx/...", while the app
            # is prefixed with "./". Never let an app path impersonate it.
            if name.startswith(('nginx/', 'etc/nginx/')) or name in ('nginx','etc/nginx'):
                require(not entry.name.startswith('./'), 'app-nginx-collision')
                if name == 'nginx' or name.startswith('nginx/'):
                    name = 'etc/'+name
            require(name not in names, 'tar-duplicate')
            names.add(name)
            for parent in Path(name).parents:
                key = parent.as_posix()
                require(key not in verified, 'tar-parent-not-dir')
                parents.add(key)
            if entry.isdir():
                continue
            require(name not in parents, 'tar-parent-not-dir')
            if entry.issym():
                verified[name] = nginx_link(name,entry.linkname)
                continue
            require(entry.isfile(), 'tar-hardlink-or-special')
            verified[name] = sha(ar.extractfile(entry))
    require('etc/nginx/nginx.conf' in verified and 'dist/index.html' in verified,
            'missing-nginx/dist')
    require(all(verified.get(n) == h for n, h in state.items()), 'runtime-mismatch')
    require({n for n in verified if n.startswith(DATA)} == {n for n in state if n.startswith(DATA)},
            'unlisted-runtime')
    for n, h in verified.items():
        if n.startswith('dist/'):
            rel = n[5:]
            require(digest(b/'previous-dist'/rel) == h, 'previous-dist')
    # Compare the actual extracted copy used by rollback, including revision ledgers.
    for n in list(state) + ['dist/index.html']:
        check_logical_path(n)
        require(digest(b/'verify'/n) == verified[n], 'verify-mismatch')
    return verified


def provenance(b):
    match = PATTERN.fullmatch(b.name)
    require(match and b.parent == ROOT and b.resolve(strict=True) == b, 'not-managed')
    kind, suffix = match.groups()
    release, old, branch = [text(b / n) for n in ('release','previous','branch')]
    require(SHA.fullmatch(release) and SHA.fullmatch(old) and old != release, 'bad-commit')
    require(re.fullmatch(r'[A-Za-z0-9_./-]+', branch) and not branch.startswith('-'), 'branch')
    label = {'phase51':'seo-phase51', 'phase5':'seo-phase5'}.get(kind, kind)
    ref = 'release/' + label + '-' + release[:10] + '-' + suffix
    require(rev('refs/heads/'+ref) == release and rev('refs/heads/'+branch) == old, 'branch-changed')
    git('merge-base', '--is-ancestor', old, release)
    script = 'scripts/deploy-phase6.sh' if kind == 'phase6' else 'scripts/deploy-phase51.sh'
    runner = git('show', release + ':' + script).decode()
    require('mktemp -d /root/ecolink-' + kind + '.XXXXXXXX' in runner and 'rollback()' in runner,
            'runner')
    return ref, branch, release, old, runner


def restore_checks(b, release, old, runner, files):
    require(not any(n.startswith(('revert.', 'failed-dist/')) for n in files), 'reverted')
    for n in ('public.json','new.json','check.json','preview.json','applied.json','pm2.json'):
        require((b/n).is_file() and json.loads((b/n).read_bytes()), 'incomplete')
    require((b/'applied.json').read_bytes() == (b/'preview.json').read_bytes(), 'activation')
    check = json.loads((b/'check.json').read_bytes())
    require(check['changed'] == [] and check['removed'] == [], 'incomplete-check')
    require(json.loads((b/'public.json').read_bytes())['pages'], 'empty-audit')
    if 'retention-success.json' in files or 'retention --apply --deployed' in runner:
        mark = json.loads((b/'retention-success.json').read_bytes())
        require(mark['release'] == release and mark['previous'] == old and
                mark['archive'] == digest(b/'archive.sha256'), 'success-marker')
    expected = {str(b/n):digest(b/n) for n in ('runtime.tgz','source.tgz')}
    require(manifest(b/'archive.sha256') == expected, 'archive-checksum')
    with tarfile.open(b/'source.tgz','r:gz') as src:
        require(src.pax_headers.get('comment') == old, 'source-origin')
        require(src.getmember('package.json').isfile() and src.getmember('server/index.js').isfile(),
                'source')
    for fn in ('source.tgz','runtime.tgz'):
        run('gzip','-t',str(b/fn))
    state = manifest(b/'state.sha256')
    locked = manifest(b/'locked.sha256')
    require({'package-lock.json','.env.local'} <= locked.keys() <= {'.env','.env.local','package-lock.json'}
            and all(k.startswith(DATA) for k in state), 'locked-manifest')
    require(all('server/data/'+f+'.json' in state for f in
                ('products','microscopes','forensic-products','picc-products','categories',
                 'news','admin-auth','public-revisions','release-revisions')), 'missing-data')
    archived = runtime_archive(b, {**state, **locked})
    require(all(archived.get(n) == digest(b/'verify'/n) for n in locked), 'config')
    if 'url-vi-edge-original' in files:
        require('url-vi-edge.json' in files, 'nginx-marker')
    if 'url-vi-edge.json' in files:
        edge = json.loads((b/'url-vi-edge.json').read_bytes())
        require(digest(b/'url-vi-edge-original') == edge['previous'], 'nginx-backup')
    if 'leica/ready' in files or 'leica/plan.json' in files:
        plan = json.loads((b/'leica/plan.json').read_bytes())
        require(text(b/'leica/ready') == plan['token'], 'leica-marker')
        for key in ('microscopes', 'forensic-products'):
            require(digest(b/'leica'/(key+'.json')) == plan['digest'][key]
                    == state['server/data/'+key+'.json'], 'leica-data')
    return archived, locked

# Backup artefacts emitted by known deployment scripts. Unknown additions protect the folder.
OUTPUT = set("""previous branch release status working.patch source.tgz runtime.tgz archive.sha256
archive-list pm2.json dump.pm2 state.sha256 locked.sha256 current.sha256 preserved.sha256
stable.sha256 old.json recheck.json preview.json trial.json applied.json check.json stopped
test.log typecheck.log build.log lint.log media.log staging.log staging-seo.json public.json
variants.json stage.xml site1.xml site2.xml live.xml live.js admin.html home.html new.json
leica-before.json staging-seo.json.leica.json public.json.leica.json leica-preserved
leica-repeat.json retention-success.json""".split())


def git_files(release):
    data = git('ls-tree','-r','-z',release)
    return {line.split(b'\t',1)[1].decode(): line.split(b'\t',1)[0].split()[-1].decode()
            for line in data.split(b'\0') if line}


def revision_data(path):
    obj = json.loads(path.read_bytes())
    def valid(items):
        return isinstance(items, dict) and bool(items) and all(
            isinstance(v,dict) and set(v) == {'url','hash','modified'}
            and isinstance(v['url'],str) and v['url'].startswith('/')
            and re.fullmatch('[0-9a-f]{64}',v['hash']) for v in items.values())
    if path.name == 'public-revisions.json':
        return valid(obj)
    return set(obj) == {'before','after'} and all(valid(obj[k]) for k in obj)


def blob_matches(path, oid):
    h = hashlib.sha1(b'blob '+str(path.stat().st_size).encode()+b'\0')
    with path.open('rb') as stream:
        for chunk in iter(lambda: stream.read(MIB), b''):
            h.update(chunk)
    return h.hexdigest() == oid


def stage_safe(row):
    b = row['path']
    target = b/'stage'
    if not target.is_dir() or (target/'dist').exists() or not (target/'package.json').is_file():
        return False
    tracked = git_files(row['release'])
    for name in row['files']:
        if not name.startswith('stage/'):
            continue
        n = name[6:]
        if n in tracked:
            if not blob_matches(b/name, tracked[n]):
                return False
        elif n.startswith('scripts/media/node_modules/'):
            # Only dependency cache created by the pinned npm ci command.
            if 'npm ci --prefix scripts/media' not in row['runner'] or not (target/'scripts/media/node_modules/.package-lock.json').is_file():
                return False
        elif n in ('server/data/public-revisions.json', 'server/data/release-revisions.json'):
            if not revision_data(b/name):
                return False
        elif n in ('server/data/microscopes.json','server/data/forensic-products.json') and (b/'leica/ready').exists():
            if digest(b/name) != json.loads((b/'leica/plan.json').read_bytes())['after'][Path(n).stem]:
                return False
        elif row['archive'].get(n) != digest(b/name):
            return False
    return True


def duplicate_only(row, retained):
    # Preserve unknown runtime files, modified source, custom snapshots, CMS and secrets.
    b = row['path']
    tracked = git_files(row['old'])
    archive = row['archive']
    for n in row['files']:
        if n.startswith('verify/'):
            if digest(b/n) != archive.get(n[7:]):
                return False
        elif n.startswith('previous-dist/'):
            if digest(b/n) != archive.get('dist/'+n[14:]):
                return False
        elif not n.startswith('stage/') and n not in OUTPUT:
            return False
    if (b/'stage').exists() and not row['stage_safe']:
        return False
    if (b/'working.patch').stat().st_size and digest(b/'working.patch') not in retained.get('@patch',set()):
        return False
    for name, value in archive.items():
        if name.startswith('dist/') and not name.startswith('dist/uploads/'):
            continue
        if name in ('server/data/public-revisions.json','server/data/release-revisions.json'):
            if revision_data(b/'verify'/name):
                continue
        if name.startswith('dist/uploads/') and value == archive.get('public/'+name[5:]):
            continue
        if value in retained.get(name,set()):
            continue
        if name in tracked and not name.startswith(DATA) and not name.startswith('.env'):
            # Compare against original Git bytes rather than trusting a clean status.
            if hashlib.sha256(git('show', row['old']+':'+name)).hexdigest() == value:
                continue
        if name == 'server/data/admin-auth.log':
            oldlog = (b/'verify'/name).read_bytes()
            if (APP/name).is_file() and (APP/name).read_bytes().startswith(oldlog):
                continue
        return False
    return True


def rollback_mode(runner, old):
    if 'if [[ "$RELEASE" == --rollback ]]' not in runner:
        return None
    match = re.search(r'^\s*([a-z0-9-]+)\)\s*\n\s*BASE='+old+r'\s*$', runner, re.M)
    if match:
        return match.group(1)
    if re.search('^BASE='+old+'$', runner, re.M):
        return 'url-vi'
    return None


def size(path):
    return int(run('du','-sx','-B1','--',str(path)).split()[0])


def total_allocated(rows):
    # One du invocation counts shared inodes only once across all roots.
    roots = [str(r['path']) for r in rows if r['path'].is_dir() and not r['path'].is_symlink()]
    if not roots:
        return 0
    return int(run('du','-sxc','-B1','--',*roots).splitlines()[-1].split()[0])


def success_logs():
    ok = set()
    for logfile in ROOT.glob('deploy-*.log'):
        if logfile.is_symlink() or not logfile.is_file() or logfile.stat().st_size > 16*MIB:
            continue
        for line in logfile.read_text(errors='ignore').splitlines():
            m = re.fullmatch(r'[A-Z0-9_]+_OK ([a-f0-9]{40}) backup=(/root/ecolink-[a-zA-Z0-9.-]+)',line)
            if m:
                ok.add(m.groups())
    return ok


def inspect(b, used):
    row = dict(path=b, bytes=size(b), status='unknown', reason='unmanaged', action='keep',
               active=str(b) in used, integrity=False, rollback=False)
    try:
        if not PATTERN.fullmatch(b.name):
            return row
        stamp, files = strict_tree(b)
        ref, branch, release, old, runner = provenance(b)
        row.update(ref=ref, branch=branch, release=release, old=old, runner=runner, stamp=stamp,
                   files=files, status='unconfirmed', mode=rollback_mode(runner, old))
        date = (b/'release').stat().st_mtime
        row['created_utc'] = datetime.datetime.fromtimestamp(date, datetime.timezone.utc).isoformat()
        archived, locked = restore_checks(b, release, old, runner, files)
        row.update(archive=archived, locked=locked, integrity=True, reason='not-confirmed')
        row['stage_safe'] = stage_safe(row)
    except Unsafe as e:
        row['reason'] = str(e)
    except Exception as e:
        row.update(integrity=False, reason='invalid-or-incomplete-'+type(e).__name__)
    return row


def lineage(rows, branch, head, logs):
    # Use only the actual branch transitions, never the backup directory's mtime.
    chain = []
    seen = set()
    while branch not in seen:
        seen.add(branch)
        match = [r for r in rows if r.get('ref') == branch and r['release'] == head]
        if len(match) != 1:
            break
        r = match[0]
        if not r['integrity'] or r['active']:
            r['reason'] = 'busy' if r['active'] else r['reason']
            break
        if not chain and not ((head,str(r['path'])) in logs or 'retention-success.json' in r['files']):
            r['reason'] = 'missing-deploy-success'
            break
        r['status'] = 'success'
        chain.append(r)
        branch, head = r['branch'], r['old']
    return chain


def plan(chain, keep):
    require(keep >= 2, 'minimum-2')
    retained = {}
    ready = True
    for rank, r in enumerate(chain):
        r['rank'] = rank+1
        if rank < keep:
            ready = ready and bool(r['mode']) and r['compatible']
            r.update(rollback=ready, reason='protected' if ready else 'rollback-review')
            for n,h in r['archive'].items():
                retained.setdefault(n,set()).add(h)
            retained.setdefault('@patch',set()).add(r['patch'])
    if len(chain) < keep or not ready:
        return
    for r in chain:
        b = r['path']
        if r['rank'] > keep:
            if duplicate_only(r,retained):
                r.update(action='expire', reason='older-verified-duplicate')
                continue
            r['reason'] = 'unique-or-unverified'
        # The rollback chain never uses stage. Verify the runner before pruning.
        if r['stage_safe'] and '/stage' not in r['runner'].partition('rollback()')[2].partition('\n}')[0]:
            r['action'] = 'stage'
        if r['rank'] > keep and (b/'verify/dist').is_dir() and 'verify/dist' not in r['runner'].partition('rollback()')[2].partition('\n}')[0]:
            if all(digest(b/n) == r['archive'].get(n[7:]) for n in r['files'] if n.startswith('verify/dist/')):
                # Leave verify/dist/index.html and the rollback data untouched.
                r['duplicate_dirs'] = ['verify/dist/'+p for p in ('assets','assetsFull','images','webp','uploads')
                                       if (b/'verify/dist'/p).is_dir()]
                if r['duplicate_dirs']:
                    r['action'] = 'stage+verify-dist' if r['action']=='stage' else 'verify-dist'


def targets(row):
    dirs = row.get('duplicate_dirs', [])
    return {'expire':['.'], 'stage':['stage'], 'verify-dist':dirs,
            'stage+verify-dist':['stage',*dirs], 'keep':[]}[row['action']]


def remove(row, protected, target, record):
    b = row['path']
    require(target in targets(row) and (target == 'stage' or b not in protected), 'protected')
    path = b/target
    require(path.resolve(strict=True) == path and path.is_dir() and path.parent in
            (ROOT, b, b/'verify/dist') and path != ROOT and path != APP, 'path-changed')
    require(str(b) not in references()[0], 'in-use')
    require(strict_tree(b)[0] == row['stamp'], 'tree-changed')
    require(shutil.rmtree.avoids_symlink_attacks, 'unsafe-platform')
    amount = size(path)
    if target == '.':
        # Preserve the two small generated historical SEO ledgers byte-for-byte.
        for name in ('public-revisions.json','release-revisions.json'):
            src = b/'verify/server/data'/name
            h = digest(src)
            dst = REPORTS/('ledger-'+h+'.json')
            if not dst.exists():
                with dst.open('xb') as file:
                    file.write(src.read_bytes())
                    file.flush()
                    os.fsync(file.fileno())
            require(not dst.is_symlink() and digest(dst)==h, 'ledger-copy')
            record('LEDGER_SAVED', backup=str(b), name=name, copy=dst.name)
    record('DELETE_START', path=str(path), release=row['release'], bytes=amount, reason=row['reason'])
    shutil.rmtree(path)
    record('REMOVED', path=str(path), release=row['release'], bytes=amount)
    if target != '.':
        row['stamp'] = strict_tree(b)[0]

def capacity():
    total, used, free = shutil.disk_usage(ROOT)
    s = os.statvfs(ROOT)
    return dict(total=total, used=used, free=free, percent=round(100*used/(used+free),1),
                inodes=s.f_files, free_inodes=s.f_favail, target_5GiB=free>=5*1024*MIB)


def inventory():
    paths = [ROOT, APP, ROOT/'.npm',ROOT/'.pm2/logs', Path('/var/log'),Path('/var/cache/apt'),Path('/tmp')]
    paths.extend(APP/p for p in ['public/uploads','server/data','dist','node_modules','.git'])
    for name in ('ecolink-*','deploy-*','backup*'):
        for b in ROOT.glob(name):
            paths.append(b)
            if b.is_dir() and not b.is_symlink():
                paths.extend(b/n for n in ['stage','verify','previous-dist','public/uploads','server/data'])
                paths.extend(x for x in b.iterdir() if x.name.endswith(('.tar','.tar.gz','.tgz','.zip')))
    sizes = {str(p):size(p) for p in paths if p.exists() and not p.is_symlink()}
    # Keep the detailed inventory local, with mode 0600.
    partial = []
    def scan(*cmd):
        try:
            raw = run(*cmd)
        except subprocess.CalledProcessError as e:
            # A transient /tmp entry can vanish while du/find walk the root.
            partial.append(cmd[0])
            raw = e.stdout
        return raw.decode(errors='replace').splitlines()
    top = scan('du','-x','-B1','--max-depth=2','/')
    large = scan('find','/','-xdev','-type','f','-size','+10M','-printf','%s\t%p\n')
    archives = scan('find','/root','-xdev','-type','f','(','-name','*.tar','-o','-name','*.tar.gz',
                    '-o','-name','*.tgz','-o','-name','*.zip',')','-printf','%s\t%p\n')
    def largest(lines):
        return sorted((line for line in lines if line.split('\t')[0].isdigit()),
                      key=lambda x:int(x.split('\t')[0]),reverse=True)[:30]
    jobs = []
    for name in ('/etc/crontab','/etc/cron.d','/var/spool/cron','/etc/cron.daily','/etc/systemd/system'):
        base = Path(name)
        for item in ([base] if base.is_file() else base.rglob('*')):
            if item.is_file() and not item.is_symlink() and item.stat().st_size < MIB:
                if re.search('backup|ecolink|WebCloneFigma|deploy-',item.read_text(errors='ignore'),re.I):
                    jobs.append(str(item))
    try:
        timers = [l.split()[-1] for l in run('systemctl','list-timers','--all','--no-legend','--no-pager')
                  .decode().splitlines() if l.strip() and re.search('backup|ecolink|deploy',l,re.I)]
    except subprocess.SubprocessError:
        timers = ['unknown']
    scripts = {str(p):digest(p) for p in [*ROOT.glob('deploy-*'),*(APP/'scripts').glob('deploy*.sh')]
               if not p.is_symlink() and p.is_file() and not p.name.endswith('.log')}
    return dict(sizes=sizes, largest_dirs=largest(top), largest_files=largest(large),
                cron_or_services=jobs,timers=timers,runners=scripts,archives=archives,partial=partial)


def snapshot():
    files, counts, types = {}, {}, {}
    for name in ['public/uploads','server/data','dist','.env','.env.local','package-lock.json',
                 '/etc/nginx','/etc/letsencrypt', '/root/.pm2/dump.pm2']:
        path = APP / name
        if not path.exists():
            continue
        require(not path.is_symlink(), 'runtime-root-link')
        for f in (path.rglob('*') if path.is_dir() else [path]):
            if not f.is_file():
                continue
            key = str(f)
            files[key] = digest(f)
            group = name
            if name in ('public/uploads','dist'):
                group += '/'+f.suffix.lower()
            info = types.setdefault(group, [0,0])
            info[0] += 1
            info[1] += f.stat().st_size
            if name=='server/data' and f.suffix=='.json':
                data = json.loads(f.read_bytes())
                counts[f.name] = len(data) if isinstance(data,(list,dict)) else 1
    require(all(str(APP/x) in files for x in ['dist/index.html','.env.local','server/data/admin-auth.json',
            'server/data/products.json','server/data/news.json','server/data/categories.json',
            'server/data/microscopes.json','server/data/forensic-products.json','server/data/picc-products.json'])
            and any(n.startswith(str(APP/'public/uploads')+'/') for n in files),'missing-production')
    return dict(head=rev('HEAD'), files=files, records=counts, types=types,
                tracked=hashlib.sha256(git('diff','--binary','HEAD')).hexdigest(),
                status=hashlib.sha256(git('status','--porcelain')).hexdigest())


def http(url, statuses=(200,)):
    data = run('curl','-q','-sS','--max-time','22','--retry','1','-w','%{http_code}',url,timeout=55)
    code = int(data[-3:])
    require(code in statuses,'http-'+str(code))
    return data[:-3]


def public_health():
    sample = '/san-pham/ban-phau-tich-benh-pham'
    http('http://eco-link.vn/',(301,308))
    out = {}
    for page in ['/','/giai-phau-benh',sample,'/tim-kiem?q=B-PRO450','/admin','/robots.txt']:
        body = http(SITE+page)
        require(body, 'empty-response')
        if page == sample:
            html = body.decode()
            require('rel="canonical" href="'+SITE+page+'"' in html and 'og:image' in html and '<h1' in html, 'seo')
            blocks = re.findall(r'<script type="application/ld\+json"[^>]*>(.*?)</script>', html,re.S)
            require(blocks and any('Product' in str(json.loads(x)) for x in blocks),'schema')
        out[page] = 200
    sitemap = ET.fromstring(http(SITE+'/sitemap.xml'))
    urls = [e.findtext('{*}loc') for e in sitemap]
    require(SITE+sample in urls and len(set(urls))==len(urls),'sitemap')
    out['sitemap'] = len(urls)
    product = json.loads(http(SITE+'/api/public/products/ban-phau-tich-benh-pham'))
    require(product['canonicalPath']==sample,'api')
    for path in [product['imageUrl'], product['installationPhotos'][0]['url']]:
        require(path.startswith('/') and http(SITE+path).startswith((b'RIFF',b'\xff\xd8',b'\x89PNG')), 'image')
    require(http(SITE+'/notices/2412-2026-tb-ecolink.pdf').startswith(b'%PDF-'),'pdf')
    out.update(api=True, images=2, pdf=True, canonical=True, og=True, jsonld=True)
    return out


def health():
    run('nginx','-t')
    run('systemctl','is-active','--quiet','nginx')
    workers = [p for p in json.loads(run('pm2','jlist')) if p['name']=='webclonefigma']
    require(workers and all(p['pm2_env']['status']=='online' and
            p['pm2_env']['pm_cwd']==str(APP) for p in workers),'pm2')
    out = public_health()
    require(len(ET.fromstring(http('http://127.0.0.1:5175/sitemap.xml'))) == out['sitemap'],'express')
    out.update(pm2=[p['pid'] for p in workers],nginx=True,express=True)
    return out


@contextlib.contextmanager
def lock(inherited):
    import fcntl
    if inherited:
        fd = 9
        require(os.path.samestat(os.fstat(fd),LOCK.lstat()),'wrong-lock')
    else:
        fd = os.open(LOCK,os.O_RDWR | os.O_CREAT | os.O_NOFOLLOW,0o600)
    try:
        require(stat.S_ISREG(os.fstat(fd).st_mode),'wrong-lock')
        # flock on the same open file description is idempotent. Never LOCK_UN a parent's lock.
        fcntl.flock(fd,fcntl.LOCK_EX | fcntl.LOCK_NB)
        yield
    finally:
        if not inherited:
            os.close(fd)


def write_report(event, **data):
    logfile = REPORTS/'audit.jsonl'
    require(not logfile.is_symlink(), 'log-link')
    if logfile.exists() and logfile.stat().st_size >= 2*MIB:
        logfile.replace(REPORTS/'audit.previous.jsonl')
    row = json.dumps(dict(utc=int(time.time()),event=event,**data),default=str,ensure_ascii=True)
    with logfile.open('a') as out:
        out.write(row+'\n')
        out.flush()
        os.fsync(out.fileno())
    print(event,json.dumps(data,default=str,ensure_ascii=True),flush=True)


def save(name, data):
    with tempfile.NamedTemporaryFile(mode='w',dir=REPORTS,delete=False) as f:
        json.dump(data,f,default=str,indent=1)
    Path(f.name).replace(REPORTS/(name+'.json'))


def mark_success(b):
    require(b.parent==ROOT and b.is_absolute() and b.resolve(strict=True)==b, 'deploy-path')
    ref, _, release, old, _ = provenance(b)
    require(rev('HEAD')==release and git('branch','--show-current').decode().strip()==ref,'release-mismatch')
    with (b/'retention-success.json').open('x') as stream:
        json.dump(dict(release=release,previous=old,archive=digest(b/'archive.sha256'),utc=int(time.time())),stream)


def deploy_status(chain):
    # Detect the deploy hook in the checkout, separately from the one-shot
    # tool extracted to /root and any untracked cron job.
    runner = (APP/'scripts/deploy-phase6.sh').read_bytes()
    committed = git('show','HEAD:scripts/deploy-phase6.sh')
    marker = bool(chain and 'retention-success.json' in chain[0]['files'])
    return dict(site=rev('HEAD'), runner_matches_head=runner==committed,
                post_deploy_hook=b'retention --apply --deployed "$B"' in runner,
                post_deploy_marker=marker,verified=sum(bool(r['rollback']) for r in chain))


def journal_compatible(current, saved):
    # Simulate the runner's guard before stopping a service. Step two gets
    # the exact journal restored by step one, not the live release journal.
    name = 'server/data/release-revisions.json'
    if not revision_data(current/name) or not revision_data(saved/name):
        return False
    if digest(current/name) == digest(saved/name):
        return True
    return json.loads((current/name).read_bytes())['before'] == json.loads(
        (saved/'server/data/public-revisions.json').read_bytes())


def audit(args):
    REPORTS.mkdir(mode=0o700,exist_ok=True)
    require(REPORTS.resolve()==REPORTS and REPORTS.stat().st_uid==0
            and not REPORTS.stat().st_mode & 0o077,'report-path')
    if args.deployed:
        mark_success(Path(args.deployed))
    before = capacity()
    write_report('SPACE_BEFORE',**before)
    used, deleted = references()
    rows = [inspect(b,used) for b in sorted(ROOT.glob('ecolink-*')) if b.is_dir() and not b.is_symlink()]
    chain = lineage(rows,git('branch','--show-current').decode().strip(),rev('HEAD'),success_logs())
    journal_root = APP
    clean = not git('diff','--cached','--name-only') and not git(
        'diff','--name-only','HEAD','--','.',':(exclude)package-lock.json')
    for r in chain:
        r['compatible'] = all((APP/n).is_file() and digest(APP/n)==h for n,h in r['locked'].items())
        saved = r['path']/'verify'
        r['journal_ok'] = journal_compatible(journal_root,saved)
        r['compatible'] &= clean and r['journal_ok'] and not (APP/'server/data/public-revisions.json.lock').exists()
        journal_root = saved
        r['compatible'] &= (APP/'node_modules/.bin/vite').is_file() and not git(
            'diff','--name-only',r['old'],'HEAD','--','package.json','package-lock.json')
        r['patch'] = digest(r['path']/'working.patch')
        if r['mode']=='leica':
            r['compatible'] &= 'leica/ready' in r['files']
        if r['mode'] == 'url-vi' and (r['path']/'url-vi-edge.json').exists():
            meta = json.loads((r['path']/'url-vi-edge.json').read_bytes())
            path = Path(meta['path']).resolve()
            r['compatible'] &= path.is_relative_to('/etc/nginx') and digest(path) in (meta['previous'],meta['current'])
    plan(chain,args.keep)
    mode = deploy_status(chain)
    write_report('RETENTION_STATUS',**mode)
    summary = [{k:v for k,v in r.items() if k not in ('files','runner','archive','stamp','locked','patch')}
               for r in rows]
    for item in summary:
        write_report('DRY_RUN',**item)
    save('plan' if args.apply else 'dry-run-plan',summary)
    if args.preflight:
        return
    initial_size = total_allocated(rows)
    write_report('BACKUP_BEFORE', bytes=initial_size,open_deleted=deleted)
    listing = inventory()
    save('inventory' if args.apply else 'dry-run-inventory',listing)
    write_report('INVENTORY',partial=listing['partial'], jobs=len(listing['cron_or_services']),
                 archive_count=len(listing['archives']),sizes={name:n for name,n in listing['sizes'].items()
                 if name.startswith(('/var/', '/root/.','/root/WebCloneFigma')) or name in ('/tmp','/root')})
    baseline = snapshot()
    save('before' if args.apply else 'dry-run-before', baseline)
    healthy = health()
    write_report('HEALTH_BEFORE', **healthy)
    write_report('DATA_BEFORE',records=baseline['records'],count=len(baseline['files']))
    if not args.apply:
        write_report('RETENTION_DRY_RUN_ONLY',verified=mode['verified'],keep=args.keep,
                     eligible=sum(len(targets(r)) for r in chain))
        return
    protected = {r['path'] for r in chain[:args.keep]}
    warnings = 0
    try:
        if not any(targets(r) for r in chain):
            write_report('NO_ELIGIBLE_TARGETS',verified=sum(bool(r['rollback']) for r in chain))
        for row in reversed(chain):
            for target in targets(row):
                require(rev('HEAD')==baseline['head'] and not (APP/'server/data/public-revisions.json.lock').exists(),
                        'production-changing')
                require(all(strict_tree(k['path'])[0]==k['stamp'] for k in chain[:args.keep]),'protected-changed')
                try:
                    remove(row,protected,target,write_report)
                except Unsafe as e:
                    write_report('SKIP',path=str(row['path']),reason=str(e))
                    warnings += 1
                    break
    finally:
        after = capacity()
        write_report('SPACE_AFTER',**after)
        left = total_allocated(rows)
        write_report('BACKUP_AFTER', bytes=left, reclaimed=initial_size-left,
                     free_delta=after['free']-before['free'])
        current = snapshot()
        save('after',current)
        different = sum(baseline['files'].get(k)!=current['files'].get(k)
                        for k in baseline['files'].keys() | current['files'].keys())
        write_report('DATA_AFTER',records=current['records'],count=len(current['files']),changed=different)
        checked = health()
        write_report('HEALTH_AFTER',**checked)
        save('summary',dict(before=before,after=after,retention=mode,backup_before=initial_size,
                            backup_after=left,health_before=healthy,health_after=checked,
                            changed=different,stable=current==baseline,skipped=warnings))
        require(checked==healthy and current==baseline,'changes-during-cleanup-review-private-reports')
    for row in chain[:args.keep]:
        if row['rollback']:
            print('ROLLBACK_STEP',row['rank'], 'ONLY_IF_HEAD',row['release'],
                  'ECOLINK_RELEASE_MODE='+row['mode'],'bash <(git show '+row['release']+
                  ':scripts/deploy-phase6.sh) --rollback',row['path'])
    if sum(bool(r['rollback']) for r in chain) < args.keep or warnings:
        print('RETENTION_WARNING review protected or incomplete backups',flush=True)
    print('RETENTION_CHECKED', 'verified=',sum(bool(r['rollback']) for r in chain),
          'skipped=',warnings,'reports=',REPORTS)


def options(argv):
    parser = argparse.ArgumentParser()
    opt = parser.add_mutually_exclusive_group(required=True)
    opt.add_argument('--dry-run', action='store_true')
    opt.add_argument('--apply', action='store_true')
    parser.add_argument('--keep', type=int, default=os.environ.get('ECOLINK_BACKUP_KEEP','2'))
    parser.add_argument('--locked',action='store_true')
    parser.add_argument('--preflight',action='store_true')
    parser.add_argument('--deployed')
    args = parser.parse_args(argv)
    require(args.keep >= 2 and (not args.preflight or args.dry_run)
            and (args.deployed is None or (args.locked and args.apply and args.deployed)), 'options')
    return args


def main():
    os.umask(0o077)
    args = options(sys.argv[1:])
    require(sys.platform=='linux' and os.geteuid()==0 and ROOT.resolve()==ROOT
            and Path.cwd()==APP and APP.resolve()==APP and (APP/'.git').is_dir()
            and ROOT.stat().st_dev==APP.stat().st_dev,'production-path')
    with lock(args.locked):
        audit(args)


if __name__ == '__main__':
    try:
        main()
    except Exception as exc:
        print('RETENTION_STOP',str(exc) if isinstance(exc,Unsafe) else type(exc).__name__,
              'line',__import__('traceback').extract_tb(exc.__traceback__)[-1].lineno,file=sys.stderr)
        sys.exit(1)
