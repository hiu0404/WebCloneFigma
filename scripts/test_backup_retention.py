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
                with self.assertRaises(br.Unsafe):
                    br.remove(row,{self.b},'stage',lambda *a,**kw:None)
                br.remove(row,set(),'stage',lambda *a,**kw:None)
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

    def test_stage_links_only_inside_selected_directory(self):
        item=self.b/'stage/public/uploads/pic.jpg'
        write(item,b'image')
        os.link(item,item.parent/'copy.jpg')
        links={}
        br.strict_tree(self.b,links)
        row=dict(links=list(links.values()))
        self.assertTrue(br.closed_links(row,'stage/public'))
        self.assertFalse(br.closed_links(row,'.'))
        os.link(item,self.app/'live.jpg')
        links={}
        br.strict_tree(self.b,links)
        row['links']=list(links.values())
        self.assertFalse(br.closed_links(row,'stage/public'))
        self.assertTrue(br.closed_links(row,'verify/dist'))
        self.assertEqual(row['links'][0]['count'],3)
        self.assertEqual(row['links'][0]['inode'],item.stat().st_ino)

    def test_prune_mirrors_not_unknown_or_shared_files(self):
        stage=self.b/'stage/public/uploads/pic.jpg'
        write(stage,b'image')
        write(self.b/'stage/public/catalog.pdf',b'unknown')
        row=self.inspect()
        row['kind']='phase51'
        with patch.object(br,'git_files',return_value={}):
            parts=br.mirror_parts(row)
            self.assertEqual(parts,['stage/public/uploads','verify/public/uploads','verify/dist'])
            row.update(action='prune',parts=parts)
            with self.assertRaises(br.Unsafe):
                br.remove(row,{self.b},'verify/dist',print)
            os.link(stage,self.app/'photo')
            with self.assertRaises(br.Unsafe):
                br.remove(row,set(),'stage/public/uploads',print)
            row=self.inspect()
            row['kind']='phase51'
            self.assertNotIn('stage/public/uploads',br.mirror_parts(row))
            self.assertTrue((self.app/'photo').exists())

    def test_duplicate_cleanup_repeated_preserves_archive(self):
        row=self.inspect()
        row.update(kind='phase51',action='prune')
        with patch.object(br,'git_files',return_value={}):
            row['parts']=br.mirror_parts(row)
            with patch.object(shutil.rmtree,'avoids_symlink_attacks',True):
                for part in br.targets(row):
                    br.remove(row,set(),part,lambda *args,**kw:None)
            self.assertEqual(br.mirror_parts(dict(row,files=br.strict_tree(self.b)[1])),[])
            self.assertTrue((self.b/'runtime.tgz').is_file())
            self.assertTrue((self.b/'previous-dist/index.html').is_file())
            self.assertTrue((self.b/'verify/server/data/products.json').is_file())

    def test_history_needs_both_and_proven_ancestry(self):
        row=self.inspect()
        row.update(status='historical',kind='phase51')
        protected=[dict(fixture(i),rank=i+1,rollback=True) for i in range(2)]
        br.history_plan([row],protected[:1],2,{})
        self.assertEqual(row['action'],'keep')
        with patch.object(br,'git',side_effect=subprocess.CalledProcessError(1,['git'])):
            br.history_plan([row],protected,2,{})
            self.assertEqual(row['action'],'keep')
        with patch.object(br,'git',return_value=b''),patch.object(br,'git_files',return_value={}):
            br.history_plan([row],protected,2,{})
            self.assertEqual(row['action'],'prune')
            row['active']=True
            br.history_plan([row],protected,2,{})
            self.assertEqual(row['action'],'keep')

    def test_old_format_origin(self):
        for kind in br.EARLY:
            with self.subTest(kind=kind):
                b=self.root/('ecolink-'+kind+'.ABCD1234')
                shutil.copytree(self.b,b)
                (b/'runtime.tgz').rename(b/'runtime.tar.gz')
                (b/'source.tgz').rename(b/'source.tar.gz')
                (b/'state.sha256').rename(b/'runtime.sha256')
                script=('old='+self.old+'\nmktemp -d /root/ecolink-'+kind+
                        '.XXXXXXXX\nrelease/'+kind+'- runtime.tar.gz\n').encode()
                def rev(ref):
                    return self.rel if 'release/' in ref else self.old
                with patch.object(br,'git',return_value=script),patch.object(br,'rev',side_effect=rev),\
                        patch.object(br,'run',return_value=b''):
                    row=br.inspect(b,set())
                    self.assertEqual(row['status'],'historical',row['reason'])
                    self.assertFalse(row['rollback'])
                    write(b/'previous-dist/index.html',b'wrong')
                    self.assertEqual(br.inspect(b,set())['reason'],'legacy-dist-mismatch')

    def test_pdf_never_expires_without_release_binding(self):
        b=self.root/'ecolink-pdf.abcd1234'
        shutil.copytree(self.b,b)
        (b/'runtime.tgz').rename(b/'runtime.tar.gz')
        hashes(b/'checksums',self.locked)
        for name in ('build/index.html','admin.html','public.js'):
            write(b/name)
        write(b/'previous.html',self.dist['dist/index.html'])
        with patch.object(br,'run',return_value=b''):
            row=br.inspect(b,set())
            self.assertEqual(row['reason'],'pdf-no-release-binding')
            self.assertEqual(br.targets(row),[])

    def test_source_bytes_against_git(self):
        data={'package.json':b'{}','server/index.js':b'test'}
        tree={k:hashlib.sha1(b'blob '+str(len(v)).encode()+b'\0'+v).hexdigest() for k,v in data.items()}
        with patch.object(br,'git_files',side_effect=lambda old:tree.copy()):
            br.source_proof(self.b/'source.tgz',self.old)
            tree['package.json']='0'*40
            with self.assertRaises(br.Unsafe):
                br.source_proof(self.b/'source.tgz',self.old)

    def test_scratch_restore_writes_only_fixture(self):
        row=self.inspect()
        self.assertTrue(br.restore_sample(row))
        self.assertFalse(list(br.REPORTS.iterdir()))
        row['archive']['dist/index.html']='0'*64
        with self.assertRaises(br.Unsafe):
            br.restore_sample(row)
        self.assertFalse(list(br.REPORTS.iterdir()))
        self.assertFalse((self.app/'dist').exists())

    def test_nonmatching_media_retained(self):
        name='public/uploads/a.pdf'
        row=dict(archive={name:'one','dist/uploads/a.pdf':'one','server/data/products.json':'two'})
        self.assertEqual(br.compare_runtime(row,{name:{'one'}},{name:'one'}),{'both':2,'archive_only':1})

    def test_space_matches_deploy_guard(self):
        with patch.object(br,'rev',return_value=self.rel),patch.object(br,'capacity',return_value={'free':2048}),\
                patch.object(br,'stream_kib',side_effect=[100,200,300,400,500]):
            need=br.space_needed(self.rel)
            plan=100+200+300+3*400+2*500+16384+393216+65536
            self.assertEqual(need['short_KiB'],plan+(plan+9)//10+1048576-2)

    def test_release_guard(self):
        runner=Path(__file__).with_name('deploy-phase6.sh').read_text()
        self.assertEqual(runner.count('retention --apply'),1)
        self.assertEqual(br.rollback_mode(runner,self.old),'standard')
        self.assertIn('ECOLINK_EXPECTED_BASE',runner)
        launcher=Path(__file__).with_name('ecolink-release.sh').read_text()
        self.assertIn('git show "$release:scripts/deploy-phase6.sh"',launcher)
        self.assertLess(launcher.index('RETENTION_RUNNER_OK'),launcher.index('bash -c "$runner"'))
        self.assertIn('RETENTION_AUTOMATIC_OK',launcher)

    @unittest.skipUnless(sys.platform=='linux','requires POSIX symlink ownership')
    def test_live_nginx_links(self):
        base=self.root/'system'
        link=base/'etc/nginx/sites-enabled/site'
        link.parent.mkdir(parents=True)
        write(base/'etc/nginx/nginx.conf',b'config')
        dest=base/'etc/nginx/sites-available/site'
        write(dest,b'site')
        link.symlink_to('../sites-available/site')
        archive={'etc/nginx/nginx.conf':br.digest(base/'etc/nginx/nginx.conf'),
                 'etc/nginx/sites-available/site':br.digest(dest),
                 'etc/nginx/sites-enabled/site':'link:../sites-available/site'}
        self.assertEqual(len(br.validate_nginx(archive,base)),1)
        write(dest,b'different')
        with self.assertRaises(br.Unsafe):
            br.validate_nginx(archive,base)
        dest.unlink()
        dest.symlink_to(self.app/'other')
        with self.assertRaises((br.Unsafe,FileNotFoundError)):
            br.validate_nginx(archive,base)

    def compact_fixture(self):
        chain=[]
        for key in br.PINS:
            b=self.root/('ecolink-'+key)
            shutil.copytree(self.b,b)
            stamp,files=br.strict_tree(b,{})
            chain.append(dict(path=b,stamp=stamp,files=files,status='success',rollback=True,
                              active=False,integrity=True,archive={},old=self.old))
        return chain

    def legacy_row(self,key='catalog.leuutjn0'):
        b=self.root/('ecolink-'+key)
        if not b.exists():
            shutil.copytree(self.b,b)
            hashes(b/'archive.sha256',{str(b/k):(b/k).read_bytes() for k in ['source.tgz','runtime.tgz']})
        with patch.object(br,'provenance',return_value=self.meta),patch.object(br,'git',return_value=b''),\
                patch.object(br,'run',return_value=b''):
            return br.inspect(b,set(),historical=True)

    def compact_plan(self,rows,chain,inventory=()):
        with patch.object(br,'git_files',return_value={}),patch.object(br,'git',return_value=b''):
            return br.compact_plan(rows,chain,inventory,{})

    def link_info(self,*paths):
        st=paths[0].stat()
        return dict(dev=st.st_dev,inode=st.st_ino,count=st.st_nlink,scan_exit=0,
                    names=list(map(str,paths)),complete=True)

    def test_compact_requires_pins(self):
        chain=self.compact_fixture()
        for bad in [chain[:1],chain[::-1],[chain[0],dict(chain[1],active=True)],
                    [chain[0],dict(chain[1],rollback=False)]]:
            with self.assertRaises(br.Unsafe):
                self.compact_plan([],bad)
        for opt in [['--locked'],['--keep','3'],['--locked','--deployed','backup']]:
            with self.assertRaises(br.Unsafe):
                br.options(['--apply','--compact-history',*opt])

    def test_compact_excludes_manual_and_unconfirmed(self):
        chain=self.compact_fixture()
        r=self.legacy_row()
        for bad in [dict(r,path=self.root/'ecolink-backups'),dict(r,path=self.b),
                    dict(r,path=self.root/'ecolink-catalog.00000000'),dict(r,active=True),
                    dict(r,integrity=False),dict(r,status='unconfirmed')]:
            self.assertFalse(self.compact_plan([bad],chain)[1])
        for path in [self.app/'stage/public/a',chain[0]['path']/'verify/dist/index.html',
                     r['path']/'runtime.tgz',r['path']/'verify/server/data/products.json',
                     r['path']/'stage/public/../../runtime.tgz']:
            with self.assertRaises(br.Unsafe):
                br.compact_location(path,set())

    def test_compact_shared_inode_between_releases(self):
        chain=self.compact_fixture()
        a=self.legacy_row()['path']/'verify/public/uploads/pic.jpg'
        b=self.legacy_row('lastmod.LmmUDZQA')['path']/'verify/public/uploads/pic.jpg'
        b.unlink()
        os.link(a,b)
        rows=[self.legacy_row(),self.legacy_row('lastmod.LmmUDZQA')]
        files,groups,selected=self.compact_plan(rows,chain,[self.link_info(a,b)])
        self.assertEqual(len(selected),2)
        self.assertIn({a,b},[set(g) for g in groups])
        self.assertEqual(sum(r['planned_bytes'] for r in rows),sum(files[g[0]]['allocated'] for g in groups))
        self.assertEqual(sum(r['compact_links'] for r in rows),2)
        with self.assertRaises(br.Unsafe):
            br.strict_tree(rows[0]['path'],{})

    def test_compact_rejects_partial_or_changed_inventory(self):
        chain=self.compact_fixture()
        a=self.legacy_row()['path']/'verify/public/uploads/pic.jpg'
        b=a.parents[3]/'stage/public/uploads/pic.jpg'
        b.parent.mkdir(parents=True)
        os.link(a,b)
        row=self.legacy_row()
        info=self.link_info(a,b)
        for inventory in [[],[dict(info,complete=False)],[dict(info,scan_exit=1)],
                          [dict(info,names=[str(a),str(self.app)])],[dict(info,count=3)]]:
            groups=self.compact_plan([row],chain,inventory)[1]
            self.assertTrue(groups)
            self.assertFalse({a,b}.intersection(p for g in groups for p in g))

    def test_compact_live_link_keeps_dist_and_sibling(self):
        chain=self.compact_fixture()
        base=self.legacy_row()['path']
        a=base/'previous-dist/index.html'
        live=self.app/'live'
        os.link(a,live)
        row=self.legacy_row()
        groups=self.compact_plan([row],chain,[self.link_info(a,live)])[1]
        self.assertFalse(row['retire_dist'])
        self.assertTrue(groups)
        self.assertFalse(any('previous-dist' in p.parts for g in groups for p in g))
        self.assertEqual(live.read_bytes(),b'<html>')

    def test_compact_no_unique_or_partial_dist(self):
        chain=self.compact_fixture()
        b=self.legacy_row()['path']
        write(b/'previous-dist/private.txt',b'custom')
        write(b/'stage/public/uploads/pic.jpg',b'custom')
        write(b/'stage/src/edit.ts',b'changed')
        row=self.legacy_row()
        groups=self.compact_plan([row],chain)[1]
        self.assertTrue(groups)
        self.assertTrue(all(p.is_relative_to(b/'verify') for g in groups for p in g))
        self.assertFalse(row['retire_dist'])
        write(b/'runtime.tgz',b'corrupted')
        self.assertFalse(self.compact_plan([self.legacy_row()],chain)[1])

    def test_compact_recheck_detects_drift(self):
        chain=self.compact_fixture()
        _,_,rows=self.compact_plan([self.legacy_row()],chain)
        with patch.object(br,'snapshot',return_value={'head':'old'}):
            br.compact_check(rows,chain,{'head':'old'})
            with self.assertRaises(br.Unsafe):
                br.compact_check(rows,chain,{'head':'different'})
            with patch.object(br,'references',return_value=({str(rows[0]['path'])},0)):
                with self.assertRaises(br.Unsafe):
                    br.compact_check(rows,chain,{'head':'old'})
            write(rows[0]['path']/'stage/new',b'surprise')
            with self.assertRaises(br.Unsafe):
                br.compact_check(rows,chain,{'head':'old'})

    @unittest.skipUnless(sys.platform=='linux','requires Linux openat/unlinkat')
    def test_compact_linux_roundtrip(self):
        chain=self.compact_fixture()
        b=self.legacy_row()['path']
        a=b/'previous-dist/assets/app.js'
        second=b/'verify/dist/assets/app.js'
        second.unlink()
        os.link(a,second)
        write(b/'stage/public/unique',b'custom')
        row=self.legacy_row()
        plan=self.compact_plan([row],chain,[self.link_info(a,second)])
        self.assertTrue(row['retire_dist'])
        baseline={'head':self.rel}
        with patch.object(br,'snapshot',return_value=baseline),patch.object(br,'rev',return_value=self.rel),\
                patch.object(br,'write_report'):
            br.compact_apply(plan,chain,baseline)
        self.assertFalse((b/'previous-dist').exists())
        self.assertFalse(second.exists())
        self.assertFalse(any(p.is_file() for p in (b/'retired-dist/tree').rglob('*')))
        self.assertEqual((b/'stage/public/unique').read_bytes(),b'custom')
        self.assertEqual(br.read_runtime(b/'runtime.tgz'),row['archive'])
        self.assertEqual(br.digest(b/'runtime.tgz'),json.loads((b/'retired-dist/restore.json').read_text())['sha256'])
        self.assertFalse(self.compact_plan([self.legacy_row()],chain)[1])
        for r in chain:
            self.assertEqual(br.strict_tree(r['path'],{})[0],r['stamp'])

    @unittest.skipUnless(sys.platform=='linux','requires Linux openat/unlinkat')
    def test_compact_linux_new_link_stops_unlink(self):
        chain=self.compact_fixture()
        row=self.legacy_row()
        files,groups,_=self.compact_plan([row],chain)
        path=row['path']/'verify/public/uploads/pic.jpg'
        os.link(path,self.app/'new')
        with self.assertRaises(br.Unsafe):
            br.compact_unlink([path],files,set())
        self.assertTrue(path.is_file())

    def test_compact_source_bundle_roundtrip(self):
        chain=self.compact_fixture()
        def git(*args):
            return br.run('git','-c','user.name=Fixture','-c','user.email=test@example.invalid',
                          '-c','commit.gpgSign=false','-c','core.autocrlf=false',
                          '-c','core.hooksPath=disabled',*args,cwd=self.app)
        git('init','-q','-b','base')
        write(self.app/'assets.bin',os.urandom(2*br.MIB))
        git('add','assets.bin')
        git('commit','-qm','old')
        original=git('archive','--format=tar.gz','HEAD')
        head=br.rev('HEAD')
        baseline=dict(head=head)
        rows=[]
        for i,key in enumerate(['catalog.leuutjn0','lastmod.LmmUDZQA','bpro450.O0G3Rbnm']):
            row=self.legacy_row(key)
            b=row['path']
            (b/'previous-dist').rename(b/'retired-dist')
            write(b/'retired-dist/restore.json')
            write(b/'source.tgz',original if i!=2 else b'unmatched')
            row.update(retire_dist=True,branch='base',old=head,source_hash=br.digest(b/'source.tgz'))
            rows.append(row)
        reports=[]
        with patch.object(br,'snapshot',return_value=baseline),patch.object(br,'write_report'):
            br.bundle_sources(rows,reports,baseline,chain)
        self.assertEqual(len(reports),1)
        dest=reports[0]['path']
        receipt=json.loads((dest/'manifest.json').read_text())
        self.assertEqual(receipt['bundle_sha256'],br.digest(dest/'source.bundle'))
        self.assertEqual(len(receipt['sources']),2)
        git('init','-q','--bare',str(self.root/'separate.git'))
        br.run('git','bundle','unbundle',str(dest/'source.bundle'),cwd=self.root/'separate.git')
        self.assertEqual(br.run('git','archive','--format=tar.gz',head,cwd=self.root/'separate.git'),original)
        for row in rows[:2]:
            self.assertFalse((row['path']/'source.tgz').exists())
        self.assertEqual((rows[2]['path']/'source.tgz').read_bytes(),b'unmatched')
        self.assertTrue(all((row['path']/'runtime.tgz').is_file() for row in rows))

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
