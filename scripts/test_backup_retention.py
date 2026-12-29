"""Offline tests: no access to production and no system service actions."""
import hashlib
import io
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tarfile
import tempfile
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parent))
import backup_retention as br


def fixture(i):
    return dict(path=Path('case'+str(i)),release=str(i),old=str(i+1),ref='r'+str(i),
                branch='r'+str(i+1),integrity=True,active=False,compatible=True,mode='leica',
                action='keep',reason='unknown',files={'retention-success.json':1},stage_safe=False,
                rollback=False,archive={},runner='',patch='')


def decide(rows, keep=2):
    chain = br.lineage(rows,'r0','0',set())
    with patch.object(br,'duplicate_only',side_effect=lambda r,h: not r.get('unique')):
        br.plan(chain,keep)
    return [r['release'] for r in rows if r['action']=='expire']


class Policy(unittest.TestCase):
    def test_counts_and_repeat(self):
        for count in [0,1,2,3,10]:
            with self.subTest(count=count):
                rows = [fixture(i) for i in range(count)]
                self.assertEqual(decide(rows),[str(i) for i in range(2,count)])
                self.assertEqual(decide(rows[:2]),[])
    def test_broken_and_busy(self):
        for key,value in [('integrity',False),('active',True),('mode',None),
                          ('files',{}),('compatible',False),('branch','missing')]:
            rows = [fixture(i) for i in range(4)]
            rows[0][key]=value
            self.assertEqual(decide(rows),[])
    def test_unique(self):
        rows=[fixture(i) for i in range(4)]
        rows[2]['unique']=True
        self.assertEqual(decide(rows),['3'])
    def test_ambiguous(self):
        self.assertEqual(decide([fixture(i) for i in (0,1,1,2)]),[])
    def test_keep(self):
        for k in ['0','1','-1']:
            with self.assertRaises(br.Unsafe):
                br.options(['--apply','--keep',k])
        self.assertEqual(decide([fixture(i) for i in range(4)],3),['3'])
        self.assertEqual(br.options(['--dry-run']).keep,2)
        with self.assertRaises(br.Unsafe):
            br.options(['--apply','--locked','--deployed',''])
        with self.assertRaises(br.Unsafe):
            br.options(['--apply','--preflight'])
    def test_path(self):
        for name in ['', '/', '.', '../ecolink-phase6.AAAAAAAA', '/root/WebCloneFigma']:
            with self.assertRaises(br.Unsafe):
                br.strict_tree(Path(name))
    def test_deploy_order(self):
        body = Path(__file__).with_name('deploy-phase6.sh').read_text()
        self.assertLess(body.index('flock -n 9'),body.index('retention --dry-run'))
        self.assertLess(body.index('retention --dry-run'),body.index('B=$(mktemp'))
        self.assertIn('git show "$RELEASE:scripts/backup_retention.py"',body)
        self.assertLess(body.rindex('trap - EXIT'),body.index('echo "PHASE6_OK'))
        self.assertLess(body.index('echo "PHASE6_OK'),body.index('if ! retention --apply --deployed'))
        self.assertNotIn('retention --apply',body.split('trap rollback EXIT')[1].split('trap - EXIT')[0])
        self.assertNotIn('npm cache clean',body)
        self.assertNotIn('apt-get clean',body)


def write(path, value=b'{}'):
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_bytes(value if isinstance(value,bytes) else value.encode())


def archived(path, files, headers=None):
    with tarfile.open(path,'w:gz',pax_headers=headers) as t:
        for name,data in files.items():
            m=tarfile.TarInfo(name)
            m.size=len(data)
            t.addfile(m,io.BytesIO(data))


def hashes(path, groups):
    write(path,''.join(hashlib.sha256(data).hexdigest()+'  '+str(n)+'\n' for n,data in groups.items()))


