// Run from the repository root with a *sanitized* local fixture. Never reads CMS secrets.
import fs from 'node:fs'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
const [name,fixture]=process.argv.slice(2)
if(!['before','final'].includes(name)||!fixture)throw Error('Specify before|final and sanitized fixture root')
const dir=path.resolve('tmp/p6',name)
fs.mkdirSync(path.dirname(dir),{recursive:true})
fs.mkdirSync(dir) // refuse to overwrite existing work
const ref=name==='before'?'7d4f9118aacb1431cfa6320bf8dcf56ae493d6c2':'HEAD'
const archive=path.join(dir,'source.tar')
execFileSync('git',['archive',ref,'-o',archive])
execFileSync('tar',['-xf',archive,'-C',dir])
fs.mkdirSync(path.join(dir,'server/data'),{recursive:true})
for (const key of ['products','categories','brands','microscopes','microscope-categories','picc-products','forensic-products','news','public-revisions','category-guides']){
  const file='server/data/'+key+'.json'
  const src=path.resolve(fixture,file)
  if(key==='category-guides'&&!fs.existsSync(src))continue
  fs.copyFileSync(src,path.join(dir,file))
}
fs.cpSync(path.resolve(fixture,'public/uploads'),path.join(dir,'public/uploads'),{recursive:true})
console.log(dir)
