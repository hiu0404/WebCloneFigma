// Run in a staged release after media/build.mjs. Never write to public or decode SVG.
import sharp from 'sharp'
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'

const digest = bytes => createHash('sha256').update(bytes).digest('hex')
const manifest = {}
const inventory = []
fs.mkdirSync('dist/responsive', { recursive: true })
const raster = /^<svg xmlns="http:\/\/www.w3.org\/2000\/svg" xmlns:xlink="http:\/\/www.w3.org\/1999\/xlink" width="100%" height="100%">(?:<title>[^<>]*<\/title>)?<image width="100%" height="100%" preserveAspectRatio="xMidYMid meet" xlink:href="data:image\/(?:jpeg|png|webp|avif);base64,([a-zA-Z0-9+/=]+)"\s*\/><\/svg>$/
for (const file of fs.readdirSync('dist', { recursive: true }).sort()) {
  const url = '/' + file.split(path.sep).join('/')
  if (!/^\/(?:assetsFull|webp|uploads|images|news-media)\/.+\.(?:png|jpe?g|avif|webp|svg|gif)$/i.test(url)) continue
  const source = fs.readFileSync('dist/' + file)
  const gif = /^\/webp\/[a-f0-9]{64}\.gif$/.test(url)
  const svg = /\.svg$/i.test(url)
  const row = { url, bytes: source.length, svg }
  inventory.push(row)
  if (svg && !source.includes('base64,')) { row.skip = 'vector'; continue }
  const encoded = svg && source.toString().trim().match(raster)
  if (svg && !encoded) { row.skip = 'non-standard SVG'; continue }
  const bytes = encoded ? Buffer.from(encoded[1], 'base64') : source
  // Reject unexpected content types before passing bytes to the native codec.
  if (!gif && !(bytes.subarray(0,3).toString('hex') === 'ffd8ff' || bytes.subarray(0,8).toString('hex') === '89504e470d0a1a0a'
    || bytes.toString('ascii',8,12) === 'WEBP' || bytes.toString('ascii',4,12) === 'ftypavif')) {
    row.skip = 'other format'; continue
  }
  const input = sharp(bytes, { animated: gif, limitInputPixels: 36000000 })
  const info = await input.metadata().catch(() => null)
  if (!info || (!gif && (info.pages || 1) > 1) || info.orientation > 1 || !['jpeg','png','webp','heif','gif'].includes(info.format)) {
    row.skip = 'animation or unsupported'; continue
  }
  const width = info.width, height = info.pageHeight || info.height
  Object.assign(row, { width, height, payload: bytes.length, format: info.format })
  const variants = []
  if (source.length >= 12000) {
    for (const w of [360, 720, 1200, width].filter(x => x === width || x < width * 0.88).filter((x,i,a) => a.indexOf(x) === i)) {
      // Never re-encode at native size. Reuse the exact embedded raster if smaller.
      const original = w === width
      if (original && !svg) continue
      let image = bytes
      if (gif) {
        image = await input.clone().resize(w).gif({keepDuplicateFrames:true,delay:info.delay,loop:info.loop}).toBuffer()
        const check = await sharp(image,{animated:true}).metadata()
        if (check.pages !== info.pages || check.loop !== info.loop || JSON.stringify(check.delay) !== JSON.stringify(info.delay)) throw Error('Animation changed: '+url)
        row.animation = {pages:info.pages,loop:info.loop,delay:info.delay}
      } else if (!original) image = await input.clone().resize(w).webp({quality:90, alphaQuality:100, effort:4}).toBuffer()
      if (image.length >= source.length * 0.94 || (!original && image.length >= bytes.length * 0.9)) continue
      const ext = gif ? 'gif' : original ? ({jpeg:'jpg',heif:'avif'})[info.format] || info.format : 'webp'
      const name = digest(image) + '.' + ext
      fs.writeFileSync('dist/responsive/' + name, image)
      variants.push([w, name, image.length])
    }
  }
  row.variants = variants
  manifest[url] = { digest: digest(source), width, height, variants }
}
fs.writeFileSync('dist/.variants.json', JSON.stringify(manifest))
console.log(JSON.stringify(inventory))
