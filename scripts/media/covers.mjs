import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'

// Keep existing URLs as immutable aliases. New product media uses the normal upload API.
const manifest=JSON.parse(fs.readFileSync(new URL('./legacy-covers.json',import.meta.url)))
const [mode,source]=process.argv.slice(2)
if(!['import','build','activate'].includes(mode))throw Error('Expected import, build or activate')
const library='public/uploads/product-covers'
function verified(file,hash){
  if(!fs.lstatSync(file).isFile())throw Error('Invalid cover '+file)
  const bytes=fs.readFileSync(file)
  if(createHash('sha256').update(bytes).digest('hex')!==hash)throw Error('Cover mismatch '+file)
  return bytes
}
for(const [url,hash] of Object.entries(manifest)){
  const managed=path.join(library,path.basename(url))
  const dest=mode==='build'?path.join('dist',url):managed
  if(fs.existsSync(dest)){verified(dest,hash);continue}
  const from=mode==='import'?path.join(source,'public',url):mode==='activate'?path.join(source,managed):managed
  const data=verified(from,hash)
  fs.mkdirSync(path.dirname(dest),{recursive:true,mode:0o755})
  if(fs.lstatSync(path.dirname(dest)).isSymbolicLink())throw Error('Unexpected link')
  fs.writeFileSync(dest,data,{flag:'wx',mode:0o644})
  verified(dest,hash)
}
console.log('CMS_COVERS_OK',mode,Object.keys(manifest).length)
