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
PATTERN = re.compile(r'ecolink-(pdf|phase3|phase4|faq-images|catalog-docs|phase6|phase51|phase5|catalog|lastmod|seo-parity|tt130|bpro450|catalog-guides|mobile-news|product-display|pathology-scope|equipment-scope|pathology-five|bio4)\.([a-zA-Z0-9]{8})')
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


def strict_tree(folder, stage_links=None, *, historical=False):
    # Never follow symlinks or cross mounts. Record linked files only in known trees.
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
        fingerprint.update(repr((name, st.st_dev, st.st_ino, st.st_nlink, st.st_size, st.st_ctime_ns, st.st_mode)).encode())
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
            require(stat.S_ISREG(st.st_mode), 'special-file')
            if st.st_nlink != 1:
                # Inventory only. Never pass these expanded trees to recursive removal.
                mirror = historical and not folder.name.startswith('ecolink-phase6.') and (
                    name.startswith(('previous-dist/', 'verify/dist/', 'verify/public/uploads/', 'verify/server/data/')))
                require(stage_links is not None and (name.startswith('stage/') or mirror),
                        'hardlink-outside-stage')
                key = (st.st_dev, st.st_ino)
                entry = stage_links.setdefault(key, dict(dev=st.st_dev, inode=st.st_ino,
                    count=st.st_nlink, allocated=getattr(st,'st_blocks',0)*512, paths=[]))
                entry['paths'].append(name)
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


def read_runtime(filename, nginx=True):
    # Read regular members as streams. Never extract paths or dereference tar links.
    verified = {}
    names = set()
    parents = set()
    with tarfile.open(filename, 'r|gz') as ar:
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
    require((not nginx or 'etc/nginx/nginx.conf' in verified) and 'dist/index.html' in verified,
            'missing-nginx/dist')
    return verified