class Isolated(unittest.TestCase):
    def setUp(self):
        temp=tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root=Path(temp.name).resolve()
        self.app=self.root/'WebCloneFigma'
        self.b=self.root/'ecolink-phase6.abCD1234'
        self.b.mkdir()
        self.app.mkdir()
        out=self.root/'reports'
        out.mkdir()
        p=patch.multiple(br,ROOT=self.root,APP=self.app,REPORTS=out,LOCK=self.root/'lock',
                         mount_paths=lambda:set(),references=lambda:(set(),0),
                         size=lambda path:123)
        p.start()
        self.addCleanup(p.stop)
        self.old='1'*40
        self.rel='2'*40
        self.data={'server/data/'+k+'.json':b'[]' for k in
                   ['products','news','categories','microscopes','forensic-products','picc-products',
                    'public-revisions','release-revisions','admin-auth']}
        self.data['public/uploads/pic.jpg']=b'image'
        self.locked={'package-lock.json':b'{}','.env.local':b'fixture'}
        self.dist={'dist/index.html':b'<html>','dist/assets/app.js':b'test'}
        self.runner='rollback() {\n true\n}\nif [[ "$RELEASE" == --rollback ]]; then\nBASE='+self.old+'\nfi\n'
        for k,v in {**self.data,**self.locked,**self.dist}.items():
            write(self.b/'verify'/k,v)
        for k,v in self.dist.items():
            write(self.b/'previous-dist'/k[5:],v)
        for k in ['pm2','applied','preview','new','check','public']:
            write(self.b/(k+'.json'),json.dumps(dict(changed=[],removed=[],pages=[1])))
        write(self.b/'working.patch',b'')
        hashes(self.b/'state.sha256',self.data)
        hashes(self.b/'locked.sha256',self.locked)
        archived(self.b/'source.tgz',{'package.json':b'{}','server/index.js':b'test'},{'comment':self.old})
        archived(self.b/'runtime.tgz',{**self.data,**self.dist,**self.locked,'etc/nginx/nginx.conf':b'config'})
        hashes(self.b/'archive.sha256',{str(self.b/k):(self.b/k).read_bytes() for k in ['source.tgz','runtime.tgz']})
        write(self.b/'release',self.rel)
        write(self.b/'previous',self.old)
        write(self.b/'branch','base')
        self.meta=('current','base',self.rel,self.old,self.runner)
        self.gzip=shutil.which('gzip') or str(Path(os.environ.get('ProgramFiles',''))/'Git/usr/bin/gzip.exe')

    def inspect(self):
        real=br.run
        def run(cmd,*args,**kwargs):
            if cmd=='gzip':
                return real(self.gzip,*args,**kwargs)
            return real(cmd,*args,**kwargs)
        with patch.object(br,'provenance',return_value=self.meta),patch.object(br,'run',side_effect=run):
            return br.inspect(self.b,set())

    def test_archives_and_unique_runtime(self):
        row=self.inspect()
        self.assertTrue(row['integrity'],row['reason'])
        kept={k:{v} for k,v in row['archive'].items()}
        with patch.object(br,'git_files',return_value={}):
            self.assertTrue(br.duplicate_only(row,kept))
            del kept['public/uploads/pic.jpg']
            self.assertFalse(br.duplicate_only(row,kept))

    def test_checksum(self):
        write(self.b/'runtime.tgz',b'corrupt')
        self.assertFalse(self.inspect()['integrity'])

    def nginx_archive(self, extra=()):
        # Match "tar ... . -C /etc nginx" including six module and one site link.
        with tarfile.open(self.b/'runtime.tgz','w:gz') as t:
            for name in ('.','nginx','nginx/sites-enabled','nginx/modules-enabled'):
                member=tarfile.TarInfo(name)
                member.type=tarfile.DIRTYPE
                t.addfile(member)
            regular={'./'+n:v for n,v in {**self.data,**self.locked,**self.dist}.items()}
            regular['nginx/nginx.conf']=b'config'
            regular['nginx/sites-available/ecolink']=b'site'
            for name,data in regular.items():
                member=tarfile.TarInfo(name)
                member.size=len(data)
                t.addfile(member,io.BytesIO(data))
            links=[('nginx/sites-enabled/ecolink','../sites-available/ecolink',tarfile.SYMTYPE)]
            links.extend(('nginx/modules-enabled/%d.conf'%i,
                          '/usr/share/nginx/modules-available/%d.conf'%i,tarfile.SYMTYPE)
                         for i in range(6))
            for name,dest,kind in [*links,*extra]:
                member=tarfile.TarInfo(name)
                member.type=kind
                member.linkname=dest
                t.addfile(member)
        hashes(self.b/'archive.sha256',{str(self.b/k):(self.b/k).read_bytes() for k in ['source.tgz','runtime.tgz']})

    def test_deploy_nginx_seven_links(self):
        self.nginx_archive()
        row=self.inspect()
        self.assertTrue(row['integrity'],row['reason'])
        self.assertEqual(sum(v.startswith('link:') for v in row['archive'].values()),7)
        self.assertIn('etc/nginx/nginx.conf',row['archive'])
        self.assertFalse((self.b/'nginx').exists())

    def test_nginx_unsafe_members(self):
        for name,dest,kind in [
                ('nginx/sites-enabled/other','../../../root/.env',tarfile.SYMTYPE),
                ('nginx/modules-enabled/other','/etc/nginx-other/app',tarfile.SYMTYPE),
                ('./public/uploads/symlink','/etc/nginx/file',tarfile.SYMTYPE),
                ('nginx/linked','nginx/nginx.conf',tarfile.LNKTYPE),
                ('nginx/sites-enabled/ecolink','/etc/nginx/file',tarfile.SYMTYPE),
                ('etc/nginx/sites-enabled/ecolink','/etc/nginx/file',tarfile.SYMTYPE),
                ('nginx/sites-enabled/ecolink/extra','/etc/nginx/file',tarfile.SYMTYPE),
                ('./nginx/app','/etc/nginx/file',tarfile.SYMTYPE)]:
            with self.subTest(name=name):
                self.nginx_archive([(name,dest,kind)])
                self.assertFalse(self.inspect()['integrity'])

    def test_deploy_nginx_corrupt_after_hash(self):
        self.nginx_archive()
        write(self.b/'previous-dist/assets/app.js',b'changed')
        self.assertEqual(self.inspect()['reason'],'previous-dist')

    def test_shared_usage_counted_once(self):
        with patch.object(br,'run',return_value=b'1024\tfirst\n512\tsecond\n1536\ttotal\n') as cmd:
            self.assertEqual(br.total_allocated([dict(path=self.b),dict(path=self.app)]),1536)
            cmd.assert_called_once_with('du','-sxc','-B1','--',str(self.b),str(self.app))

    def test_one_shot_does_not_enable_hook(self):
        for script,expected in [(b'echo PHASE6_OK',False),
                                (b'if ! retention --apply --deployed "$B"; then',True)]:
            write(self.app/'scripts/deploy-phase6.sh',script)
            with patch.object(br,'rev',return_value=self.rel),patch.object(br,'git',return_value=script):
                status=br.deploy_status([dict(files={},rollback=True)]*2)
                self.assertEqual(status['verified'],2)
                self.assertEqual(status['post_deploy_hook'],expected)
                self.assertFalse(status['post_deploy_marker'])

    def test_bad_dist(self):
        write(self.b/'previous-dist/assets/app.js',b'changed')
        self.assertFalse(self.inspect()['integrity'])

    def test_rollback_dependencies(self):
        (self.b/'verify/server/data/release-revisions.json').unlink()
        self.assertFalse(self.inspect()['integrity'])

    def test_rollback_journal_chain(self):
        path='server/data/release-revisions.json'
        older=self.b/'older'
        saved=self.b/'verify'
        states=[{'home':dict(hash=c*64,url='/',modified='2026-01-01')} for c in 'abcd']
        for i,root in enumerate([older,saved,self.app]):
            write(root/path,json.dumps(dict(before=states[i],after=states[i+1])))
            write(root/'server/data/public-revisions.json',json.dumps(states[i+1]))
        self.assertTrue(br.journal_compatible(self.app,saved))
        self.assertTrue(br.journal_compatible(saved,older))
        self.assertFalse(br.journal_compatible(self.app,older))
        write(older/'server/data/public-revisions.json',json.dumps(states[0]))
        self.assertFalse(br.journal_compatible(saved,older))
        write(self.app/path,(saved/path).read_bytes())
        self.assertTrue(br.journal_compatible(self.app,saved))

    def test_incomplete_or_failed(self):
        write(self.b/'revert.abcdefgh/data.json')
        self.assertFalse(self.inspect()['integrity'])
        (self.b/'revert.abcdefgh/data.json').unlink()
        (self.b/'new.json').unlink()
        self.assertFalse(self.inspect()['integrity'])

    def test_missing_metadata(self):
        (self.b/'previous').unlink()
        self.assertFalse(br.inspect(self.b,set())['integrity'])

    def test_mount(self):
        with patch.object(br,'mount_paths',return_value={str(self.b/'verify')}):
            with self.assertRaises(br.Unsafe):
                br.strict_tree(self.b)

    def test_stage_and_second_run(self):
        write(self.b/'stage/package.json')
        write(self.b/'stage/public/uploads/pic.jpg', b'image')
        tracked={'package.json':hashlib.sha1(b'blob 2\0{}').hexdigest()}
        with patch.object(br,'git_files',return_value=tracked):
            row=self.inspect()
            self.assertTrue(row['stage_safe'])
            row.update(action='stage')
            with patch.object(shutil.rmtree,'avoids_symlink_attacks',True):
                br.remove(row,{self.b},'stage',lambda *a,**kw:None)
            again=self.inspect()
            self.assertTrue(again['integrity'])
            self.assertFalse(again['stage_safe'])
            self.assertTrue((self.b/'previous-dist/index.html').exists())
            self.assertTrue((self.b/'verify/public/uploads/pic.jpg').exists())

    def test_stage_unique(self):
        write(self.b/'stage/package.json')
        write(self.b/'stage/public/uploads/pic.jpg',b'unique')
        with patch.object(br,'git_files',return_value={'package.json':hashlib.sha1(b'blob 2\0{}').hexdigest()}):
            self.assertFalse(self.inspect()['stage_safe'])

    def test_real_git_provenance(self):
        def git(*args):
            return br.run('git','-c','user.name=Fixture','-c','user.email=test@example.invalid',
                          '-c','commit.gpgSign=false','-c','core.autocrlf=false',
                          '-c','core.hooksPath=disabled',*args,cwd=self.app)
        git('init','-q','-b','base')
        write(self.app/'server/index.js',b'test')
        write(self.app/'package.json')
        git('add','package.json','server/index.js')
        git('commit','-qm','base')
        old=br.rev('HEAD')
        git('switch','-qc','candidate')
        write(self.app/'scripts/deploy-phase6.sh',self.runner.replace(self.old,old)+
              'B=$(mktemp -d /root/ecolink-phase6.XXXXXXXX)\n')
        git('add','scripts/deploy-phase6.sh')
        git('commit','-qm','release')
        release=br.rev('HEAD')
        branch='release/phase6-'+release[:10]+'-abCD1234'
        git('switch','-qc',branch)
        write(self.b/'release',release)
        write(self.b/'previous',old)
        write(self.b/'source.tgz',git('archive','--format=tar.gz',old))
        hashes(self.b/'archive.sha256',{str(self.b/k):(self.b/k).read_bytes() for k in ['source.tgz','runtime.tgz']})
        self.assertEqual(br.provenance(self.b)[:4],(branch,'base',release,old))
        self.meta=br.provenance(self.b)
        row=self.inspect()
        self.assertTrue(row['integrity'],row['reason'])
        self.assertEqual(row['mode'],'url-vi')
        self.assertFalse(br.lineage([row],branch,release,set()))
        self.assertEqual(len(br.lineage([row],branch,release,{(release,str(self.b))})),1)
        write(self.b/'branch','unknown')
        with self.assertRaises(subprocess.CalledProcessError):
            br.provenance(self.b)

    def test_hardlink(self):
        other=self.root/'other'
        other.mkdir()
        os.link(self.b/'previous',other/'previous')
        with self.assertRaises(br.Unsafe):
            br.strict_tree(self.b)

    def test_symlink(self):
        try:
            (self.b/'unsafe').symlink_to(self.app,target_is_directory=True)
        except OSError:
            self.skipTest('needs Linux or Windows symlink privilege')
        with self.assertRaises(br.Unsafe):
            br.strict_tree(self.b)

    def test_removal_guards(self):
        row=self.inspect()
        row.update(action='expire')
        with self.assertRaises(br.Unsafe):
            br.remove(row,{self.b},'.',print)
        with patch.object(br,'references',return_value=({str(self.b)},0)):
            with self.assertRaises(br.Unsafe):
                br.remove(row,set(),'.',print)
        write(self.b/'unexpected-record')
        with self.assertRaises(br.Unsafe):
            br.remove(row,set(),'.',print)
        self.assertTrue(self.b.exists())

    def test_delete_only_in_fixture(self):
        row=self.inspect()
        row.update(action='expire')
        self.assertTrue(self.b.is_relative_to(self.root) and self.root!=Path('/root'))
        events=[]
        with patch.object(shutil.rmtree,'avoids_symlink_attacks',True):
            br.remove(row,set(),'.',lambda event,**kw:events.append(event))
        self.assertFalse(self.b.exists())
        self.assertTrue(self.app.is_dir())
        self.assertEqual(events[-2:],['DELETE_START','REMOVED'])

    @unittest.skipUnless(sys.platform=='linux','requires Linux flock')
    def test_lock_and_inheritance(self):
        with br.lock(False):
            with self.assertRaises(BlockingIOError):
                with br.lock(False):
                    self.fail()
        import fcntl
        with br.LOCK.open('a') as f:
            fcntl.flock(f,fcntl.LOCK_EX)
            cmd=[sys.executable,'-B','-c',
                 "import os,sys;sys.path.insert(0,sys.argv[1]);import backup_retention as m;"
                 "m.LOCK=m.Path(sys.argv[2]);os.dup2(int(sys.argv[3]),9);"
                 "ctx=m.lock(True);ctx.__enter__();ctx.__exit__(None,None,None)",
                 str(Path(__file__).resolve().parent),str(br.LOCK),str(f.fileno())]
            subprocess.run(cmd,check=True,pass_fds=(f.fileno(),),timeout=10)
            with self.assertRaises(BlockingIOError):
                with br.lock(False):
                    self.fail()


if __name__=='__main__':
    os.umask(0o077)
    unittest.main(verbosity=2)
