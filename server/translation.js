import fs from 'node:fs'
import { atomicText } from './catalog-storage.js'

const DEFAULT_ENDPOINT = 'https://api.mymemory.translated.net/get'
const MAX_SEGMENT_BYTES = 450

function splitText(text) {
  const segments = []
  let segment = ''
  for (const word of text.trim().match(/\S+\s*/gu) ?? []) {
    if (Buffer.byteLength(segment + word, 'utf8') <= MAX_SEGMENT_BYTES) {
      segment += word
      continue
    }
    if (segment.trim()) segments.push(segment.trim())
    segment = ''
    for (const character of word) {
      if (Buffer.byteLength(segment + character, 'utf8') > MAX_SEGMENT_BYTES) {
        if (segment.trim()) segments.push(segment.trim())
        segment = ''
      }
      segment += character
    }
  }
  if (segment.trim()) segments.push(segment.trim())
  return segments
}

function decodeEntities(value) {
  return value.replace(/&(#(?:x[0-9a-f]+|\d+)|amp|quot|apos|lt|gt);/gi, (entity, code) => {
    const named = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>' }
    if (named[code.toLowerCase()]) return named[code.toLowerCase()]
    if (code[0] !== '#') return entity
    const point = code[1]?.toLowerCase() === 'x' ? Number.parseInt(code.slice(2), 16) : Number.parseInt(code.slice(1), 10)
    return Number.isFinite(point) && point >= 0 && point <= 0x10ffff ? String.fromCodePoint(point) : entity
  })
}

export function createTranslationService({ cacheFile, fetchImpl = fetch, endpoint = DEFAULT_ENDPOINT, contactEmail = '' }) {
  const cache=new Map()
  let size=0
  let writable=true
  let active=0
  const waiting=[]
  function remember(source,value) {
    const length=Buffer.byteLength(JSON.stringify([source,value]))+1
    if (length>65536) return
    while (cache.size>=4000 || size+length>4*1024*1024) {
      const [key,entry]=cache.entries().next().value
      cache.delete(key)
      size-=entry.length
    }
    cache.set(source,{value,length})
    size+=length
  }
  try {
    if (fs.existsSync(cacheFile)) {
      if (fs.statSync(cacheFile).size>4*1024*1024) throw Error('Oversize cache')
      const saved=JSON.parse(fs.readFileSync(cacheFile,'utf8'))
      if (!saved || typeof saved!=='object' || Array.isArray(saved)) throw Error('Invalid cache')
      for (const [key,value] of Object.entries(saved)) {
        if (typeof value!=='string') throw Error('Invalid translation')
        remember(key,value)
      }
    }
  } catch { writable=false }
  const pending = new Map()
  let dirty = false

  async function translateSegment(text) {
    if (active>=6) {
      if (waiting.length>=120) throw Error('Translation queue full')
      await new Promise(resolve=>waiting.push(resolve))
    } else active++
    try { return await request(text) }
    finally {
      if (waiting.length) waiting.shift()()
      else active--
    }
  }

  async function request(text) {
    const url = new URL(endpoint)
    url.searchParams.set('q', text)
    url.searchParams.set('langpair', 'vi|en')
    if (contactEmail) url.searchParams.set('de', contactEmail)
    const response = await fetchImpl(url, { signal: AbortSignal.timeout(12000) })
    if (!response.ok) throw new Error(`Translation provider returned ${response.status}`)
    const payload = await response.json()
    const translated = payload?.responseData?.translatedText
    if (payload?.responseStatus !== 200 || typeof translated !== 'string' || !translated.trim()) {
      throw new Error('Translation provider did not return a translation')
    }
    return decodeEntities(translated.trim())
  }

  async function translate(text) {
    const source = text.trim()
    if (!source) return ''
    if (cache.has(source)) return cache.get(source).value
    if (pending.has(source)) return pending.get(source)
    const request = (async () => {
      const parts = splitText(source)
      const translated = (await Promise.all(parts.map(translateSegment))).join(' ')
      remember(source, translated)
      dirty = true
      return translated
    })()
    pending.set(source, request)
    try { return await request } finally { pending.delete(source) }
  }

  function save() {
    if (!dirty || !writable) return
    atomicText(cacheFile,JSON.stringify(Object.fromEntries([...cache].map(([key,entry])=>[key,entry.value]))))
    dirty = false
  }

  return { translate, save }
}
