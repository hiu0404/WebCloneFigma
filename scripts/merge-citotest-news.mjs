import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createNewsStore } from '../server/news.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')
const newsJsonPath = path.join(rootDir, 'server', 'data', 'news.json')
const readyJsonPath = path.join(rootDir, 'server', 'data', 'citotest-news-ready.json')

if (!fs.existsSync(readyJsonPath)) {
  console.error('File server/data/citotest-news-ready.json không tồn tại!')
  process.exit(1)
}

const readyArticles = JSON.parse(fs.readFileSync(readyJsonPath, 'utf-8'))
const store = createNewsStore(newsJsonPath)
const existing = store.list()
const existingIds = new Set(existing.map((item) => item.id))
const existingSlugs = new Set(existing.map((item) => item.slug))

let added = 0
let skipped = 0

for (const article of readyArticles) {
  if (existingIds.has(article.id) || existingSlugs.has(article.slug)) {
    console.log(`Bỏ qua (đã tồn tại): [${article.id}] ${article.title}`)
    skipped++
    continue
  }
  store.save(article)
  console.log(`Đã thêm: [${article.id}] ${article.title}`)
  added++
}

console.log(`\nHoàn tất! Đã thêm: ${added}, Bỏ qua: ${skipped}, Tổng số bài hiện có trong news.json: ${store.list().length}`)
