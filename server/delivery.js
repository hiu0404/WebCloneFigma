import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { brotliCompressSync, constants, gzipSync } from 'node:zlib'

const compress = (body, codec) => codec === 'br'
  ? brotliCompressSync(body, { params: { [constants.BROTLI_PARAM_QUALITY]: 4 } })
  : gzipSync(body, { level: 5 })

// Only the public catalogue. Exclude authenticated APIs, submissions, streaming and ranges.
export function delivery(dist) {
  const assets = new Map()
  return (req, res, next) => {
    if (!['HEAD','GET'].includes(req.method) || req.headers.range) return next()
    const asset = /^\/assets\/[\w.-]+-[\w-]{8,}\.(js|css)$/.exec(req.path)
    const api = /^\/api\/(products|brands|news|microscopes|forensic-products|picc-products|categories)$/.test(req.path)
    if (!asset && !api) return next()
    if (api && (req.headers.authorization || req.headers.cookie)) return next()
    if (!asset) {
      const send = res.send
      res.send = function (body) {
        if (res.statusCode === 200 && typeof body === 'string' && res.get('Content-Type')?.startsWith('application/json')) {
          body = encode(req, res, body)
        }
        return send.call(this, body)
      }
      return next()
    }
    res.vary('Accept-Encoding')
    const codec = encoding(req)
    if (!codec) return next()
    const key = codec + req.path
    if (!assets.has(key)) {
      const file = path.join(dist, req.path)
      if (!fs.existsSync(file)) return next()
      assets.set(key, compress(fs.readFileSync(file), codec))
    }
    res.set('Content-Encoding', codec).set('Cache-Control','public, max-age=31536000, immutable')
    res.type(asset[1] === 'js' ? 'text/javascript; charset=utf-8' : 'text/css; charset=utf-8')
    return res.send(assets.get(key))
  }
}
function encoding(req) {
  if (!req.headers['accept-encoding']) return null
  const codec = req.acceptsEncodings('br', 'gzip', 'identity')
  return ['br','gzip'].includes(codec) ? codec : null
}
export function encode(req,res,body) {
  res.vary('Accept-Encoding')
  const codec = encoding(req)
  if (codec && !req.headers.range && body.length >= 1024 && !res.hasHeader('Content-Encoding')) {
    res.set('Content-Encoding',codec)
    return compress(body,codec)
  }
  return body
}

function routeName(url) {
  if (url === '/') return 'HomePage'
  if (url.startsWith('/san-pham/')) return 'ProductDetailPage'
  if (url === '/tin-tuc') return 'NewsPage'
  if (url.startsWith('/tin-tuc/')) return 'NewsDetailPage'
  if (/^\/kinh-hien-vi(\/|$)/.test(url)) return 'MicroscopePage'
  if (/^\/(giai-phau-benh|giam-dinh-vi-the-phap-y)(\/|$)/.test(url)) return 'EquipmentCatalogPage'
}

export function presentation(dist,uploads) {
  const json = name => fs.existsSync(path.join(dist,name)) ? JSON.parse(fs.readFileSync(path.join(dist,name))) : {}
  const chunks = json('.vite/manifest.json')
  const media = []
  for (const [url,item] of Object.entries(json('.variants.json'))) {
    const upload = url.startsWith('/uploads/')
    const file = upload ? path.join(uploads,url.slice(9)) : path.join(dist,url)
    if (!fs.existsSync(file)) continue
    if (upload && createHash('sha256').update(fs.readFileSync(file)).digest('hex') !== item.digest) continue
    const variants = item.variants.filter(([,name]) => fs.existsSync(path.join(dist,'responsive',name)))
    const sources = variants.map(([w,name]) => '/responsive/'+name+' '+w+'w')
    if (sources.length && variants.at(-1)[0] !== item.width && !/[\s,]/.test(url)) sources.push(url+' '+item.width+'w')
    media.push([url,[item.width,item.height,sources.join(', ')], upload && file,fs.statSync(file).mtimeMs])
  }
  return (html,url) => {
    if (url.startsWith('/admin')) return html
    const route = routeName(url)
    const seen = new Set()
    let hints = ''
    function visit(key) {
      const chunk = chunks[key]
      if (!chunk || seen.has(key)) return
      seen.add(key)
      for (const f of [chunk.file,...(chunk.css || [])]) {
        if (!html.includes('"/'+f+'"') && !hints.includes('"/'+f+'"'))
          hints += '<link rel="'+(f.endsWith('.css')?'stylesheet':'modulepreload')+'" crossorigin href="/'+f+'">'
      }
      for (const dep of chunk.imports || []) visit(dep)
    }
    if (route) visit('src/pages/'+route+'.tsx')
    if (['HomePage','EquipmentCatalogPage','MicroscopePage'].includes(route))
      hints += '<link rel="preload" as="image" href="/assetsFull/dna-1920.webp" imagesrcset="/assetsFull/dna-800.webp 800w, /assetsFull/dna-1920.webp 1920w" imagesizes="(max-width: 600px) and (max-resolution: 1.5dppx) 100vw, 1920px" fetchpriority="high">'
    const map = Object.create(null)
    for (const [src,entry,file,time] of media) {
      if (!src.startsWith('/assetsFull/') && !html.includes(src)) continue
      if (file && fs.statSync(file,{throwIfNoEntry:false})?.mtimeMs !== time) continue
      map[src] = entry
    }
    let first = true
    html = html.replace(/<img\b[^>]*>/gi, tag => {
      const src = tag.match(/\bsrc="([^"]+)"/)?.[1]
      const item = map[src]
      const priority = /fetchpriority="high"/i.test(tag) || (first && ['NewsPage','NewsDetailPage'].includes(route))
      first = false
      if (priority) tag = tag.replace('loading="lazy"','loading="eager"')
      let attrs = priority && !tag.includes('fetchpriority') ? ' fetchpriority="high"' : ''
      if (!priority && !tag.includes('loading=')) attrs += ' loading="lazy"'
      if (item) {
        const [w,h,set] = item
        if (!/\s(width|height)=/.test(tag)) attrs += ' width="'+w+'" height="'+h+'"'
        const sizes = route === 'ProductDetailPage' && priority ? '(max-width: 640px) 94vw, 540px'
          : route === 'NewsDetailPage' ? '(max-width: 900px) 94vw, 860px' : '(max-width: 600px) 92vw, 360px'
        if (set && !tag.includes('srcset=') && /^[\w./, -]+$/.test(set)) attrs += ' srcset="'+set+'" sizes="'+sizes+'"'
      }
      // Mark only the inserted attributes so the revision audit can compare the original HTML.
      return attrs ? '<img'+attrs+' data-ecolink-image-hints=""'+tag.slice(4) : tag
    })
    return html.replace('</head>', () => hints+'<script type="application/json" id="responsive-images">'+JSON.stringify(map).replace(/</g,'\\u003c')+'</script></head>')
  }
}