def runtime_archive(b, state):
    verified = read_runtime(b/'runtime.tgz')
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
    ref = 'release/' + label + '-' + release[:10] + ('' if kind=='phase5' else '-'+suffix)
    require(rev('refs/heads/'+ref) == release and rev('refs/heads/'+branch) == old, 'branch-changed')
    git('merge-base', '--is-ancestor', old, release)
    script = 'scripts/deploy-phase6.sh' if kind == 'phase6' else 'scripts/deploy-phase51.sh'
    if kind=='phase5':
        script = 'docs/seo-geo-phase5-deploy.md'
    runner = git('show', release + ':' + script).decode()
    require('mktemp -d /root/ecolink-' + kind + '.XXXXXXXX' in runner and
            ('rollback()' in runner or (kind=='phase5' and 'release/seo-phase5-' in runner)),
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
leica-repeat.json retention-success.json deploy-mode""".split())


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


def stage_safe(row, copies=None):
    b = row['path']
    target = b/'stage'
    if row.get('links') or not target.is_dir() or (target/'dist').exists() or not (target/'package.json').is_file():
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
            # The package lock alone does not attest every installed file.
            if not copies or digest(b/name) not in copies.get(name,()):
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
        if name.startswith('dist/') and not name.startswith('dist/uploads/') and (
                name in ('dist/index.html','dist/.variants.json','dist/.vite/manifest.json')
                or (name.startswith('dist/assets/') and name.endswith(('.js','.css')))):
            continue
        if name.startswith('dist/') and value==archive.get('public/'+name[5:]):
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
    if 'ECOLINK_EXPECTED_BASE' in runner and 'standard)' in runner:
        return 'standard'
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


EARLY = {'phase3':'phase3','phase4':'phase4','catalog-docs':'catalog-documents',
         'faq-images':'faq-images'}


def legacy_files(row, kind):
    """Validate the actual tar.gz / tgz formats. No fallback to a filename-only delete."""
    b, files = row['path'],row['files']
    large = kind not in EARLY and kind != 'pdf'
    ext = '.tgz' if large else '.tar.gz'
    tar = b/('runtime'+ext)
    src = b/('source'+ext)
    if kind == 'pdf':
        # The original frontend-only procedure has no release file or archive checksum.
        # Detect the layout and validate the payload, never expire this archive.
        require({'checksums','previous.html','runtime.tar.gz','build/index.html','public.js',
                 'admin.html'} <= files.keys(), 'pdf-incomplete')
        run('gzip','-t',str(tar))
        archive = read_runtime(tar,nginx=False)
        expected = manifest(b/'checksums')
        require({'.env.local','package-lock.json'} <= expected.keys() and
                all(archive.get(n)==h for n,h in expected.items()) and
                digest(b/'previous.html')==archive['dist/index.html'],'pdf-checksums')
        row.update(archive=archive,reason='pdf-no-release-binding',status='archive-only')
        return
    if kind in EARLY:
        release = text(b/'release')
        require(SHA.fullmatch(release),'early-release')
        runner = git('show',release+':scripts/deploy-'+EARLY[kind]+'.sh').decode()
        match = re.search(r'^old=([0-9a-f]{40})$',runner,re.M)
        ref = 'release/'+kind+'-'+release[:10]
        require(match and 'mktemp -d /root/ecolink-'+kind+'.XXXXXXXX' in runner
                and 'release/'+kind+'-' in runner and 'runtime.tar.gz' in runner, 'early-runner')
        old = match.group(1)
        branch = 'main' if kind=='phase3' else text(b/'branch')
        require(re.fullmatch('[a-zA-Z0-9_./-]+',branch) and
                rev('refs/heads/'+branch)==old and rev('refs/heads/'+ref)==release,'early-branch')
        git('merge-base','--is-ancestor',old,release)
    else:
        ref,branch,release,old,runner = provenance(b)
    row.update(ref=ref,branch=branch,release=release,old=old,runner=runner)
    git('merge-base','--is-ancestor',release,'HEAD')
    if 'retired-dist/restore.json' in files and not (b/'previous-dist').exists():
        receipt=json.loads((b/'retired-dist/restore.json').read_bytes())
        require(receipt['release']==release and receipt['old']==old and
                receipt['runtime']==tar.name and receipt['sha256']==digest(tar),'retired-checksum')
        partial=any(n.startswith('retired-dist/tree/') for n in files)
        row.update(status='archive-only',reason='interrupted-keep-for-review' if partial
                   else 'retired-dist-preserved-in-runtime')
        return
    require('previous-dist/index.html' in files and 'pm2.json' in files and
            not any(f.startswith(('failed-dist/','revert.')) for f in files),'no-activation-or-reverted')
    if large:
        require(manifest(b/'archive.sha256') == {str(f):digest(f) for f in (src,tar)},'archive-checksum')
    for f in (src,tar):
        run('gzip','-t',str(f))
    with tarfile.open(src,'r:gz') as source:
        require(source.pax_headers.get('comment')==old and
                source.getmember('server/index.js').isfile(),'legacy-git-archive')
    state = manifest(b/('state.sha256' if large else 'runtime.sha256'))
    locked = manifest(b/'locked.sha256')
    require(all(n.startswith(DATA) for n in state) and
            {'server/data/products.json','server/data/news.json'} <= state.keys() and
            {'.env.local','package-lock.json'} <= locked.keys(),'legacy-manifest')
    archive = read_runtime(tar)
    require(all(archive.get(n)==h for n,h in {**state,**locked}.items()) and
            {n for n in archive if n.startswith(DATA)}==set(state),'legacy-runtime')
    require(all(digest(b/'previous-dist'/n[5:])==h for n,h in archive.items()
                if n.startswith('dist/')),'legacy-dist-mismatch')
    row.update(archive=archive,locked=locked,reason='historical-archive',status='historical',
               integrity=True,stage_safe=False)
    # Only releases with the complete activation and post-release proof may expire.
    if large and kind!='phase5' and (b/'verify/public/uploads').is_dir():
        try:
            restore_checks(b,release,old,runner,files)
            row.update(complete=True,patch=digest(b/'working.patch'))
        except (Unsafe,OSError,ValueError,KeyError) as exc:
            row['retain_archive']=str(exc) if isinstance(exc,Unsafe) else type(exc).__name__


def inspect(b, used, *, historical=False):
    row = dict(path=b, bytes=size(b), status='unknown', reason='unmanaged', action='keep',
               active=str(b) in used, integrity=False, rollback=False)
    try:
        if not PATTERN.fullmatch(b.name):
            return row
        kind=PATTERN.fullmatch(b.name).group(1)
        links={}
        stamp, files = strict_tree(b,links,historical=historical)
        row.update(kind=kind,files=files,stamp=stamp,links=list(links.values()),hardlink_groups=len(links))
        if (b/'release').is_file():
            row['created_utc']=datetime.datetime.fromtimestamp((b/'release').stat().st_mtime,datetime.timezone.utc).isoformat()
        if kind!='phase6':
            legacy_files(row,kind)
            return row
        ref, branch, release, old, runner = provenance(b)
        row.update(ref=ref, branch=branch, release=release, old=old, runner=runner, stamp=stamp,
                   files=files, status='unconfirmed', mode=rollback_mode(runner, old))
        if (b/'deploy-mode').exists():
            require(text(b/'deploy-mode')==row['mode'],'runner-mode-mismatch')
        archived, locked = restore_checks(b, release, old, runner, files)
        row.update(archive=archived, locked=locked, integrity=True, reason='not-confirmed')
        row['stage_safe'] = stage_safe(row)
    except Unsafe as e:
        row['reason'] = str(e)
    except subprocess.CalledProcessError as e:
        op = e.cmd[2] if e.cmd[0]=='git' else e.cmd[0]
        row.update(integrity=False,reason='failed-'+op+'-'+str(e.returncode))
    except FileNotFoundError as e:
        row.update(integrity=False,reason='missing-'+Path(e.filename or 'file').name)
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
        if r.get('kind','phase6')!='phase6':
            break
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
            if not r.get('links') and duplicate_only(r,retained):
                r.update(action='expire', reason='older-verified-duplicate')
                continue
            r['reason'] = 'unique-or-unverified'
        # The rollback chain never uses stage. Verify the runner before pruning.
        if r['rank'] > keep and r['stage_safe'] and '/stage' not in r['runner'].partition('rollback()')[2].partition('\n}')[0]:
            r['action'] = 'stage'
        if r['rank'] > keep and (b/'verify/dist').is_dir() and 'verify/dist' not in r['runner'].partition('rollback()')[2].partition('\n}')[0]:
            if all(digest(b/n) == r['archive'].get(n[7:]) for n in r['files'] if n.startswith('verify/dist/')):
                # Leave verify/dist/index.html and the rollback data untouched.
                r['duplicate_dirs'] = ['verify/dist/'+p for p in ('assets','assetsFull','images','webp','uploads')
                                       if (b/'verify/dist'/p).is_dir()]
                if r['duplicate_dirs']:
                    r['action'] = 'stage+verify-dist' if r['action']=='stage' else 'verify-dist'


def closed_links(row, target):
    # Each affected inode must lose exactly all names, within one selected subtree.
    # Links elsewhere, including the application and other backups, are never unlinked.
    for group in row.get('links',[]):
        names=[n for n in group['paths'] if target=='.' or n.startswith(target+'/')]
        if names and (target=='.' or len(names)!=group['count']):
            return False
    return True


def link_inventory(rows):
    # Do not follow links or cross devices. Failure to locate any name still blocks that group.
    groups={}
    for row in rows:
        for item in row.get('links',[]):
            key=(item['dev'],item['inode'])
            groups[key]=dict(dev=key[0],inode=key[1],count=item['count'],allocated=item['allocated'],names=[])
    if groups:
        scan=subprocess.run(['find','/','-xdev','-type','f','-links','+1','-printf',r'%D %i %p\0'],
                            capture_output=True,timeout=120)
        for entry in scan.stdout.split(b'\0'):
            if not entry:
                continue
            dev,inode,path=entry.split(b' ',2)
            item=groups.get((int(dev),int(inode)))
            if item:
                item['names'].append(os.fsdecode(path))
        for item in groups.values():
            item['complete']=len(item['names'])==item['count']
            item['scan_exit']=scan.returncode
    return list(groups.values())


def compare_runtime(row, retained, live):
    diff={}
    for name,h in row['archive'].items():
        if not name.startswith(DATA) and not name.lower().endswith(('.pdf','.webp','.jpg','.jpeg','.png','.avif')):
            continue
        if name.startswith('dist/uploads/'):
            name='public/'+name[5:]
        key='both' if live.get(name)==h else 'retained' if h in retained.get(name,()) else 'archive_only'
        if key=='both' and h not in retained.get(name,()):
            key='live_only'
        diff[key]=diff.get(key,0)+1
    return diff


def mirror_parts(row):
    """Only exact Git or runtime.tgz copies. Preserve user additions and the archive itself."""
    b,files,archive=row['path'],row['files'],row['archive']
    tracked=git_files(row['release'])
    parts=[]
    def identical(prefix):
        selected=[n for n in files if n.startswith(prefix+'/')]
        if not selected or not closed_links(row,prefix):
            return False
        for n in selected:
            key=n.partition('/')[2]
            if n.startswith('stage/') and key in tracked and blob_matches(b/n,tracked[key]):
                continue
            if not (n.startswith('verify/') or key.startswith('public/uploads/')):
                return False
            if archive.get(key)!=digest(b/n):
                return False
        return True
    if identical('stage/public'):
        parts.append('stage/public')
    elif identical('stage/public/uploads'):
        parts.append('stage/public/uploads')
    for prefix in ('stage/reports','stage/src'):
        if identical(prefix):
            parts.append(prefix)
    # Early deployments have no verify/. The old phase 5 runner consumes the
    # journal and product JSON on rollback, never verify/public/uploads or assets.
    if row['kind']!='phase6':
        if identical('verify/public/uploads'):
            parts.append('verify/public/uploads')
        if identical('verify/dist'):
            parts.append('verify/dist')
    return parts


def history_plan(rows,chain,keep,live):
    ready=len(chain)>=keep and all(r['rollback'] for r in chain[:keep])
    retained={}
    for r in chain[:keep]:
        for n,h in r['archive'].items():
            retained.setdefault(n,set()).add(h)
        retained.setdefault('@patch',set()).add(r['patch'])
        if r['action']=='keep':
            for name in r['files']:
                if name.startswith('stage/scripts/media/node_modules/'):
                    retained.setdefault(name,set()).add(digest(r['path']/name))
    for row in rows:
        if 'archive' in row:
            row['comparison']=compare_runtime(row,retained,live)
        if row.get('rank',keep+1)<=keep or row['status'] not in ('historical','success'):
            continue
        if not ready or row['active'] or not row['integrity']:
            row.update(action='keep',reason='busy' if row['active'] else 'two-rollbacks-required')
            continue
        try:
            # A historical runner and successful branch transition must predate
            # the oldest retained deployment, including when an intermediate is gone.
            git('merge-base','--is-ancestor',row['release'],chain[keep-1]['old'])
            if (row.get('complete') or row['kind']=='phase6') and not row.get('links'):
                row['stage_safe']=stage_safe(row,retained)
                if duplicate_only(row,retained):
                    source_proof(row['path']/'source.tgz',row['old'])
                    row.update(action='expire',reason='verified-redundant-release')
                    continue
            parts=mirror_parts(row)
            if row['stage_safe'] and '/stage' not in row['runner'].partition('rollback()')[2].partition('\n}')[0]:
                parts=['stage']+[p for p in parts if not p.startswith('stage/')]
            reason='archive-has-unmatched-files' if row['comparison'].get('archive_only') else 'retain-original-archive'
            row.update(parts=parts, action='prune' if parts else 'keep',reason=reason)
            if row.get('links'):
                row['external_groups']=sum(len(g['paths'])!=g['count'] for g in row['links'])
        except (OSError,ValueError,Unsafe,subprocess.SubprocessError,tarfile.TarError) as exc:
            row.update(action='keep',reason='history-review-'+type(exc).__name__)


# Explicit inventory of the successful/possibly successful pre-Phase 6 runs
# reviewed for this maintenance window. Membership alone never proves safety.
HISTORY = frozenset("""
bpro450.O0G3Rbnm bpro450.WPKw6R1G catalog-guides.7Hj3U5NA catalog.leuutjn0
lastmod.LmmUDZQA mobile-news.FDo8EH5E pathology-five.0YMRVXRU
pathology-scope.Ro3fvaWo phase5.q9b8qfxC phase5.wnSGc1hT
bio4.v2iYo8R3 catalog-docs.nx4IDiJ7 faq-images.J1I7hDqU phase3.OikwkcZC
phase4.B49qrEpp phase51.4hLr35O9 product-display.ykFbo8r7 seo-parity.pQxBXbAq
tt130.8r5wsR26
""".split())
PINS = ('phase6.5LTtdU7B','phase6.xdxmbpOo')
MIRRORS = ('stage/public/', 'stage/reports/', 'stage/src/', 'stage/scripts/media/node_modules/',
           'verify/public/uploads/', 'verify/dist/', 'previous-dist/')


def pinned(chain):
    require(len(chain)>=2 and all(r['path']==ROOT/('ecolink-'+name) and r['rollback']
            and r['integrity'] and not r['active'] and r['status']=='success'
            for r,name in zip(chain,PINS)), 'expected-two-verified-rollbacks')
    return {r['path'] for r in chain[:2]}


def historical_path(b):
    return b.parent==ROOT and b.name.startswith('ecolink-') and b.name[8:] in HISTORY


def identity(st):
    return (st.st_dev,st.st_ino,st.st_nlink,st.st_size,st.st_mode,st.st_ctime_ns)


def compact_files(row, deps):
    b, archive = row['path'], row['archive']
    tracked = git_files(row['release'])
    runtime = 'runtime.tar.gz' if row['kind'] in EARLY else 'runtime.tgz'
    require(runtime in row['files'], 'no-runtime')
    row['runtime_hash'] = digest(b/runtime)
    row['runtime_file'] = runtime
    row['source_hash'] = digest(b/('source.tar.gz' if row['kind'] in EARLY else 'source.tgz'))
    files = {}
    for name in row['files']:
        if not name.startswith(MIRRORS):
            continue
        path = b/name
        st = path.lstat()
        require(stat.S_ISREG(st.st_mode), 'file-changed')
        key = name.split('/',1)[1]
        proof = None
        h = digest(path)
        if name.startswith('previous-dist/'):
            key = 'dist/'+key
        if name.startswith('stage/scripts/media/node_modules/'):
            if name not in deps or h!=deps[name] or '/semver/bin/' in name:
                continue
            proof = 'both-protected-dependency-copies'
        elif archive.get(key)==h:
            proof = runtime+':'+key
        elif name.startswith('stage/') and not key.startswith('public/uploads/') and (
                key in tracked and blob_matches(path,tracked[key])):
            proof = row['release']+':'+key
        if proof:
            files[path] = dict(id=identity(st),sha256=h,proof=proof,
                               allocated=getattr(st,'st_blocks',0)*512)
    return files


def closed_plan(files, rows, inventory):
    # A shared inode is eligible only as one closed group, even across releases.
    # Retire a previous-dist tree as a complete unit or leave it at its old path.
    known = {(g['dev'],g['inode']):g for g in inventory}
    groups = {}
    for path,item in files.items():
        groups.setdefault(item['id'][:2],[]).append(path)
    blocked = set()
    for key,paths in groups.items():
        count = files[paths[0]]['id'][2]
        if count==1 and len(paths)==1:
            continue
        g = known.get(key)
        if not (g and g['complete'] and g['scan_exit']==0 and g['count']==count==len(paths)<=64
                and set(g['names'])==set(map(str,paths))
                and all(files[p]['id']==files[paths[0]]['id'] for p in paths)):
            blocked.update(paths)
    units = [set(paths) for paths in groups.values() if len(paths)>1]
    for r in rows:
        b = r['path']
        actual = {b/n for n in r['files'] if n.startswith('previous-dist/')}
        saved = {b/'previous-dist'/n[5:] for n in r['archive'] if n.startswith('dist/')}
        if actual!=saved or not actual.issubset(files) or os.path.lexists(b/'retired-dist'):
            blocked.update(actual)
        units.append(actual)
    while True:
        old = len(blocked)
        for unit in units:
            if not blocked.isdisjoint(unit):
                blocked.update(unit)
        if len(blocked)==old:
            break
    return [paths for paths in groups.values() if paths[0] not in blocked]


def compact_plan(rows, chain, inventory, live):
    protected = pinned(chain)
    retained = {}
    for r in chain[:2]:
        for n,h in r['archive'].items():
            retained.setdefault(n,set()).add(h)
    deps = {}
    for n in chain[0]['files'].keys() & chain[1]['files'].keys():
        if n.startswith('stage/scripts/media/node_modules/'):
            h = digest(chain[0]['path']/n)
            if h==digest(chain[1]['path']/n):
                deps[n] = h
    files, eligible = {}, []
    for r in rows:
        b = r['path']
        r.update(action='keep',planned_bytes=0)
        if b in protected or not historical_path(b) or r['status']!='historical' or not r['integrity']:
            continue
        if r['active']:
            r['reason']='busy'
            continue
        try:
            git('merge-base','--is-ancestor',r['release'],chain[1]['old'])
            r['comparison'] = compare_runtime(r,retained,live)
            files.update(compact_files(r,deps))
            eligible.append(r)
        except (OSError,Unsafe,subprocess.SubprocessError,ValueError) as exc:
            r['reason']='history-review-'+type(exc).__name__
    groups = closed_plan(files,eligible,inventory)
    selected = {p for group in groups for p in group}
    counted = {g[0] for g in groups}
    for r in eligible:
        b = r['path']
        chosen = [b/n for n in r['files'] if b/n in selected]
        r.update(planned_bytes=sum(files[p]['allocated'] for p in chosen if p in counted),
                 compact_files=len(chosen), compact_links=sum(files[p]['id'][2]>1 for p in chosen),
                 withheld=sum(b/n in files and b/n not in selected for n in r['files']),
                 retire_dist=b/'previous-dist/index.html' in selected,
                 reason='compact-mirrors-keep-archives' if chosen else 'no-closed-duplicates')
    return files,groups,[r for r in eligible if r['compact_files']]


def compact_location(path, retired):
    rel = path.relative_to(ROOT)
    b = ROOT/rel.parts[0]
    name = path.relative_to(b).as_posix()
    require(historical_path(b) and '..' not in rel.parts and name.startswith(MIRRORS),'compact-scope')
    if name.startswith('previous-dist/'):
        require(b in retired, 'unretired-dist')
        return b/'retired-dist/tree'/name.split('/',1)[1]
    return path


def compact_unlink(group, files, retired):
    # Open every parent without following links. Hold the inode open throughout
    # the operation and verify its decreasing link count on each unlinkat.
    with contextlib.ExitStack() as stack:
        require(len(group)<=64,'compact-group-too-large')
        names = []
        def directory(name, parent=None):
            fd = os.open(name,os.O_RDONLY|os.O_DIRECTORY|os.O_NOFOLLOW,dir_fd=parent)
            stack.callback(os.close,fd)
            return fd
        root = directory(ROOT)
        for p in group:
            dest = compact_location(p,retired)
            parent = root
            for part in dest.relative_to(ROOT).parts[:-1]:
                parent = directory(part,parent)
            st = os.stat(dest.name,dir_fd=parent,follow_symlinks=False)
            require(identity(st)==files[p]['id'] and stat.S_ISREG(st.st_mode)
                    and st.st_nlink==len(group) and files[p]['id']==files[group[0]]['id'],
                    'compact-inode-changed')
            names.append((parent,dest.name))
        parent,name = names[0]
        fd = os.open(name,os.O_RDONLY|os.O_NOFOLLOW|os.O_NONBLOCK,dir_fd=parent)
        stream = stack.enter_context(os.fdopen(fd,'rb'))
        expected = files[group[0]]['id']
        require(identity(os.fstat(fd))==expected and sha(stream)==files[group[0]]['sha256'],
                'compact-content-changed')
        for i,(parent,name) in enumerate(names):
            require(identity(os.fstat(fd))==expected and expected[2]==len(group)-i and
                    identity(os.stat(name,dir_fd=parent,follow_symlinks=False))==expected,
                    'compact-link-changed')
            os.unlink(name,dir_fd=parent)
            expected = identity(os.fstat(fd))
            require(expected[2]==len(group)-i-1,'compact-link-count')


def compact_check(rows,chain,baseline):
    protected = pinned(chain)
    used,_ = references()
    require(snapshot()==baseline and not (APP/'server/data/public-revisions.json.lock').exists(),
            'production-changing')
    for r in [*chain[:2],*rows]:
        b = r['path']
        require(str(b) not in used and strict_tree(b,{},historical=b not in protected)[0]==r['stamp'],
                'compact-busy-or-changed')
    for r in rows:
        b = r['path']
        require(historical_path(b) and b not in protected and r['status']=='historical' and
                r['integrity'] and not r['active'] and digest(b/r['runtime_file'])==r['runtime_hash'],
                'compact-unverified')


def bundle_sources(rows,report_rows,baseline,chain):
    """Only after retiring historical builds. Never move runtime or protected sources."""
    candidates = {}
    for r in rows:
        b = r['path']
        if not (historical_path(b) and r['retire_dist'] and r['integrity'] and r['status']=='historical'
                and (b/'retired-dist/restore.json').is_file() and not (b/'previous-dist').exists()):
            continue
        src = b/('source.tar.gz' if r['kind'] in EARLY else 'source.tgz')
        st = src.lstat()
        if not stat.S_ISREG(st.st_mode) or st.st_nlink!=1 or not SHA.fullmatch(r['old']):
            continue
        ref = 'refs/heads/'+r['branch']
        if rev(ref)!=r['old'] or not re.fullmatch(r'refs/heads/[a-zA-Z0-9_.\-/]+',ref):
            continue
        require(digest(src)==r['source_hash'],'source-changed')
        candidates[src] = dict(old=r['old'],ref=ref,sha256=r['source_hash'],id=identity(st))
    if len(candidates)<2:
        write_report('COMPACT_SOURCE_SKIP',reason='not-enough-independent-archives')
        return
    # Store the self-contained pack outside both the checkout and old releases.
    # Import into an empty, separate object database with no borrowing from APP.
    require(not any(os.environ.get(n) for n in ('GIT_DIR','GIT_WORK_TREE','GIT_OBJECT_DIRECTORY',
                'GIT_ALTERNATE_OBJECT_DIRECTORIES','GIT_COMMON_DIR','GIT_INDEX_FILE')), 'git-environment')
    with tempfile.TemporaryDirectory(dir=ROOT,prefix='.source-check.') as tmp:
        scratch = Path(tmp)
        package = scratch/'package'
        package.mkdir(mode=0o700)
        bundle = package/'source.bundle'
        git('bundle','create',str(bundle),*sorted({v['ref'] for v in candidates.values()}))
        bare = scratch/'verify.git'
        run('git','init','-q','--bare','--template=',str(bare))
        run('git','bundle','verify',str(bundle),cwd=bare)
        run('git','bundle','unbundle',str(bundle),cwd=bare)
        require(not (bare/'objects/info/alternates').exists(),'bundle-external-objects')
        run('git','fsck','--full','--no-reflogs',*sorted({x['old'] for x in candidates.values()}),cwd=bare)
        restored = {}
        for path,meta in candidates.items():
            rebuilt = run('git','archive','--format=tar.gz',meta['old'],cwd=bare)
            if hashlib.sha256(rebuilt).hexdigest()==meta['sha256']:
                restored[path]=meta
        if sum(v['id'][3] for v in restored.values()) <= bundle.stat().st_size+MIB:
            write_report('COMPACT_SOURCE_SKIP',reason='insufficient-byte-identical-savings',
                         matched=len(restored),total=len(candidates))
            return
        checksum=digest(bundle)
        with (package/'manifest.json').open('x') as out:
            json.dump(dict(bundle_sha256=checksum,git=git('--version').decode().strip(),
                           sources={str(p):m for p,m in restored.items()}),out,indent=2)
            out.flush()
            os.fsync(out.fileno())
        with bundle.open('r+b') as stream:
            os.fsync(stream.fileno())
        dest=ROOT/('ecolink-source-bundle.'+str(time.time_ns()))
        require(not os.path.lexists(dest),'bundle-exists')
        package.rename(dest)
        report_rows.append(dict(path=dest,action='keep'))
        if sys.platform=='linux':
            for parent in (dest,ROOT):
                fd=os.open(parent,os.O_RDONLY|os.O_DIRECTORY|os.O_NOFOLLOW)
                try:
                    os.fsync(fd)
                finally:
                    os.close(fd)
    require(digest(dest/'source.bundle')==checksum and snapshot()==baseline and
            json.loads((dest/'manifest.json').read_bytes())['bundle_sha256']==checksum,'bundle-recheck')
    used,_=references()
    protected=pinned(chain)
    require(all(strict_tree(r['path'],{})[0]==r['stamp'] for r in chain[:2]),'protected-changed')
    write_report('COMPACT_SOURCE_BUNDLE',path=dest,verified=len(restored),total=len(candidates),sha256=checksum)
    for path,meta in restored.items():
        b=path.parent
        require(historical_path(b) and b not in protected and str(b) not in used
                and (b/'retired-dist').resolve(strict=True)==b/'retired-dist'
                and not (APP/'server/data/public-revisions.json.lock').exists()
                and path.resolve(strict=True)==path and identity(path.lstat())==meta['id']
                and digest(path)==meta['sha256'] and rev('HEAD')==baseline['head'],'source-drift')
        with (b/'retired-dist/source.json').open('x') as out:
            json.dump(dict(bundle=str(dest/'source.bundle'),bundle_sha256=checksum,**meta),out)
            out.flush()
            os.fsync(out.fileno())
        require(identity(path.lstat())==meta['id'],'source-changed')
        path.unlink()
        write_report('COMPACT_SOURCE_PACKED',path=path,commit=meta['old'])


def compact_apply(plan_data,chain,baseline):
    files,groups,rows = plan_data
    compact_check(rows,chain,baseline)
    if not groups:
        return
    # An obsolete release must never present a partly pruned previous-dist to
    # its old rollback runner. Keep both tar archives and the exact restore map.
    retired = set()
    journal = REPORTS/('compact-'+str(time.time_ns())+'.json')
    with journal.open('x') as f:
        json.dump(dict(files={str(p):files[p] for g in groups for p in g},
                       archives={str(r['path']/r['runtime_file']):r['runtime_hash'] for r in rows}),f)
        f.flush()
        os.fsync(f.fileno())
    write_report('COMPACT_START',journal=journal,groups=len(groups))
    for r in rows:
        if not r['retire_dist']:
            continue
        b = r['path']
        folder = b/'retired-dist'
        folder.mkdir(mode=0o700)
        with (folder/'restore.json').open('x') as out:
            json.dump(dict(runtime=r['runtime_file'],sha256=r['runtime_hash'],member='dist/',
                           old=r['old'],release=r['release'],journal=str(journal)),out)
            out.flush()
            os.fsync(out.fileno())
        (b/'previous-dist').rename(folder/'tree')
        retired.add(b)
        write_report('COMPACT_ARCHIVED_DIST',path=b,archive=r['runtime_file'])
    for i,group in enumerate(groups):
        if i%512==0:
            require(rev('HEAD')==baseline['head'] and not (APP/'server/data/public-revisions.json.lock').exists(),
                    'production-changing')
        compact_unlink(group,files,retired)
    for r in rows:
        require(digest(r['path']/r['runtime_file'])==r['runtime_hash'],'compact-archive-changed')
        write_report('COMPACT_DONE',path=r['path'],files=r['compact_files'],linked=r['compact_links'],
                     retired_dist=r['retire_dist'],allocated_once=r['planned_bytes'])


def targets(row):
    if row['action']=='prune':
        return row['parts']
    dirs = row.get('duplicate_dirs', [])
    return {'expire':['.'], 'stage':['stage'], 'verify-dist':dirs,
            'stage+verify-dist':['stage',*dirs], 'keep':[]}[row['action']]


def remove(row, protected, target, record):
    b = row['path']
    require(target in targets(row) and b not in protected, 'protected')
    require(target in ('.','stage','stage/public','stage/public/uploads','stage/reports',
                       'stage/src','verify/public/uploads','verify/dist','build') or
            target in {'verify/dist/'+s for s in ('assets','assetsFull','images','webp','uploads')},
            'unexpected-target')
    path = b/target
    require(path.resolve(strict=True) == path and path.is_dir() and path.parent in
            (ROOT,b,b/'stage',b/'stage/public',b/'verify',b/'verify/public',b/'verify/dist')
            and path != ROOT and path != APP, 'path-changed')
    require(str(b) not in references()[0], 'in-use')
    require(strict_tree(b,{})[0] == row['stamp'], 'tree-changed')
    require(closed_links(row,target),'hardlink-crosses-target')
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
        row['stamp'] = strict_tree(b,{})[0]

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


def validate_nginx(archive, base=Path('/')):
    """Compare each archived link to its real target without traversing any tar member."""
    prefix='etc/nginx/'
    links=[]
    for name,value in archive.items():
        if not value.startswith('link:'):
            continue
        link=value[5:]
        nginx_link(name,link)
        dest=posixpath.normpath(posixpath.join('/',posixpath.dirname(name),link))
        item=dict(name='/'+name,target=dest)
        links.append(item)
        path=base/name
        resolved=base/dest[1:]
        require(path.parent.resolve(strict=True)==path.parent and path.is_symlink() and
                os.readlink(path)==link,'nginx-live-link-changed')
        require(resolved.resolve(strict=True)==resolved and resolved.is_file() and
                not resolved.stat().st_mode & 0o022 and
                (os.name!='posix' or resolved.stat().st_uid==os.geteuid()),'nginx-target-unsafe')
        if dest.startswith('/etc/nginx/'):
            require(archive.get(dest[1:])==digest(resolved),'nginx-target-mismatch')
        else:
            require(name.startswith('etc/nginx/modules-enabled/') and
                    re.fullmatch('/usr/share/nginx/modules-available/[^/]+[.]conf',dest),'nginx-module')
    tree=base/prefix
    actual={p.relative_to(base).as_posix() for p in tree.rglob('*') if p.is_symlink()}
    require(actual=={x['name'][1:] for x in links},'nginx-links-differ')
    require(digest(tree/'nginx.conf')==archive[prefix+'nginx.conf'],'nginx-config-diff')
    return links


def source_proof(filename, old):
    tracked=git_files(old)
    with tarfile.open(filename,'r|gz') as src:
        for item in src:
            check_logical_path(item.name)
            if item.isdir():
                continue
            require(item.isfile() and item.name in tracked,'source-member')
            h=hashlib.sha1(b'blob '+str(item.size).encode()+b'\0')
            stream=src.extractfile(item)
            for chunk in iter(lambda:stream.read(MIB),b''):
                h.update(chunk)
            require(h.hexdigest()==tracked.pop(item.name),'source-not-git')
    require(not tracked,'incomplete-source')


def restore_sample(row):
    # Recreate actual bytes in a private scratch directory, with a strict
    # allowlist and size bound. No tar extraction, code execution or service switch.
    names={'dist/index.html','server/data/public-revisions.json','server/data/release-revisions.json',
           'server/data/products.json','server/data/microscopes.json','server/data/forensic-products.json'}
    b=row['path']
    remaining=32*MIB
    with tempfile.TemporaryDirectory(dir=REPORTS,prefix='proof-') as folder:
        with tarfile.open(b/'runtime.tgz','r|gz') as stream:
            for entry in stream:
                name=entry.name.removeprefix('./')
                if name not in names:
                    continue
                require(entry.isfile() and 0<entry.size<=remaining,'restore-size')
                remaining-=entry.size
                out=Path(folder)/name
                out.parent.mkdir(mode=0o700,parents=True,exist_ok=True)
                with out.open('xb') as file:
                    shutil.copyfileobj(stream.extractfile(entry),file)
                require(digest(out)==row['archive'][name],'restore-content')
                if name.endswith('.json'):
                    require(isinstance(json.loads(out.read_bytes()),(dict,list)),'restore-json')
                names.remove(name)
                if not names:
                    break
        require(not names,'restore-missing')
    return True


def recovery_proof(r):
    b=r['path']
    source_proof(b/'source.tgz',r['old'])
    r['isolated_sample']=restore_sample(r)
    # Shell parse only. Never execute a rollback, change branches or touch PM2.
    subprocess.run(['bash','-n'],input=r['runner'].encode(),capture_output=True,timeout=15,check=True)
    require(all(shutil.which(x) for x in ('pm2','git','tar','sha256sum','node','curl','flock')),
            'missing-command')
    run('node','-e','for (const k of Object.keys(require("./package.json").dependencies)) require.resolve(k)',cwd=APP)
    require(not git('worktree','list','--porcelain').splitlines().count(
        ('branch refs/heads/'+r['branch']).encode()),'branch-in-other-worktree')
    require(all(k in r['archive'] for k in ('server/index.js','package.json','dist/index.html')),
            'incomplete-app')
    index=(b/'previous-dist/index.html').read_text()
    assets=re.findall(r'(?:src|href)="(/assets/[^"?#]+)"',index)
    require(assets and all('dist'+x in r['archive'] for x in assets),'index-assets')
    require({n[14:] for n in r['files'] if n.startswith('previous-dist/')}==
            {n[5:] for n in r['archive'] if n.startswith('dist/')},'previous-dist-extra-files')
    workers=json.loads((b/'pm2.json').read_bytes())
    require(any(w.get('name')=='webclonefigma' and w['pm2_env']['pm_cwd']==str(APP)
                for w in workers),'pm2-backup')
    if r['mode']=='leica':
        plan=json.loads((b/'leica/plan.json').read_bytes())
        payload={k:plan[k] for k in ('digest','changes','conflicts','after')}
        encoded=json.dumps(payload,ensure_ascii=False,separators=(',',':')).encode()
        require(not plan['conflicts'] and hashlib.sha256(encoded).hexdigest()==plan['token'],
                'leica-restore-plan')
        git('cat-file','-e',r['release']+':scripts/leica-update.mjs')
    # Each step uses its own journal and compiled release.
    for name in ('server/index.js','server/public-revisions.js','package.json'):
        git('cat-file','-e',r['old']+':'+name)
    return True


def stream_kib(*cmd):
    # Use the runner's real inputs, without writing another archive to disk.
    with subprocess.Popen(cmd,stdout=subprocess.PIPE,cwd=APP,stdin=subprocess.DEVNULL) as proc:
        n=sum(len(chunk) for chunk in iter(lambda:proc.stdout.read(MIB),b''))
        require(proc.wait()==0 and n,'capacity-stream')
    return (n+1023)//1024


def space_needed(candidate):
    require(SHA.fullmatch(candidate) and rev(candidate)==candidate,'candidate-commit')
    runtime=stream_kib('tar','--exclude=./.git','--exclude=./node_modules',
                       '--exclude=./scripts/media/node_modules','-czf','-','.','-C','/etc','nginx')
    source=stream_kib('git','archive','--format=tar.gz','HEAD')
    stage=stream_kib('git','archive',candidate)
    data=stream_kib('tar','-cf','-','server/data','public/uploads')
    dist=stream_kib('tar','-cf','-','dist')
    planned=runtime+source+3*data+stage+2*dist+16384+393216+65536
    required=planned+(planned+9)//10+1048576
    free=capacity()['free']//1024
    return dict(candidate=candidate,required_KiB=required,free_KiB=free,
                short_KiB=max(0,required-free),target_5GiB=free>=5*1048576)


def audit(args):
    REPORTS.mkdir(mode=0o700,exist_ok=True)
    require(REPORTS.resolve()==REPORTS and REPORTS.stat().st_uid==0
            and not REPORTS.stat().st_mode & 0o077,'report-path')
    if args.deployed:
        mark_success(Path(args.deployed))
    before = capacity()
    write_report('SPACE_BEFORE',**before)
    write_report('NGINX_LIVE',links=[dict(name=str(p),target=os.readlink(p))
                 for p in Path('/etc/nginx').rglob('*') if p.is_symlink()])
    used, deleted = references()
    rows = [inspect(b,used,historical=args.compact_history and historical_path(b))
            for b in sorted(ROOT.glob('ecolink-*')) if b.is_dir() and not b.is_symlink()]
    chain = lineage(rows,git('branch','--show-current').decode().strip(),rev('HEAD'),success_logs())
    journal_root = APP
    clean = not git('diff','--cached','--name-only') and not git(
        'diff','--name-only','HEAD','--','.',':(exclude)package-lock.json')
    for r in chain[:args.keep]:
        r['compatible'] = all((APP/n).is_file() and digest(APP/n)==h for n,h in r['locked'].items())
        r['clean_checkout']=clean
        r['config_ok']=r['compatible']
        try:
            r['nginx_targets']=validate_nginx(r['archive'])
            r['source_and_deps']=recovery_proof(r)
        except (Unsafe,OSError,ValueError,KeyError,subprocess.SubprocessError,tarfile.TarError) as exc:
            r['dependency_error']=str(exc) if isinstance(exc,Unsafe) else type(exc).__name__
            r['compatible']=False
        write_report('NGINX_TARGETS',path=r['path'],links=r.get('nginx_targets',[
            dict(name=n,target=v[5:]) for n,v in r['archive'].items() if v.startswith('link:')]),
                     error=r.get('dependency_error'))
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
    link_details=link_inventory(rows)
    save('hardlinks',link_details)
    baseline=snapshot()
    live={str(Path(k).relative_to(APP)):v for k,v in baseline['files'].items()
          if Path(k).is_relative_to(APP)}
    if args.compact_history:
        compact = compact_plan(rows,chain,link_details,live)
        estimate = sum(r['planned_bytes'] for r in rows)
        write_report('COMPACT_PLAN',folders=len(compact[2]),closed_groups=sum(len(g)>1 for g in compact[1]),
                     withheld=sum(r.get('withheld',0) for r in rows),
                     estimated_free_GiB=round((before['free']+estimate)/1024**3,3),
                     selected_names=sum(len(g) for g in compact[1]),allocated_once=estimate)
    else:
        history_plan(rows,chain,args.keep,live)
        for row in rows:
            row['planned_bytes']=sum(size(row['path']/p) for p in targets(row))
    write_report('HARDLINK_AUDIT',groups=len(link_details),
                 incomplete=sum(not i['complete'] for i in link_details),
                 planned_bytes=sum(r['planned_bytes'] for r in rows))
    mode = deploy_status(chain)
    write_report('RETENTION_STATUS',**mode)
    summary = [{k:v for k,v in r.items() if k not in ('files','runner','archive','stamp','locked','patch','links','nginx_targets')}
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
    save('before' if args.apply else 'dry-run-before', baseline)
    healthy = health()
    write_report('HEALTH_BEFORE', **healthy)
    write_report('DATA_BEFORE',records=baseline['records'],count=len(baseline['files']))
    if not args.apply:
        write_report('RETENTION_DRY_RUN_ONLY',verified=mode['verified'],keep=args.keep,
                     eligible=len(compact[1]) if args.compact_history else sum(len(targets(r)) for r in rows))
        return
    protected = {r['path'] for r in chain[:args.keep]}
    warnings = 0
    try:
        if args.compact_history:
            require(mode['verified']==2 and not any(targets(r) for r in rows),'standalone-only')
            if before['free'] < 8*1024**3:
                compact_apply(compact,chain,baseline)
                free=capacity()['free']
                if 1024**3 < free < 8*1024**3:
                    bundle_sources(compact[2],rows,baseline,chain)
            else:
                write_report('COMPACT_SKIP',reason='already-at-least-8-GiB')
        elif not any(targets(r) for r in rows):
            write_report('NO_ELIGIBLE_TARGETS',verified=sum(bool(r['rollback']) for r in chain))
        else:
            require(mode['verified']==args.keep and snapshot()==baseline,'recheck-before-cleanup')
        for row in reversed(rows):
            for target in targets(row):
                require(rev('HEAD')==baseline['head'] and not (APP/'server/data/public-revisions.json.lock').exists(),
                        'production-changing')
                require(all(strict_tree(k['path'],{})[0]==k['stamp'] for k in chain[:args.keep]),'protected-changed')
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
        if args.compact_history:
            write_report('COMPACT_SPACE',free_GiB=round(after['free']/1024**3,3),
                         short_8GiB=max(0,8*1024**3-after['free']),target_8GiB=after['free']>=8*1024**3)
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
    require(all(strict_tree(r['path'],{})[0]==r['stamp'] for r in chain[:args.keep]),'protected-changed')
    if args.measure:
        estimate=space_needed(args.measure)
        save('deploy-space',estimate)
        write_report('DEPLOY_SPACE',**estimate)
    if args.deployed:
        write_report('POST_DEPLOY_RETENTION',release=mode['site'],backup=args.deployed,
                     verified=mode['verified'],skipped=warnings,reclaimed=initial_size-left)
    for row in chain[:args.keep]:
        if row['rollback']:
            print('ROLLBACK_STEP',row['rank'], 'ONLY_IF_HEAD',row['release'],
                  'ECOLINK_EXPECTED_BASE='+row['old'],'ECOLINK_RELEASE_MODE='+row['mode'],'bash <(git show '+row['release']+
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
    parser.add_argument('--measure')
    parser.add_argument('--compact-history',action='store_true')
    args = parser.parse_args(argv)
    require(not args.compact_history or (args.keep==2 and not args.locked and not args.deployed
            and not args.preflight), 'compact-standalone-only')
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
