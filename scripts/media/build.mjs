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
for (const [url, entry] of Object.entries(sources)) {
  const hash = entry.sha256 || entry
  if (!/^\/uploads\/(products\/)?[\w.-]+\.(?:png|svg)$/i.test(url)) throw Error(url)
  const original = fs.readFileSync(path.join(root, url))
  if (createHash('sha256').update(original).digest('hex') !== hash) throw Error('Source changed: ' + url)
  // Only the two hash-pinned CMS wrappers. Never parse arbitrary SVG or load external resources.
  const wrapped = url.endsWith('.svg')
  const payload = wrapped && original.toString().match(/xlink:href="data:image\/(?:gif|png);base64,([A-Za-z0-9+/=]+)"/)
  if (wrapped && !payload) throw Error('Unexpected wrapper: ' + url)
  const source = wrapped ? Buffer.from(payload[1], 'base64') : original
  const image = sharp(source, { animated: true })
  const {width, height, format, pages = 1} = await image.metadata()
  if (wrapped ? !['gif','png'].includes(format) || entry.format !== format : format !== 'png') throw Error('Unexpected image: ' + url)
  // Extract the exact embedded bytes. WebP conversion can merge GIF frames or alter their timing.
  const file = hash + '.' + (wrapped ? format : 'webp')
  const data = wrapped ? source : await image.webp({quality:92, effort:5, smartSubsample:true}).toBuffer()
  const check = await sharp(data,{animated:true}).raw().toBuffer({resolveWithObject:true})
  if (check.info.width !== width || check.info.height !== height || data.length >= Math.min(1000000, original.length)) {
    throw Error('Review dimensions or file size: ' + url)
  }
  fs.writeFileSync(path.join(out, file), data)
  results.push({ url, width, height:height/pages, pages, before: original.length, after: data.length, file })
}
console.log(JSON.stringify(results, null, 2))
