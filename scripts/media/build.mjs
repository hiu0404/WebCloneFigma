// Run after Vite, in the staged release only. Never rewrite CMS uploads.
import sharp from 'sharp'
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'

const root = path.resolve(process.argv[2] || 'public')
const out = path.resolve('dist/webp')
const sources = JSON.parse(fs.readFileSync(new URL('../../server/media-sources.json', import.meta.url)))
fs.mkdirSync(out, { recursive: true })
const results = []
for (const [url, hash] of Object.entries(sources)) {
  if (!/^\/uploads\/(products\/)?[\w.-]+\.png$/i.test(url)) throw Error(url)
  const original = fs.readFileSync(path.join(root, url))
  if (createHash('sha256').update(original).digest('hex') !== hash) throw Error('Source changed: ' + url)
  const {width, height, format} = await sharp(original).metadata()
  if (format !== 'png') throw Error('Expected PNG: ' + url)
  const file = hash + '.webp'
  const data = await sharp(original).webp({quality: 92, effort: 5, smartSubsample: true}).toBuffer()
  const check = await sharp(data).raw().toBuffer({resolveWithObject:true})
  if (check.info.width !== width || check.info.height !== height || data.length >= Math.min(1000000, original.length)) {
    throw Error('Review dimensions or file size: ' + url)
  }
  fs.writeFileSync(path.join(out, file), data)
  results.push({ url, width, height, before: original.length, after: data.length, file })
}
console.log(JSON.stringify(results, null, 2))
