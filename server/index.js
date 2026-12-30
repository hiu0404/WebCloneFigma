import { placementPlan, updatePlacement } from './placements.js'
import { catalogLookups } from '../src/data/catalogLookup.js'
import { cmsCategoryPath, cmsEquipmentSlug, publicCategoryPath } from '../src/lib/publicCategoryPaths.js'
import { publicLink, publicProductSlug } from '../src/lib/publicLinks.js'
import { delivery, encode, presentation } from './delivery.js'
import { sitemapProductImages } from './image-sitemap.js'
import { publicProductDisplay } from './public-product-display.js'
import { sharingImage, breadcrumbSchema, vitroPath, vitroTrail, vitroDossier } from '../src/lib/publicSeo.js'
import { pathologyOnly, histologyOnly, histologyDescription, histologyFilterUrl, histologyIntro, histologyLabel, histologyNote, histologyPath, histologyTitle, visibleEquipment } from '../src/data/forensicHistology.js'
import { validateGuide } from './guide-editor.js'
import { publicLastmod, revisionStore, revise, fingerprint, validTime, digest } from './public-revisions.js'
import { withDocumentDefaults } from './catalog-document-defaults.js'
import { resolveBuyingGuide, buyingGuides } from '../src/data/category-buying-guides.js'
import { correctPublicCatalog } from './phase4-catalog.js'
import { createPublicImages, withCatalogAdditions } from './catalog-additions.js'
import { scopeList, scopeSeo, scopeModel } from '../src/lib/microscopeCatalog.js'
import { scopeNavigation, applicationGroups, comparisonScope, reviewedScope } from './leica.js'
import { editorialFields, articleRelations, productRelations, collectionSchema } from './editorial.js'
import cors from 'cors'
import crypto from 'node:crypto'
import express from 'express'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import multer from 'multer'
import { createContactMessageStore, validateContactMessage } from './contact-messages.js'
import { createNewsStore, NewsError } from './news.js'
import { legacyPublicRedirect, retiredPublicRoute } from './public-route-redirects.js'
import { filterNewsListing, installationNewsDescription, installationNewsHeading, newsListingHref } from '../src/lib/newsListing.js'
import { productProfile } from './product-profile.js'
import { featuredLinks, renderCategoryInitialHtml, renderNewsIndexInitialHtml, renderNewsInitialHtml, renderProductInitialHtml, renderStaticInitialHtml, resolvePublicCategorySeo } from './public-seo.js'
import { withVerifiedProductContent } from './verified-product-content.js'
import { createTranslationService } from './translation.js'
import { buildProductHeading, buildProductSeoDescription, buildProductSeoSchema, buildProductSeoTitle, productSeoImageUrls } from '../src/lib/productSeoSchema.js'
import { buildArticleSeoSchema } from '../src/lib/articleSeoSchema.js'
import { buildOrganizationSeoSchema, buildWebsiteSeoSchema } from '../src/lib/organizationSeoSchema.js'
import { normalizeProductFaqs } from '../src/lib/productFaqContent.js'
import {
  decryptString,
  encryptString,
  fingerprintTotpSecret,
  generateRecoveryCodes,
  generateTotpSecret,
  hashRecoveryCodes,
  normalizeRecoveryCode,
  verifyHash,
  verifyTotpCode,
} from './admin-security.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, '..')
const publicImages = createPublicImages(root)
const dataDir = path.join(root, 'server', 'data')
const dataExampleDir = path.join(root, 'server', 'data-example')
const uploadsDir = path.join(root, 'public', 'uploads')
const productUploadsDir = path.join(uploadsDir, 'products')
const productsFile = path.join(dataDir, 'products.json')
const categoriesFile = path.join(dataDir, 'categories.json')
const microscopeCategoriesFile = path.join(dataDir, 'microscope-categories.json')
const microscopesFile = path.join(dataDir, 'microscopes.json')
const forensicProductsFile = path.join(dataDir, 'forensic-products.json')
const piccProductsFile = path.join(dataDir, 'picc-products.json')
const brandsFile = path.join(dataDir, 'brands.json')
const newsFile = path.join(dataDir, 'news.json')
const adminAuthFile = path.join(dataDir, 'admin-auth.json')
const adminRateLimitFile = path.join(dataDir, 'admin-rate-limit.json')
const adminAuditLogFile = path.join(dataDir, 'admin-auth.log')
const contactMessagesFile = path.join(dataDir, 'contact-messages.json')
const distDir = path.join(root, 'dist')
const vitroAntibodyNamesFile = path.join(root, 'src', 'data', 'vitroAntibodyNames.json')
const pageDescriptions = JSON.parse(fs.readFileSync(new URL('../src/data/pageDescriptions.json', import.meta.url)))
const sitePoliciesFile = path.join(root, 'src', 'data', 'sitePolicies.json')

const runtimeJsonFiles = [
  'products.json',
  'categories.json',
  'microscope-categories.json',
  'microscopes.json',
  'forensic-products.json',
  'picc-products.json',
  'brands.json',
  'news.json',
]

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return
  const raw = fs.readFileSync(filePath, 'utf-8')
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eq = trimmed.indexOf('=')
    if (eq < 1) continue
    const key = trimmed.slice(0, eq).trim()
    let value = trimmed.slice(eq + 1).trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    if (!process.env[key]) process.env[key] = value
  }
}

function ensureRuntimeJsonFile(fileName) {
  const runtimeFile = path.join(dataDir, fileName)
  if (fs.existsSync(runtimeFile)) return

  const exampleFile = path.join(dataExampleDir, fileName)
  if (fs.existsSync(exampleFile)) {
    fs.copyFileSync(exampleFile, runtimeFile)
    return
  }

  fs.writeFileSync(runtimeFile, '[]\n', 'utf-8')
}

loadEnvFile(path.join(root, '.env.local'))
loadEnvFile(path.join(root, '.env'))

const configuredCorsOrigins = String(process.env.CORS_ORIGIN ?? '')
  .split(',')
  .map((item) => item.trim())
  .filter(Boolean)
const devCorsOriginPattern = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i

function corsOrigin(origin, cb) {
  if (!origin) return cb(null, true)
  if (configuredCorsOrigins.length > 0) return cb(null, configuredCorsOrigins.includes(origin))
  return cb(null, devCorsOriginPattern.test(origin))
}

const app = express()
app.set('trust proxy', 1)
app.use(cors({ origin: corsOrigin, credentials: true }))
if (process.env.NODE_ENV === 'production') app.use(delivery(distDir))
app.use(express.json({ limit: '2mb' }))
app.use('/api', (_req, res, next) => {
  res.set('X-Robots-Tag', 'noindex')
  next()
})

fs.mkdirSync(dataDir, { recursive: true })
fs.mkdirSync(uploadsDir, { recursive: true })
fs.mkdirSync(productUploadsDir, { recursive: true })
for (const fileName of runtimeJsonFiles) ensureRuntimeJsonFile(fileName)

const contactMessageStore = createContactMessageStore(contactMessagesFile)
const newsStore = createNewsStore(newsFile)
const translationService = createTranslationService({
  cacheFile: path.join(dataDir, 'translations-en.json'),
  contactEmail: process.env.TRANSLATION_CONTACT_EMAIL || '',
})
const translationRequests = new Map()
const contactSubmitTimes = new Map()
const CONTACT_RATE_WINDOW_MS = 15 * 60 * 1000
const CONTACT_RATE_LIMIT = 5

function recentContactSubmissions(ip) {
  const now = Date.now()
  if (contactSubmitTimes.size > 1000) {
    for (const [key, times] of contactSubmitTimes) {
      if (times.every((time) => now - time >= CONTACT_RATE_WINDOW_MS)) contactSubmitTimes.delete(key)
    }
  }
  return (contactSubmitTimes.get(ip) ?? []).filter((time) => now - time < CONTACT_RATE_WINDOW_MS)
}

const AUTH_COOKIE_NAME = 'admin_token'
const ADMIN_SECRET_ENCRYPTION_KEY = String(process.env.ADMIN_SECRET_ENCRYPTION_KEY ?? '').trim()
const ADMIN_JWT_SECRET = String(process.env.ADMIN_JWT_SECRET ?? '').trim()
const ADMIN_JWT_TTL_SECONDS = Math.min(
  Math.max(Number(process.env.ADMIN_JWT_TTL_SECONDS) || 12 * 60 * 60, 5 * 60),
  7 * 24 * 60 * 60,
)
const LOGIN_CHALLENGE_TTL_MS = 5 * 60 * 1000
const TOTP_RESET_TTL_MS = 10 * 60 * 1000
const LOGIN_MAX_FAILURES = Math.min(Math.max(Number(process.env.ADMIN_LOGIN_MAX_FAILURES) || 5, 3), 20)
const LOGIN_WINDOW_MS =
  Math.min(Math.max(Number(process.env.ADMIN_LOGIN_WINDOW_MINUTES) || 15, 1), 24 * 60) * 60 * 1000
const LOGIN_LOCK_MS = Math.min(Math.max(Number(process.env.ADMIN_LOGIN_LOCK_MINUTES) || 15, 1), 24 * 60) * 60 * 1000
const loginChallenges = new Map()

function adminAuthConfigured() {
  const record = readAdminAuthRecord()
  return Boolean(
    ADMIN_JWT_SECRET &&
      ADMIN_SECRET_ENCRYPTION_KEY &&
      record?.email &&
      record?.passwordHash &&
      record?.totp?.encryptedSecret,
  )
}

function base64UrlJson(value) {
  return Buffer.from(JSON.stringify(value)).toString('base64url')
}

function safeEqualString(a, b) {
  const left = Buffer.from(String(a))
  const right = Buffer.from(String(b))
  if (left.length !== right.length) return false
  return crypto.timingSafeEqual(left, right)
}

function signAdminToken(email) {
  const now = Math.floor(Date.now() / 1000)
  const payload = {
    sub: 'admin',
    email,
    iat: now,
    exp: now + ADMIN_JWT_TTL_SECONDS,
  }
  const data = `${base64UrlJson({ alg: 'HS256', typ: 'JWT' })}.${base64UrlJson(payload)}`
  const signature = crypto.createHmac('sha256', ADMIN_JWT_SECRET).update(data).digest('base64url')
  return { token: `${data}.${signature}`, payload }
}

function verifyAdminToken(token) {
  try {
    const parts = String(token ?? '').split('.')
    if (parts.length !== 3 || !ADMIN_JWT_SECRET) return null
    const record = readAdminAuthRecord()
    if (!record?.email) return null
    const data = `${parts[0]}.${parts[1]}`
    const expected = crypto.createHmac('sha256', ADMIN_JWT_SECRET).update(data).digest('base64url')
    if (!safeEqualString(expected, parts[2])) return null
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf-8'))
    const now = Math.floor(Date.now() / 1000)
    if (payload?.sub !== 'admin' || payload?.email !== record.email || Number(payload?.exp) <= now) return null
    return payload
  } catch {
    return null
  }
}

function parseCookies(req) {
  const header = req.headers.cookie
  const out = {}
  if (!header) return out
  for (const pair of header.split(';')) {
    const idx = pair.indexOf('=')
    if (idx < 0) continue
    const key = pair.slice(0, idx).trim()
    const value = pair.slice(idx + 1).trim()
    out[key] = decodeURIComponent(value)
  }
  return out
}

function shouldUseSecureCookie(req) {
  return process.env.ADMIN_COOKIE_SECURE === '1' || req.secure || req.get('x-forwarded-proto') === 'https'
}

function setAdminCookie(req, res, token, maxAgeSeconds) {
  const attrs = [
    `Max-Age=${maxAgeSeconds}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
  ]
  if (shouldUseSecureCookie(req)) attrs.push('Secure')
  res.setHeader('Set-Cookie', `${AUTH_COOKIE_NAME}=${encodeURIComponent(token)}; ${attrs.join('; ')}`)
}

function clearAdminCookie(req, res) {
  const attrs = ['Max-Age=0', 'Path=/', 'HttpOnly', 'SameSite=Strict']
  if (shouldUseSecureCookie(req)) attrs.push('Secure')
  res.setHeader('Set-Cookie', `${AUTH_COOKIE_NAME}=; ${attrs.join('; ')}`)
}

function readAdminSession(req) {
  const cookies = parseCookies(req)
  const payload = verifyAdminToken(cookies[AUTH_COOKIE_NAME])
  if (!payload) return null
  return { email: payload.email, expiresAt: Number(payload.exp) * 1000 }
}

function requireAdminApi(req, res, next) {
  if (!adminAuthConfigured()) return res.status(503).json({ error: 'Admin auth is not configured' })
  const session = readAdminSession(req)
  if (!session) return res.status(401).json({ error: 'Admin login required' })
  req.admin = session
  return next()
}

function readJsonFile(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'))
  } catch {
    return fallback
  }
}

function writeJsonFileAtomic(filePath, value) {
  const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`
  fs.writeFileSync(tmp, `${JSON.stringify(value, null, 2)}\n`, 'utf-8')
  fs.renameSync(tmp, filePath)
}

function readAdminAuthRecord() {
  const record = readJsonFile(adminAuthFile, null)
  if (!record || typeof record !== 'object' || record.version !== 2) return null
  return record
}

function writeAdminAuthRecord(record) {
  writeJsonFileAtomic(adminAuthFile, { ...record, updatedAt: Date.now() })
}

function remainingRecoveryCodes(record) {
  return Array.isArray(record?.recoveryCodes)
    ? record.recoveryCodes.filter((item) => !item?.usedAt).length
    : 0
}

function decryptTotpSecret(record) {
  return decryptString(record.totp.encryptedSecret, ADMIN_SECRET_ENCRYPTION_KEY)
}

function totpSecretFingerprint(record) {
  try {
    const secret = decryptTotpSecret(record)
    return fingerprintTotpSecret(secret)
  } catch {
    return 'unavailable'
  }
}

function hashForLog(value) {
  return crypto
    .createHmac('sha256', ADMIN_JWT_SECRET || 'admin-auth-log')
    .update(String(value ?? ''))
    .digest('hex')
    .slice(0, 32)
}

function clientIp(req) {
  return req.ip || req.socket.remoteAddress || 'unknown'
}

function auditAdminAuth(req, event, outcome, fields = {}) {
  const entry = {
    ts: new Date().toISOString(),
    event,
    outcome,
    ipHash: req ? hashForLog(clientIp(req)) : 'system',
    userAgent: req ? String(req.get('user-agent') ?? '').slice(0, 240) : 'server',
    ...fields,
  }
  delete entry.password
  delete entry.code
  delete entry.secret
  try {
    fs.appendFileSync(adminAuditLogFile, `${JSON.stringify(entry)}\n`, 'utf-8')
  } catch {
    /* logging must not break auth flow */
  }
}

function readRateLimitState() {
  const state = readJsonFile(adminRateLimitFile, { items: {} })
  if (!state || typeof state !== 'object' || typeof state.items !== 'object') return { items: {} }
  return state
}

function writeRateLimitState(state) {
  writeJsonFileAtomic(adminRateLimitFile, state)
}

function loginAttemptKeys(req, email, record) {
  const keys = [`ip:${hashForLog(clientIp(req))}`]
  if (record?.email && String(email ?? '').trim().toLowerCase() === record.email) {
    keys.push(`account:${hashForLog(record.email)}`)
  }
  return keys
}

function getLock(keys) {
  const now = Date.now()
  const state = readRateLimitState()
  let changed = false
  for (const [key, item] of Object.entries(state.items)) {
    if (!item?.lockUntil || item.lockUntil <= now) {
      if (!item?.resetAt || item.resetAt <= now) {
        delete state.items[key]
        changed = true
      }
    }
  }

  let locked = null
  for (const key of keys) {
    const item = state.items[key]
    if (item?.lockUntil && item.lockUntil > now) {
      locked = item
      break
    }
  }
  if (changed) writeRateLimitState(state)
  return locked
}

function recordFailedLogin(keys) {
  const now = Date.now()
  const state = readRateLimitState()
  for (const key of keys) {
    const item = state.items[key] ?? { count: 0, resetAt: now + LOGIN_WINDOW_MS, lockUntil: 0 }
    if (item.resetAt <= now && (!item.lockUntil || item.lockUntil <= now)) {
      item.count = 0
      item.resetAt = now + LOGIN_WINDOW_MS
      item.lockUntil = 0
    }
    item.count += 1
    if (item.count >= LOGIN_MAX_FAILURES) item.lockUntil = now + LOGIN_LOCK_MS
    state.items[key] = item
  }
  writeRateLimitState(state)
}

function recordSuccessfulLogin(keys) {
  const state = readRateLimitState()
  for (const key of keys) delete state.items[key]
  writeRateLimitState(state)
}

function verifySecondFactor(record, code) {
  const raw = String(code ?? '').trim()
  const secret = decryptTotpSecret(record)
  if (verifyTotpCode(secret, raw)) {
    return { ok: true, type: 'totp', secretFingerprint: totpSecretFingerprint(record) }
  }

  const normalized = normalizeRecoveryCode(raw)
  if (normalized.length >= 8 && Array.isArray(record.recoveryCodes)) {
    for (const item of record.recoveryCodes) {
      if (item?.usedAt || !item?.hash) continue
      if (verifyHash(normalized, item.hash)) {
        item.usedAt = Date.now()
        return { ok: true, type: 'recovery_code', recoveryCodeId: item.id, secretFingerprint: totpSecretFingerprint(record) }
      }
    }
  }

  return { ok: false }
}

function verifyPendingTotpReset(record, code) {
  if (!record?.pendingTotpReset?.encryptedSecret) return false
  const secret = decryptString(record.pendingTotpReset.encryptedSecret, ADMIN_SECRET_ENCRYPTION_KEY)
  return verifyTotpCode(secret, code)
}

function totpSetupPayload(secret, expiresAt) {
  return {
    manualKey: secret,
    expiresAt,
  }
}

function cleanupChallenges() {
  const now = Date.now()
  for (const [id, item] of loginChallenges.entries()) {
    if (item.expiresAt <= now) loginChallenges.delete(id)
  }
}

function logAdminAuthStartup() {
  const record = readAdminAuthRecord()
  if (!record) {
    console.warn('Admin auth DB not found. Run npm run admin:setup or npm run admin:reset-account.')
    return
  }
  const fingerprint = totpSecretFingerprint(record)
  console.log(`Admin TOTP secret fingerprint: ${fingerprint}`)
  auditAdminAuth(null, 'totp_secret_loaded', fingerprint === 'unavailable' ? 'failure' : 'success', {
    source: 'server_start',
    emailHash: hashForLog(record.email),
    secretFingerprint: fingerprint,
    totpUpdatedAt: record.totp?.updatedAt ?? null,
  })
}

function readProducts() {
  try {
    const raw = fs.readFileSync(productsFile, 'utf-8')
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.map(withVerifiedProductContent) : []
  } catch {
    return []
  }
}

function writeProducts(list) {
  writeJsonFileAtomic(productsFile, list)
}

function normalizeBrands(list) {
  return (Array.isArray(list) ? list : [])
    .map((brand, index) => ({
      ...brand,
      id: String(brand.id || '').trim(),
      name: String(brand.name || '').trim(),
      country: String(brand.country || '').trim(),
      url: String(brand.url || '').trim(),
      description: String(brand.description || '').trim(),
      imageUrl: normalizeUploadRef(String(brand.imageUrl || '').trim()),
      featured: Boolean(brand.featured),
      status: brand.status === 'hidden' ? 'hidden' : 'active',
      sortOrder: normalizeDisplayOrder(brand.sortOrder) ?? index + 1,
    }))
    .filter((brand) => brand.id && brand.name)
    .sort(compareDisplayOrder)
}

function readBrands() {
  return normalizeBrands(readJsonFile(brandsFile, []))
}

function writeBrands(list) {
  writeJsonFileAtomic(brandsFile, normalizeBrands(list))
}

const defaultMicroscopeCategories = [
  { id: 'light-microscopes', slug: 'light-microscopes', label: 'K\u00ednh hi\u1ec3n vi quang h\u1ecdc', sortOrder: 1, status: 'active' },
  { id: 'digital-microscopes', slug: 'digital-microscopes', label: 'K\u00ednh hi\u1ec3n vi k\u1ef9 thu\u1eadt s\u1ed1', sortOrder: 2, status: 'active' },
]

function normalizeMicroscopeCategory(category, index = 0) {
  const slug = String(category?.slug || category?.id || '').trim()
  const label = String(category?.label || category?.name || slug).trim()
  return {
    id: String(category?.id || slug).trim(),
    slug,
    label,
    parentSlug: category?.parentSlug === 'light-microscopes' && slug !== 'light-microscopes' ? 'light-microscopes' : undefined,
    sortOrder: Number.isFinite(Number(category?.sortOrder)) ? Number(category.sortOrder) : index + 1,
    status: category?.status === 'hidden' ? 'hidden' : 'active',
  }
}

function normalizeMicroscopeCategories(categories) {
  return (Array.isArray(categories) ? categories : [])
    .map(normalizeMicroscopeCategory)
    .filter((item) => item.id && item.slug && item.label)
    .sort(sortCategoryNodes)
}

function readMicroscopeCategories() {
  const parsed = readJsonFile(microscopeCategoriesFile, [])
  if (Array.isArray(parsed) && parsed.length > 0) return normalizeMicroscopeCategories(parsed)
  const seeded = normalizeMicroscopeCategories(defaultMicroscopeCategories)
  if (initializingCatalog) writeMicroscopeCategories(seeded)
  return seeded
}

function writeMicroscopeCategories(list) {
  writeJsonFileAtomic(microscopeCategoriesFile, normalizeMicroscopeCategories(list))
}

function readMicroscopes() {
  return readJsonFile(microscopesFile, [])
    .filter((item) => item && typeof item === 'object')
    .map(normalizeMicroscope)
    .filter((item) => item.id && item.name)
    .map(withVerifiedProductContent)
    .sort(compareDisplayOrder)
}

function writeMicroscopes(list) {
  writeJsonFileAtomic(microscopesFile, list.map(normalizeMicroscope).filter((item) => item.id && item.name))
}

function normalizeMicroscope(item) {
  const now = Date.now()
  return {
    ...item,
    id: String(item?.id || '').trim(),
    name: String(item?.name || '').trim(),
    model: String(item?.model || '').trim(),
    brand: String(item?.brand || '').trim() || undefined,
    categorySlug: String(item?.categorySlug || '').trim(),
    imageUrl: normalizeUploadRef(String(item?.imageUrl || '').trim()) || undefined,
    imageUrls: Array.isArray(item?.imageUrls) ? item.imageUrls.map((url) => normalizeUploadRef(String(url || '').trim())).filter(Boolean) : undefined,
    installationPhotos: normalizeInstallationPhotos(item?.installationPhotos),
    highlights: normalizeProductHighlights(item?.highlights),
    editorial: editorialFields(item?.editorial),
    faqs: normalizeProductFaqs(item?.faqs),
    shortDescription: String(item?.shortDescription || '').trim(),
    description: String(item?.description || '').trim() || undefined,
    specs: String(item?.specs || '').trim() || undefined,
    pdfUrl: normalizeUploadRef(String(item?.pdfUrl || '').trim()) || undefined,
    manufacturerUrl: normalizeManufacturerUrl(item?.manufacturerUrl),
    youtubeUrl: String(item?.youtubeUrl || '').trim() || undefined,
    slug: String(item?.slug || '').trim() || undefined,
    seoTitle: String(item?.seoTitle || '').trim() || undefined,
    seoName: String(item?.seoName || '').trim() || undefined,
    seoDescription: String(item?.seoDescription || '').trim() || undefined,
    legacySlugs: Array.isArray(item?.legacySlugs) ? item.legacySlugs.filter((value) => typeof value === 'string') : undefined,
    status: item?.status === 'hidden' ? 'hidden' : 'active',
    sortOrder: normalizeDisplayOrder(item?.sortOrder),
    createdAt: Number(item?.createdAt) || now,
    updatedAt: Number(item?.updatedAt) || now,
  }
}

function readForensicProducts() {
  return readJsonFile(forensicProductsFile, [])
    .filter((item) => item && typeof item === 'object')
    .map(normalizeForensicProduct)
    .filter((item) => item.id && item.name)
    .map(withVerifiedProductContent)
    .sort(compareDisplayOrder)
}

function writeForensicProducts(list) {
  writeJsonFileAtomic(forensicProductsFile, list.map(normalizeForensicProduct).filter((item) => item.id && item.name))
}

function normalizeForensicProduct(item) {
  const now = Date.now()
  return {
    id: String(item?.id || '').trim(),
    name: String(item?.name || '').trim(),
    model: String(item?.model || '').trim(),
    categorySlug: String(item?.categorySlug || '').trim(),
    imageUrl: normalizeUploadRef(String(item?.imageUrl || '').trim()) || undefined,
    installationPhotos: normalizeInstallationPhotos(item?.installationPhotos),
    highlights: normalizeProductHighlights(item?.highlights),
    editorial: editorialFields(item?.editorial),
    faqs: normalizeProductFaqs(item?.faqs),
    shortDescription: String(item?.shortDescription || '').trim(),
    description: String(item?.description || '').trim() || undefined,
    brand: String(item?.brand || '').trim() || undefined,
    origin: String(item?.origin || '').trim() || undefined,
    manufacturerUrl: normalizeManufacturerUrl(item?.manufacturerUrl),
    pdfUrl: String(item?.pdfUrl || '').trim() || undefined,
    slug: String(item?.slug || '').trim() || undefined,
    seoTitle: String(item?.seoTitle || '').trim() || undefined,
    seoName: String(item?.seoName || '').trim() || undefined,
    seoDescription: String(item?.seoDescription || '').trim() || undefined,
    legacySlugs: Array.isArray(item?.legacySlugs) ? item.legacySlugs.filter((value) => typeof value === 'string') : undefined,
    specs: String(item?.specs || '').trim() || undefined,
    status: item?.status === 'hidden' ? 'hidden' : 'active',
    sortOrder: normalizeDisplayOrder(item?.sortOrder),
    createdAt: Number(item?.createdAt) || now,
    updatedAt: Number(item?.updatedAt) || now,
  }
}

function readPiccProducts() {
  return readJsonFile(piccProductsFile, [])
    .filter((item) => item && typeof item === 'object')
    .map(normalizePiccProduct)
    .filter((item) => item.id && item.name)
    .map(withVerifiedProductContent)
    .sort(compareDisplayOrder)
}

function writePiccProducts(list) {
  writeJsonFileAtomic(piccProductsFile, list.map(normalizePiccProduct).filter((item) => item.id && item.name))
}

function normalizePiccProduct(item) {
  const now = Date.now()
  return {
    id: String(item?.id || '').trim(),
    name: String(item?.name || '').trim(),
    model: String(item?.model || '').trim(),
    categorySlug: String(item?.categorySlug || '').trim(),
    imageUrl: normalizeUploadRef(String(item?.imageUrl || '').trim()) || undefined,
    installationPhotos: normalizeInstallationPhotos(item?.installationPhotos),
    highlights: normalizeProductHighlights(item?.highlights),
    editorial: editorialFields(item?.editorial),
    faqs: normalizeProductFaqs(item?.faqs),
    shortDescription: String(item?.shortDescription || '').trim(),
    description: String(item?.description || '').trim() || undefined,
    brand: String(item?.brand || '').trim() || undefined,
    origin: String(item?.origin || '').trim() || undefined,
    manufacturerUrl: normalizeManufacturerUrl(item?.manufacturerUrl),
    pdfUrl: String(item?.pdfUrl || '').trim() || undefined,
    slug: String(item?.slug || '').trim() || undefined,
    seoTitle: String(item?.seoTitle || '').trim() || undefined,
    seoName: String(item?.seoName || '').trim() || undefined,
    seoDescription: String(item?.seoDescription || '').trim() || undefined,
    legacySlugs: Array.isArray(item?.legacySlugs) ? item.legacySlugs.filter((value) => typeof value === 'string') : undefined,
    specs: String(item?.specs || '').trim() || undefined,
    status: item?.status === 'hidden' ? 'hidden' : 'active',
    sortOrder: normalizeDisplayOrder(item?.sortOrder),
    createdAt: Number(item?.createdAt) || now,
    updatedAt: Number(item?.updatedAt) || now,
  }
}

const defaultCategories = [
  {
    id: 'equipment', slug: 'equipment', label: 'S\u1ea3n ph\u1ea9m thi\u1ebft b\u1ecb', sortOrder: 1, status: 'active',
    children: [
      { id: 'trimmingtech', slug: 'trimmingtech', label: 'B\u00e0n ph\u1eabu t\u00edch b\u1ec7nh ph\u1ea9m', sortOrder: 1, status: 'active' },
      { id: 'tissue-processing', slug: 'tissue-processing', label: 'M\u00e1y x\u1eed l\u00fd m\u00f4 b\u1ec7nh ph\u1ea9m', sortOrder: 2, status: 'active' },
      { id: 'casting', slug: 'casting', label: 'M\u00e1y \u0111\u00fac m\u00f4 b\u1ec7nh ph\u1ea9m', sortOrder: 3, status: 'active' },
      { id: 'cutting-machine', slug: 'cutting-machine', label: 'M\u00e1y c\u1eaft b\u1ec7nh ph\u1ea9m', sortOrder: 4, status: 'active' },
      { id: 'tissue-tension', slug: 'tissue-tension', label: 'B\u1ec3 c\u0103ng m\u00f4', sortOrder: 5, status: 'active' },
      { id: 'drying-table', slug: 'drying-table', label: 'B\u00e0n s\u1ea5y ti\u00eau b\u1ea3n', sortOrder: 6, status: 'active' },
      { id: 'dyeing-machine', slug: 'dyeing-machine', label: 'M\u00e1y nhu\u1ed9m ti\u00eau b\u1ea3n HE', sortOrder: 7, status: 'active' },
      { id: 'immunohistochemistry', slug: 'immunohistochemistry', label: 'M\u00e1y nhu\u1ed9m h\u00f3a m\u00f4 mi\u1ec5n d\u1ecbch', sortOrder: 8, status: 'active' },
      { id: 'laminating-machine', slug: 'laminating-machine', label: 'M\u00e1y d\u00e1n lamen t\u1ef1 \u0111\u1ed9ng', sortOrder: 9, status: 'active' },
      { id: 'scaning', slug: 'scaning', label: 'M\u00e1y qu\u00e9t ti\u00eau b\u1ea3n k\u1ef9 thu\u1eadt s\u1ed1', sortOrder: 10, status: 'active' },
      { id: 'laser-cassette', slug: 'laser-cassette', label: 'M\u00e1y in m\u00e3 v\u1ea1ch cassette', sortOrder: 11, status: 'active' },
    ],
  },
  {
    id: 'consumables',
    slug: 'consumables',
    label: 'V\u1eadt t\u01b0 ti\u00eau hao',
    sortOrder: 2,
    status: 'active',
    children: [
      { id: 'lam-kinh', slug: 'lam-kinh', label: 'Lam k\u00ednh', sortOrder: 1, status: 'active' },
      { id: 'lamen-phu-tieu-ban', slug: 'lamen-phu-tieu-ban', label: 'Lamen ph\u1ee7 ti\u00eau b\u1ea3n', sortOrder: 2, status: 'active' },
      { id: 'cassette', slug: 'cassette', label: 'Cassette', sortOrder: 3, status: 'active' },
      { id: 'luoi-dao-cat-benh-pham', slug: 'luoi-dao-cat-benh-pham', label: 'L\u01b0\u1ee1i dao c\u1eaft b\u1ec7nh ph\u1ea9m', sortOrder: 4, status: 'active' },
      { id: 'nen-hat-tinh-khiet', slug: 'nen-hat-tinh-khiet', label: 'N\u1ebfn h\u1ea1t tinh khi\u1ebft', sortOrder: 5, status: 'active' },
      { id: 'khuon-duc-inox', slug: 'khuon-duc-inox', label: 'Khu\u00f4n \u0111\u00fac inox', sortOrder: 6, status: 'active' },
    ],
  },
  {
    id: 'chemicals',
    slug: 'chemicals',
    label: 'H\u00f3a ch\u1ea5t',
    sortOrder: 3,
    status: 'active',
    children: [
      { id: 'nhuom-thuong-quy', slug: 'nhuom-thuong-quy', label: 'Nhu\u1ed9m th\u01b0\u1eddng quy', sortOrder: 1, status: 'active' },
      { id: 'nhuom-hoa-mo-mien-dich', slug: 'nhuom-hoa-mo-mien-dich', label: 'Nhu\u1ed9m h\u00f3a m\u00f4 mi\u1ec5n d\u1ecbch', sortOrder: 2, status: 'active' },
      { id: 'nhuom-dac-biet', slug: 'nhuom-dac-biet', label: 'Nhu\u1ed9m \u0111\u1eb7c bi\u1ec7t', sortOrder: 3, status: 'active' },
    ],
  },
  {
    id: 'antibodies',
    slug: 'antibodies',
    label: 'Kh\u00e1ng th\u1ec3',
    sortOrder: 4,
    status: 'active',
    children: [
      { id: 'khang-the-vitro', slug: 'khang-the-vitro', label: 'Kh\u00e1ng th\u1ec3 Vitro', sortOrder: 1, status: 'active' },
      { id: 'quartett', slug: 'quartett', label: 'Quartett', sortOrder: 2, status: 'active' },
    ],
  },
  {
    id: 'forensic-science',
    slug: 'forensic-science',
    label: 'Gi\u00e1m \u0111\u1ecbnh, khoa h\u1ecdc, k\u1ef9 thu\u1eadt, h\u00ecnh s\u1ef1',
    sortOrder: 5,
    status: 'active',
    children: [
      {
        id: 'giam-dinh-truyen-thong-co-hoc-sung-dan',
        slug: 'giam-dinh-truyen-thong-co-hoc-sung-dan',
        label: 'Truy\u1ec1n th\u1ed1ng, c\u01a1 h\u1ecdc, s\u00fang \u0111\u1ea1n',
        sortOrder: 1,
        status: 'active',
      },
      {
        id: 'giam-dinh-tai-lieu-chu-viet-tien-tem',
        slug: 'giam-dinh-tai-lieu-chu-viet-tien-tem',
        label: 'T\u00e0i li\u1ec7u, ch\u1eef vi\u1ebft, ti\u1ec1n, tem',
        sortOrder: 2,
        status: 'active',
      },
      { id: 'giam-dinh-sinh-hoc', slug: 'giam-dinh-sinh-hoc', label: 'Sinh h\u1ecdc', sortOrder: 3, status: 'active' },
      { id: 'giam-dinh-adn', slug: 'giam-dinh-adn', label: 'ADN', sortOrder: 4, status: 'active' },
      { id: 'kinh-hien-vi-so-sanh-leica', slug: 'kinh-hien-vi-so-sanh-leica', label: 'K\u00ednh so s\u00e1nh Leica', description: 'K\u00ednh hi\u1ec3n vi so s\u00e1nh Leica ph\u1ee5c v\u1ee5 \u0111\u1ed1i chi\u1ebfu d\u1ea5u v\u1ebft s\u00fang \u0111\u1ea1n v\u00e0 t\u00e0i li\u1ec7u trong gi\u00e1m \u0111\u1ecbnh h\u00ecnh s\u1ef1.', sortOrder: 5, status: 'active' },
      { id: 'kinh-hien-vi-giam-dinh-vi-the-leica', slug: 'kinh-hien-vi-giam-dinh-vi-the-leica', label: 'K\u00ednh Leica gi\u00e1m \u0111\u1ecbnh vi th\u1ec3', description: 'K\u00ednh hi\u1ec3n vi Leica DM2000 h\u1ed7 tr\u1ee3 quan s\u00e1t m\u1eabu sinh h\u1ecdc, t\u00f3c, s\u1ee3i v\u00e0 d\u1ea5u v\u1ebft vi th\u1ec3.', sortOrder: 6, status: 'active' },
    ],
  },
  {
    id: 'intensive-care',
    slug: 'intensive-care',
    label: 'Đường tiếp cận mạch máu',
    sortOrder: 6,
    status: 'active',
    children: [
      { id: 'duong-tiep-can-dong-mach', slug: 'duong-tiep-can-dong-mach', label: 'Đường tiếp cận động mạch', sortOrder: 1, status: 'active', children: [] },
      { id: 'duong-truyen-ngoai-vi', slug: 'duong-truyen-ngoai-vi', label: 'Đường truyền ngoại vi', sortOrder: 2, status: 'active', children: [] },
      { id: 'duong-truyen-trung-tam', slug: 'duong-truyen-trung-tam', label: 'Đường truyền trung tâm', sortOrder: 3, status: 'active', children: [] },
    ],
  },
]

function sortCategoryNodes(a, b) {
  return (Number(a.sortOrder) || 0) - (Number(b.sortOrder) || 0) || String(a.label).localeCompare(String(b.label), 'vi')
}

function normalizeCategories(categories) {
  return categories
    .map((item, index) => ({
      ...item,
      sortOrder: Number.isFinite(Number(item.sortOrder)) ? Number(item.sortOrder) : index + 1,
      status: item.status === 'hidden' ? 'hidden' : 'active',
      children: Array.isArray(item.children)
        ? item.children
            .map((child, childIndex) => ({
              ...child,
              sortOrder: Number.isFinite(Number(child.sortOrder)) ? Number(child.sortOrder) : childIndex + 1,
              status: child.status === 'hidden' ? 'hidden' : 'active',
              children: Array.isArray(child.children)
                ? child.children.map((nested, nestedIndex) => ({
                    ...nested,
                    sortOrder: Number.isFinite(Number(nested.sortOrder)) ? Number(nested.sortOrder) : nestedIndex + 1,
                    status: nested.status === 'hidden' ? 'hidden' : 'active',
                  })).sort(sortCategoryNodes)
                : [],
            }))
            .sort(sortCategoryNodes)
        : [],
    }))
    .sort(sortCategoryNodes)
}

function cloneCategories(categories) {
  return normalizeCategories(categories).map((item) => ({
    ...item,
    children: Array.isArray(item.children)
      ? item.children.map((child) => ({ ...child, children: child.children?.map((nested) => ({ ...nested })) ?? [] }))
      : [],
  }))
}

let initializingCatalog = false
function readCategories() {
  const parsed = readJsonFile(categoriesFile, [])
  if (Array.isArray(parsed) && parsed.length > 0) {
    const categories = cloneCategories(parsed)
    let changed = false
    const equipment = categories.find((item) => item.slug === 'equipment')
    const defaultEquipment = defaultCategories.find((item) => item.slug === 'equipment')
    if (equipment && defaultEquipment && !equipment.equipmentCategoriesInitialized) {
      if (equipment.children.length === 0) {
        equipment.children = defaultEquipment.children.map((child) => ({ ...child }))
      }
      equipment.equipmentCategoriesInitialized = true
      changed = true
    }
    const vascular = categories.find((item) => item.slug === 'intensive-care')
    if (vascular?.label === 'Hồi sức tích cực') {
      vascular.label = 'Đường tiếp cận mạch máu'
      changed = true
    }
    const forensic = categories.find((item) => item.slug === 'forensic-science')
    const defaultForensic = defaultCategories.find((item) => item.slug === 'forensic-science')
    if (forensic && defaultForensic && !forensic.forensicLeicaCategoriesInitialized) {
      for (const child of defaultForensic.children.filter((item) => item.slug.startsWith('kinh-hien-vi-'))) {
        if (!forensic.children.some((item) => item.slug === child.slug)) forensic.children.push({ ...child })
      }
      forensic.forensicLeicaCategoriesInitialized = true
      changed = true
    }
    for (const defaultCategory of defaultCategories) {
      if (!categories.some((item) => item.slug === defaultCategory.slug)) {
        categories.push({ ...defaultCategory, children: defaultCategory.children.map((child) => ({ ...child })) })
        changed = true
      }
    }
    if (changed && initializingCatalog) writeCategories(categories)
    return cloneCategories(categories)
  }
  const seeded = cloneCategories(defaultCategories)
  if (initializingCatalog) writeCategories(seeded)
  return seeded
}

function writeCategories(list) {
  writeJsonFileAtomic(categoriesFile, normalizeCategories(list))
}

function categorySlugExists(categories, slug, ignoreId) {
  return categories.some(
    (category) =>
      (category.slug === slug && category.id !== ignoreId) ||
      category.children.some((child) =>
        (child.slug === slug && child.id !== ignoreId)
        || child.children?.some((nested) => nested.slug === slug && nested.id !== ignoreId)),
  )
}

function findCategoryNode(categories, id) {
  for (const category of categories) {
    if (category.id === id) return { type: 'parent', category }
    const child = category.children.find((item) => item.id === id)
    if (child) return { type: 'child', parent: category, category: child }
    for (const child of category.children) {
      const nested = child.children?.find((item) => item.id === id)
      if (nested) return { type: 'grandchild', parent: category, group: child, category: nested }
    }
  }
  return null
}

function productUsesCategory(product, node, parentSlug) {
  const normalized = normalizeProductCategoryFields(product)
  if (node.type === 'parent') return normalized.parentCategorySlug === node.category.slug
  return normalized.parentCategorySlug === parentSlug && normalized.categorySlug === node.category.slug
}

function migrateProductsForCategoryChange({ oldParentSlug, newParentSlug, oldChildSlug, newChildSlug }) {
  const list = readProducts().map((item) => {
    const product = normalizeProductCategoryFields(item)
    if (oldChildSlug) {
      if (product.parentCategorySlug === oldParentSlug && product.categorySlug === oldChildSlug) {
        return normalizeProductCategoryFields({
          ...product,
          category: newParentSlug,
          parentCategorySlug: newParentSlug,
          categoryId: newChildSlug,
          categorySlug: newChildSlug,
          consumableGroup: newParentSlug === 'consumables' ? newChildSlug : product.consumableGroup,
          chemicalGroup: newParentSlug === 'chemicals' ? newChildSlug : product.chemicalGroup,
        })
      }
      return product
    }
    if (product.parentCategorySlug === oldParentSlug) {
      return normalizeProductCategoryFields({
        ...product,
        category: newParentSlug,
        parentCategorySlug: newParentSlug,
      })
    }
    return product
  })
  writeProducts(list)
}

/** Dev URLs like http://localhost:5175/uploads/x break on VPS; serve as /uploads/x for any host. */
function normalizeUploadRef(url) {
  if (typeof url !== 'string') return url
  if (!/^https?:\/\//i.test(url)) return url
  try {
    const u = new URL(url)
    if (
      u.pathname.startsWith('/uploads') &&
      (u.hostname === 'localhost' || u.hostname === '127.0.0.1' || u.hostname === '[::1]')
    ) {
      return `${u.pathname}${u.search || ''}`
    }
  } catch {
    /* ignore */
  }
  return url
}

function normalizeManufacturerUrl(value) {
  try {
    const url = new URL(String(value || '').trim())
    return url.protocol === 'https:' && url.hostname ? url.href : undefined
  } catch { return undefined }
}

function normalizeInstallationPhotos(value) {
  if (!Array.isArray(value)) return []
  return value.flatMap((item) => {
    if (!item || typeof item !== 'object') return []
    const url = normalizeUploadRef(String(item.url || '').trim())
    if (!url) return []
    const caption = String(item.caption || '').trim()
    return [{ url, ...(caption ? { caption } : {}) }]
  })
}

function normalizeProductHighlights(value) {
  if (!Array.isArray(value)) return []
  return value.filter((item) => typeof item === 'string').map((item) => item.trim()).filter(Boolean).slice(0, 4)
}

function normalizeProductImages(p) {
  if (!p || typeof p !== 'object') return p
  const next = { ...p }
  if (typeof next.imageUrl === 'string') next.imageUrl = normalizeUploadRef(next.imageUrl)
  if (Array.isArray(next.imageUrls)) next.imageUrls = next.imageUrls.map(normalizeUploadRef)
  if (Array.isArray(next.installationPhotos)) next.installationPhotos = normalizeInstallationPhotos(next.installationPhotos)
  next.highlights = normalizeProductHighlights(next.highlights)
  return next
}

function normalizeDisplayOrder(value) {
  const order = Number(value)
  return Number.isFinite(order) && order > 0 ? order : undefined
}

function compareDisplayOrder(a, b) {
  const left = normalizeDisplayOrder(a?.sortOrder)
  const right = normalizeDisplayOrder(b?.sortOrder)
  if (left != null && right != null && left !== right) return left - right
  if (left != null && right == null) return -1
  if (left == null && right != null) return 1
  return (Number(a?.createdAt) || Number(a?.updatedAt) || 0) - (Number(b?.createdAt) || Number(b?.updatedAt) || 0)
}

function normalizeProductCategoryFields(p) {
  if (!p || typeof p !== 'object') return p
  const parentCategorySlug = p.parentCategorySlug || p.category || 'equipment'
  const categorySlug =
    p.categorySlug ||
    p.categoryId ||
    (parentCategorySlug === 'consumables'
      ? p.consumableGroup
      : parentCategorySlug === 'chemicals'
        ? p.chemicalGroup
        : undefined)
  return {
    ...p,
    category: parentCategorySlug,
    parentCategorySlug,
    categoryId: p.categoryId || categorySlug,
    categorySlug,
    consumableGroup: parentCategorySlug === 'consumables' ? categorySlug : p.consumableGroup,
    chemicalGroup: parentCategorySlug === 'chemicals' ? categorySlug : p.chemicalGroup,
    status: p.status || 'active',
    featured: Boolean(p.featured),
    sortOrder: normalizeDisplayOrder(p.sortOrder),
  }
}

const SITE_URL = String(process.env.SITE_URL || 'https://eco-link.vn').replace(/\/$/, '')
const siteHostname = new URL(SITE_URL).hostname.toLowerCase()

app.use((req, res, next) => {
  if (process.env.NODE_ENV === 'production' && ['GET', 'HEAD'].includes(req.method)
      && req.hostname.toLowerCase() === `www.${siteHostname}`) {
    return res.redirect(301, `${SITE_URL}${req.originalUrl}`)
  }
  return next()
})

function makeSeoSlug(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[char])
}

function seoDescription(item) {
  return buildProductSeoDescription(item.title || item.name, item.shortDescription || item.description, item.seoDescription)
}

function fallbackSeoSlug(type, item) {
  return `${makeSeoSlug(reviewedScope(item)?.previousCard || item.title || item.name) || 'san-pham'}-${type}-${makeSeoSlug(item.id) || 'item'}`
}

function publicCatalogRecord(record) {
  return correctPublicCatalog(publicImages(withDocumentDefaults(withCatalogAdditions(record, { publicView: true }))),
    url => fs.existsSync(path.join(root, 'public', url)))
}

function seoProduct(type, record, categories = [], microscopeCategories = []) {
  const item = publicCatalogRecord(record)
  const name = String(item.title || item.name || '').trim()
  // Legacy records without a saved slug get a deterministic, collision-resistant URL.
  // This does not write to runtime product data.
  const storedSlug = String(item.slug || fallbackSeoSlug(type, item)).trim()
  const slug = publicProductSlug(storedSlug)
  const parentSlug = item.parentCategorySlug || item.category || (type === 'microscope' ? 'microscopes' : type === 'picc' ? 'intensive-care' : type === 'forensic' ? 'forensic-science' : 'equipment')
  const childSlug = item.categorySlug || ''
  const parent = categories.find((category) => category.slug === parentSlug)
  const directChild = parent?.children?.find((category) => category.slug === childSlug)
  const nestedParent = parent?.children?.find((category) => category.children?.some((nested) => nested.slug === childSlug))
  const child = directChild || nestedParent?.children?.find((category) => category.slug === childSlug)
  const microscopeCategory = type === 'microscope' ? microscopeCategories.find((category) => category.slug === childSlug) : null
  const microscopeParent = microscopeCategory?.parentSlug ? microscopeCategories.find((category) => category.slug === microscopeCategory.parentSlug) : null
  return {
    ...item,
    type,
    name,
    parentCategorySlug: parentSlug,
    slug,
    ...(storedSlug !== slug ? {legacySlugs: [...new Set([...(item.legacySlugs || []), storedSlug])]} : {}),
    seoName: String(item.seoName || '').trim() || undefined,
    seoTitle: buildProductSeoTitle(name, item.seoTitle, item.model || item.sku, item.brand, item.seoName),
    seoDescription: seoDescription(item),
    canonicalPath: `/san-pham/${encodeURIComponent(slug)}`,
    categoryLabel: microscopeCategory?.label || child?.label || parent?.label || (type === 'microscope' ? 'Kính hiển vi' : ''),
    parentCategoryLabel: parent?.label || (type === 'microscope' ? 'Kính hiển vi' : ''),
    categoryParentSlug: (microscopeParent || nestedParent)?.slug,
    categoryParentLabel: (microscopeParent || nestedParent)?.label,
  }
}

let renderingBatch
function allSeoProducts({ activeOnly = false } = {}) {
  if (renderingBatch?.products) return activeOnly ? renderingBatch.active : renderingBatch.products
  const categories = readCategories()
  const microscopeCategories = normalizeMicroscopeCategories(readJsonFile(microscopeCategoriesFile, []))
  const records = [
    ...readProducts().map((item) => seoProduct('product', normalizeProductCategoryFields(item), categories)),
    ...readMicroscopes().map((item) => seoProduct('microscope', item, categories, microscopeCategories)),
    ...readForensicProducts().map((item) => seoProduct('forensic', item, categories)),
    ...readPiccProducts().map((item) => seoProduct('picc', item, categories)),
  ]
  if (renderingBatch) { renderingBatch.products = records; renderingBatch.active = records.filter(p=>p.status==='active') }
  return activeOnly ? records.filter((item) => item.status === 'active') : records
}

function antibodyPanelPath(product) {
  if (product?.parentCategorySlug !== 'antibodies' || product.categorySlug !== 'khang-the-vitro') return ''
  const panelSlug = {
    'benh-ly-lympho': 'benh-ly-mo-lympho',
    'benh-ly-phoi-va-mang-phoi': 'benh-ly-phoi-mang-phoi',
  }[product.slug] || product.slug
  return Object.hasOwn(vitroPanelNames, panelSlug) ? `/khang-the/khang-the-vitro/${panelSlug}` : ''
}

function findSeoProductBySlug(slug, products = allSeoProducts()) {
  const exact = products.find(item => item.slug === slug) || products.find(item => item.legacySlugs?.includes(slug))
  if (exact) return exact
  // Keep fallback links valid if a stored slug is added later.
  const fallbackMatches = products.filter((item) => fallbackSeoSlug(item.type, item) === slug)
  if (fallbackMatches.length === 1) return fallbackMatches[0]
  // Earlier releases generated a title-only slug for unsaved legacy products.
  // Redirect it only when it identifies exactly one product.
  const legacyMatches = products.filter((item) => makeSeoSlug(reviewedScope(item)?.previousCard || item.name) === slug)
  return legacyMatches.length === 1 ? legacyMatches[0] : null
}

function canonicalRelatedProductUrl(article, products) {
  const raw = String(article.relatedProductUrl || '').trim()
  if (!raw) return ''
  try {
    const url = new URL(raw, SITE_URL)
    if (![SITE_URL, 'https://eco-link.vn'].includes(url.origin)) return url.protocol === 'https:' ? raw : ''
    const path = url.pathname.replace(/\/+$/, '')
    const match = path.match(/^\/san-pham\/([^/]+)$/)
    if (!match && path !== '/san-pham-chi-tiet') return publicLink(path)
    const product = match ? findSeoProductBySlug(decodeURIComponent(match[1]), products)
      : products.find(p=>p.id === url.searchParams.get('id'))
    return product?.status === 'active' ? antibodyPanelPath(product) || product.canonicalPath : ''
  } catch { return '' }
}

function publicCatalog() {
  if (renderingBatch?.catalog) return renderingBatch.catalog
  const all = allSeoProducts()
  const products = all.filter(p=>p.status === 'active' && !p.editorial?.noindex && !antibodyPanelPath(p))
  // During fingerprinting dates are excluded. Never feed a new timestamp back into the ledger.
  const state = renderingBatch ? null : revisions.read()
  const articles = newsStore.published().filter(article => !article.editorial?.noindex).map(article => ({
    ...publicImages(article), relatedProductUrl: canonicalRelatedProductUrl(article, all),
    publicModifiedAt: publicLastmod(state, 'article:' + article.id, '/tin-tuc/' + encodeURIComponent(article.slug)),
  }))
  if (renderingBatch) renderingBatch.catalog = {products,articles}
  return { products, articles }
}

function publicNewsArticle(article) {
  const { products, articles } = publicCatalog()
  const current = articles.find(a=>a.id === article.id) || publicImages(article)
  return { ...current, related: articleRelations(current, products, articles) }
}

function detailProfile(product, products) {
  return productProfile(publicCatalogItem(product), products)
}

function publicProductDetail(product) {
  const { products, articles } = publicCatalog()
  const visible = detailProfile(product, products)
  const detail = publicProductDisplay({ ...visible, related: productRelations(visible, products, articles) })
  return { ...detail, breadcrumbs: productSeoBreadcrumbs(detail) }
}

function publicCatalogItem(record) {
  const item = record.canonicalPath ? record : publicCatalogRecord(record)
  const faqs = normalizeProductFaqs(item.faqs).filter(f=>f.enabled)
  const suppressFaq = Boolean(item.editorial?.suppressFaq || (item.faqs?.length && !faqs.length))
  return { ...item, faqs, editorial: { ...item.editorial, suppressFaq } }
}

function catalogResponse(req, res, items) {
  res.set('Cache-Control', 'private, no-store')
  res.json(readAdminSession(req) ? items.map(item => withCatalogAdditions(item)) : items.filter(p=>p.status === 'active').map(publicCatalogItem))
}

app.get('/api/admin/editorial-options', requireAdminApi, (_req, res) => {
  const { products, articles } = publicCatalog()
  const options = items => items.map(item=>({id:item.id, title:item.name || item.title}))
  res.json({ products:options(products), articles:options(articles) })
})

function findSeoProductByLegacyId(id) {
  return readProducts().map((item) => seoProduct('product', normalizeProductCategoryFields(item), readCategories())).find((item) => item.id === id)
}

function listSlugForId(list, id) {
  return String(list.find((item) => item.id === id)?.slug || '').trim()
}

app.post('/api/admin/login/start', (req, res) => {
  if (!adminAuthConfigured()) {
    auditAdminAuth(req, 'login_failure', 'failure', { reason: 'auth_not_configured' })
    return res.status(503).json({ error: 'Admin auth is not configured. Run npm run admin:setup first.' })
  }

  const record = readAdminAuthRecord()
  const email = String(req.body?.email ?? '').trim().toLowerCase()
  const password = String(req.body?.password ?? '')
  if (!email || !password) return res.status(400).json({ error: 'Email and password are required' })

  const keys = loginAttemptKeys(req, email, record)
  const locked = getLock(keys)
  if (locked) {
    auditAdminAuth(req, 'login_failure', 'failure', { reason: 'rate_limited', emailHash: hashForLog(email) })
    return res.status(429).json({
      error: 'Too many failed logins. Please try again later.',
      retryAfterSeconds: Math.ceil((locked.lockUntil - Date.now()) / 1000),
    })
  }

  const passwordOk = verifyHash(password, record.passwordHash)
  const valid = email === record.email && passwordOk
  if (!valid) {
    recordFailedLogin(keys)
    auditAdminAuth(req, 'login_failure', 'failure', { reason: 'invalid_credentials', emailHash: hashForLog(email) })
    return res.status(401).json({ error: 'Invalid email or password' })
  }

  cleanupChallenges()
  const challengeId = crypto.randomBytes(32).toString('base64url')
  loginChallenges.set(challengeId, {
    email: record.email,
    attemptKeys: keys,
    expiresAt: Date.now() + LOGIN_CHALLENGE_TTL_MS,
    failures: 0,
    secretFingerprint: totpSecretFingerprint(record),
  })
  auditAdminAuth(req, 'login_challenge_issued', 'success', {
    emailHash: hashForLog(record.email),
    secretFingerprint: totpSecretFingerprint(record),
  })
  return res.json({ ok: true, challengeId, expiresInSeconds: Math.floor(LOGIN_CHALLENGE_TTL_MS / 1000) })
})

app.post('/api/admin/login/totp', (req, res) => {
  if (!adminAuthConfigured()) {
    auditAdminAuth(req, 'login_failure', 'failure', { reason: 'auth_not_configured' })
    return res.status(503).json({ error: 'Admin auth is not configured. Run npm run admin:setup first.' })
  }

  const record = readAdminAuthRecord()
  cleanupChallenges()
  const challengeId = String(req.body?.challengeId ?? '')
  const code = String(req.body?.code ?? '')
  const challenge = loginChallenges.get(challengeId)
  if (!challenge) {
    auditAdminAuth(req, 'login_failure', 'failure', { reason: 'expired_challenge' })
    return res.status(401).json({ error: 'Login challenge expired. Please sign in again.' })
  }

  const keys = challenge.attemptKeys ?? loginAttemptKeys(req, challenge.email, record)
  const locked = getLock(keys)
  if (locked) {
    loginChallenges.delete(challengeId)
    auditAdminAuth(req, 'login_failure', 'failure', { reason: 'rate_limited', emailHash: hashForLog(record.email) })
    return res.status(429).json({
      error: 'Too many failed logins. Please try again later.',
      retryAfterSeconds: Math.ceil((locked.lockUntil - Date.now()) / 1000),
    })
  }

  let secondFactor
  try {
    secondFactor = verifySecondFactor(record, code)
  } catch {
    auditAdminAuth(req, 'login_failure', 'failure', {
      reason: 'second_factor_unavailable',
      secretFingerprint: totpSecretFingerprint(record),
    })
    return res.status(500).json({ error: 'Second factor is unavailable' })
  }

  if (!secondFactor.ok) {
    challenge.failures += 1
    recordFailedLogin(keys)
    if (challenge.failures >= LOGIN_MAX_FAILURES) loginChallenges.delete(challengeId)
    auditAdminAuth(req, 'login_failure', 'failure', {
      reason: 'invalid_second_factor',
      emailHash: hashForLog(record.email),
      challengeSecretFingerprint: challenge.secretFingerprint ?? null,
      currentSecretFingerprint: totpSecretFingerprint(record),
    })
    return res.status(401).json({ error: 'Invalid authenticator or recovery code' })
  }

  if (secondFactor.type === 'recovery_code') writeAdminAuthRecord(record)
  recordSuccessfulLogin(keys)
  loginChallenges.delete(challengeId)
  const { token, payload } = signAdminToken(record.email)
  setAdminCookie(req, res, token, ADMIN_JWT_TTL_SECONDS)
  auditAdminAuth(req, 'login_success', 'success', {
    method: secondFactor.type,
    emailHash: hashForLog(record.email),
    secretFingerprint: secondFactor.secretFingerprint,
  })
  return res.json({
    ok: true,
    email: payload.email,
    expiresAt: payload.exp * 1000,
    recoveryCodesRemaining: remainingRecoveryCodes(record),
  })
})

app.get('/api/admin/me', (req, res) => {
  if (!adminAuthConfigured()) return res.status(503).json({ error: 'Admin auth is not configured' })
  const session = readAdminSession(req)
  if (!session) return res.status(401).json({ error: 'Admin login required' })
  return res.json({ ok: true, ...session })
})

app.post('/api/admin/logout', (req, res) => {
  const session = readAdminSession(req)
  const record = readAdminAuthRecord()
  clearAdminCookie(req, res)
  auditAdminAuth(req, 'logout', 'success', {
    ...(session ? { emailHash: hashForLog(session.email) } : {}),
    secretFingerprint: record ? totpSecretFingerprint(record) : null,
  })
  return res.json({ ok: true })
})

app.get('/api/admin/security', requireAdminApi, (req, res) => {
  const record = readAdminAuthRecord()
  const pending = record?.pendingTotpReset?.expiresAt > Date.now()
  return res.json({
    ok: true,
    email: record.email,
    jwtTtlSeconds: ADMIN_JWT_TTL_SECONDS,
    recoveryCodesRemaining: remainingRecoveryCodes(record),
    totpUpdatedAt: record.totp?.updatedAt ?? null,
    pendingTotpReset: Boolean(pending),
  })
})

app.post('/api/admin/totp/reset/start', requireAdminApi, (req, res) => {
  const record = readAdminAuthRecord()
  const now = Date.now()
  if (record.pendingTotpReset?.expiresAt > now) {
    auditAdminAuth(req, 'totp_reset_start', 'failure', { reason: 'pending_reset_exists' })
    return res.status(409).json({ error: 'A Google Authenticator reset is already pending. Confirm or cancel it first.' })
  }

  const secret = generateTotpSecret()
  const expiresAt = now + TOTP_RESET_TTL_MS
  record.pendingTotpReset = {
    encryptedSecret: encryptString(secret, ADMIN_SECRET_ENCRYPTION_KEY),
    createdAt: now,
    expiresAt,
    manualKeyIssuedAt: now,
  }
  writeAdminAuthRecord(record)
  auditAdminAuth(req, 'totp_reset_start', 'success', { emailHash: hashForLog(record.email) })
  auditAdminAuth(req, 'totp_secret_pending_reset_created', 'success', {
    emailHash: hashForLog(record.email),
    currentSecretFingerprint: totpSecretFingerprint(record),
    pendingSecretFingerprint: fingerprintTotpSecret(secret),
  })
  return res.json({ ok: true, ...totpSetupPayload(secret, expiresAt) })
})

app.post('/api/admin/totp/reset/confirm', requireAdminApi, (req, res) => {
  const record = readAdminAuthRecord()
  const now = Date.now()
  const keys = loginAttemptKeys(req, record.email, record)
  const locked = getLock(keys)
  if (locked) {
    auditAdminAuth(req, 'totp_reset_confirm', 'failure', { reason: 'rate_limited' })
    return res.status(429).json({
      error: 'Too many failed attempts. Please try again later.',
      retryAfterSeconds: Math.ceil((locked.lockUntil - now) / 1000),
    })
  }

  if (!record.pendingTotpReset?.encryptedSecret || record.pendingTotpReset.expiresAt <= now) {
    record.pendingTotpReset = null
    writeAdminAuthRecord(record)
    auditAdminAuth(req, 'totp_reset_confirm', 'failure', { reason: 'expired_or_missing_reset' })
    return res.status(400).json({ error: 'Google Authenticator reset expired. Start again.' })
  }

  if (!verifyPendingTotpReset(record, String(req.body?.code ?? ''))) {
    recordFailedLogin(keys)
    auditAdminAuth(req, 'totp_reset_confirm', 'failure', { reason: 'invalid_totp' })
    return res.status(401).json({ error: 'Invalid Google Authenticator code' })
  }

  const recoveryCodes = generateRecoveryCodes(10)
  const oldSecretFingerprint = totpSecretFingerprint(record)
  record.totp = {
    encryptedSecret: record.pendingTotpReset.encryptedSecret,
    updatedAt: now,
    lastResetAt: now,
  }
  record.recoveryCodes = hashRecoveryCodes(recoveryCodes)
  record.pendingTotpReset = null
  writeAdminAuthRecord(record)
  recordSuccessfulLogin(keys)
  auditAdminAuth(req, 'totp_reset_confirm', 'success', {
    emailHash: hashForLog(record.email),
    oldSecretFingerprint,
    newSecretFingerprint: totpSecretFingerprint(record),
  })
  return res.json({ ok: true, recoveryCodes, recoveryCodesRemaining: recoveryCodes.length })
})

app.post('/api/admin/totp/reset/cancel', requireAdminApi, (req, res) => {
  const record = readAdminAuthRecord()
  const secretFingerprint = totpSecretFingerprint(record)
  record.pendingTotpReset = null
  writeAdminAuthRecord(record)
  auditAdminAuth(req, 'totp_reset_cancel', 'success', {
    emailHash: hashForLog(record.email),
    secretFingerprint,
  })
  return res.json({ ok: true })
})

app.use('/uploads', express.static(uploadsDir, { maxAge: '1d' }))

app.post('/api/translate', async (req, res) => {
  const texts = req.body?.texts
  if (req.body?.target !== 'en' || !Array.isArray(texts) || texts.length > 30 ||
      texts.some((text) => typeof text !== 'string' || text.length > 4000) ||
      texts.reduce((length, text) => length + text.length, 0) > 12000) {
    return res.status(400).json({ error: 'Invalid translation request' })
  }
  const now = Date.now()
  const key = req.ip || 'unknown'
  const current = translationRequests.get(key)
  const count = current && now - current.startedAt < 60_000 ? current.count + 1 : 1
  translationRequests.set(key, { count, startedAt: current && now - current.startedAt < 60_000 ? current.startedAt : now })
  if (count > 60) return res.status(429).json({ error: 'Too many translation requests' })

  const unique = [...new Set(texts.map((text) => text.trim()).filter(Boolean))]
  try {
    const results = []
    for (let index = 0; index < unique.length; index += 3) {
      results.push(...await Promise.allSettled(unique.slice(index, index + 3).map((text) => translationService.translate(text))))
    }
    translationService.save()
    const translations = Object.fromEntries(results.flatMap((result, index) =>
      result.status === 'fulfilled' ? [[unique[index], result.value]] : []))
    return res.json({ translations, complete: results.every((result) => result.status === 'fulfilled') })
  } catch {
    return res.status(502).json({ error: 'Translation is temporarily unavailable' })
  }
})

app.post('/api/contact-messages', (req, res) => {
  // Hidden form field: acknowledge automated submissions without storing them.
  if (req.body?.website) return res.status(201).json({ ok: true })

  const result = validateContactMessage(req.body)
  if (result.error) return res.status(400).json({ error: result.error })

  const ip = req.ip || req.socket.remoteAddress || 'unknown'
  const recent = recentContactSubmissions(ip)
  if (recent.length >= CONTACT_RATE_LIMIT) {
    return res.status(429).json({ error: 'Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau.' })
  }

  try {
    contactMessageStore.add(result.value)
    contactSubmitTimes.set(ip, [...recent, Date.now()])
    return res.status(201).json({ ok: true })
  } catch (error) {
    console.error('Unable to save contact message:', error)
    return res.status(500).json({ error: 'Không thể lưu yêu cầu lúc này. Vui lòng thử lại sau.' })
  }
})

app.get('/api/admin/contact-messages/unread-count', requireAdminApi, (_req, res) => {
  res.set('Cache-Control', 'no-store')
  try {
    return res.json({ unread: contactMessageStore.unreadCount() })
  } catch (error) {
    console.error('Unable to count contact messages:', error)
    return res.status(500).json({ error: 'Không thể tải thông báo liên hệ.' })
  }
})

app.get('/api/admin/contact-messages', requireAdminApi, (_req, res) => {
  res.set('Cache-Control', 'no-store')
  try {
    return res.json(contactMessageStore.list())
  } catch (error) {
    console.error('Unable to read contact messages:', error)
    return res.status(500).json({ error: 'Không thể tải yêu cầu liên hệ.' })
  }
})

app.patch('/api/admin/contact-messages/:id/read', requireAdminApi, (req, res) => {
  res.set('Cache-Control', 'no-store')
  try {
    const message = contactMessageStore.markRead(req.params.id)
    if (!message) return res.status(404).json({ error: 'Không tìm thấy yêu cầu liên hệ.' })
    return res.json(message)
  } catch (error) {
    console.error('Unable to update contact message:', error)
    return res.status(500).json({ error: 'Không thể cập nhật yêu cầu liên hệ.' })
  }
})

app.get('/robots.txt', (_req, res) => {
  res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/admin\nDisallow: /api/contact-messages\nDisallow: /api/translate\nSitemap: ${SITE_URL}/sitemap.xml\n`)
})

const publicCategoryBases = {
  equipment: '/giai-phau-benh', consumables: '/vat-tu-tieu-hao', chemicals: '/hoa-chat',
  antibodies: '/khang-the', 'forensic-science': '/giam-dinh-hinh-su', 'intensive-care': '/hoi-suc-tich-cuc',
}
const publicCategorySubpagePattern = /^\/(?:giai-phau-benh|vat-tu-tieu-hao|hoa-chat|khang-the|giam-dinh-hinh-su|hoi-suc-tich-cuc|kinh-hien-vi)\//

const placementsFile = path.join(dataDir,'product-placements.json')
const sectorPaths = {...publicCategoryBases,microscopes:'/kinh-hien-vi',histology:histologyPath}
let cachedPlacements
function placementStamp() {
  return [placementsFile,productsFile,microscopesFile,forensicProductsFile,piccProductsFile,categoriesFile,microscopeCategoriesFile].map(file=>{
    const stat=fs.statSync(file,{throwIfNoEntry:false})
    return stat && [stat.ino,stat.size,stat.mtimeMs,stat.ctimeMs].join(':')
  }).join('|')
}

function currentPlacements() {
  const stamp=placementStamp()
  if (cachedPlacements?.stamp===stamp) return cachedPlacements.plan
  const saved=fs.existsSync(placementsFile) ? JSON.parse(fs.readFileSync(placementsFile,'utf8')) : undefined
  const plan=placementPlan(allSeoProducts().map(p=>({...p,href:antibodyPanelPath(p)||p.canonicalPath})),
    readCategories(),readMicroscopeCategories(),saved)
  cachedPlacements={stamp,plan}
  return plan
}

function publicPlacements() {
  if (renderingBatch?.views) return renderingBatch.views
  const views=fs.existsSync(placementsFile) ? currentPlacements().views : {}
  if (renderingBatch) renderingBatch.views=views
  return views
}

function placementSnapshot(views) {
  return Object.fromEntries(Object.entries(views).map(([key,v])=>[key,{cards:v.cards,groups:key==='microscopes'?[]:v.groups}]))
}

function additionalCards(pathName,filter) {
  const parts=cmsCategoryPath(pathName).split('/').filter(Boolean)
  const key=Object.keys(sectorPaths).find(k=>sectorPaths[k]==='/'+parts[0])
  const slug=filter || (parts.length===1?'all':parts.at(-1))
  return publicPlacements()[key]?.cards.filter(c=>c.slugs.includes(slug)) || []
}

function categoryApplications(path,filter) {
  if (filter) return []
  const key=Object.keys(sectorPaths).find(k=>sectorPaths[k]===path)
  return publicPlacements()[key]?.groups ?? (key==='microscopes'
    ? applicationGroups(scopeMembers(allSeoProducts({activeOnly:true}))) : [])
}

function withDigitalSetting(scopes) {
  const excluded=publicPlacements().microscopes?.excludeDigital
  return excluded ? scopes.map(p=>p.id===excluded?{...p,excludeDigital:true}:p) : scopes
}

function scopeMembers(active, slug='all') {
  return scopeList(withDigitalSetting(active.filter(p=>p.type==='microscope')),
    active.filter(p=>p.type==='forensic' && comparisonScope(p)),readMicroscopeCategories(),slug)
}

// Cache public counts only. Atomic admin saves replace the inode.
let cachedScopeMenu
function scopeMenuJson() {
  const key = placementStamp()
  if (cachedScopeMenu?.key!==key) {
    const {quick}=scopeNavigation(publicPlacements().microscopes?.groups ?? applicationGroups(scopeList(readMicroscopes(),
      readForensicProducts().filter(comparisonScope),readMicroscopeCategories())))
    cachedScopeMenu={key,json:JSON.stringify(quick).replace(/</g,'\\u003c')}
  }
  return cachedScopeMenu.json
}

function scopeMetadata(path, rows) {
  if (!/^\/kinh-hien-vi(?:\/|$)/.test(path)) return
  return scopeSeo(path,rows || publicProductLinksForPath(path))
}

function hasPublicCategoryProducts(pathName, activeProducts) {
  if (additionalCards(pathName).length) return true
  const parts = cmsCategoryPath(pathName).split('/').filter(Boolean)
  const categorySlug = parts.at(-1)
  if (parts[0] === 'kinh-hien-vi') {
    return scopeMembers(activeProducts,categorySlug).length>0
  }
  const parentSlug = Object.entries(publicCategoryBases).find(([, base]) => base === `/${parts[0]}`)?.[0]
  return activeProducts.some((product) => product.parentCategorySlug === parentSlug &&
    (product.categorySlug === categorySlug || product.categoryParentSlug === categorySlug))
}

function publicProductLinksForPath(pathName, filter) {
  const parts = cmsCategoryPath(pathName).split('/').filter(Boolean)
  const parentSlug = Object.entries(publicCategoryBases).find(([, base]) => base === `/${parts[0]}`)?.[0]
  const active = allSeoProducts({ activeOnly: true })
  const isScope = parts[0] === 'kinh-hien-vi'
  const products = isScope ? scopeMembers(active, parts.length===1 ? 'all' : parts.at(-1))
    : pathName === histologyPath
    ? visibleEquipment(active.filter(item => item.type === 'product'), readCategories())
      .filter(item => !pathologyOnly(item) && (!filter || item.categorySlug === filter))
    : active.filter(matchesGroup)
  function matchesGroup(product) {
    if (parts[0] === 'san-pham') return true
    if (!parentSlug || product.parentCategorySlug !== parentSlug) return false
    if (parentSlug === 'equipment' && histologyOnly(product)) return false
    return parts.length === 1 || product.categorySlug === parts.at(-1) ||
      (parts.length === 2 && product.categoryParentSlug === parts[1])
  }
  const links = new Map()
  for (const product of products) {
    const href = antibodyPanelPath(product) || product.canonicalPath
    if (!links.has(href)) links.set(href, {
      href, name: product.name, brand:product.brand, model: scopeModel(product), code: product.sku,
      note: pathName === histologyPath ? histologyNote(product) : undefined,
      chemical: product.category === 'chemicals', order: product.sortOrder,
      image: productSeoImageUrls({ imageUrl: product.imageUrl }, SITE_URL)[0],
      featured: product.type === 'product' && product.featured,
    })
  }
  for (const {href,name,model,image,brand} of additionalCards(pathName,filter)) {
    if (!links.has(href)) links.set(href,{href,name,model,image,brand})
  }
  if (isScope) return [...links.values()]
  return [...links.values()].sort((a,b)=>(a.order??Infinity)-(b.order??Infinity))
}

function publicCategoryLinksForPath(pathName) {
  const activeProducts = allSeoProducts({ activeOnly: true })
  if (pathName === histologyPath) {
    const parent = readCategories().find(item => item.slug === 'equipment' && item.status === 'active')
    return (parent?.children || []).filter(item => item.status === 'active')
      .map(item => ({ href: histologyFilterUrl(item.slug), name: item.label, slug: item.slug }))
  }
  if (pathName === '/san-pham') {
    const categories = readCategories().filter((item) => item.status === 'active')
    return [
      ...categories.filter((item) => publicCategoryBases[item.slug]).flatMap((item) => [
        { href: publicCategoryBases[item.slug], name: item.label },
        ...(item.slug === 'equipment' ? [{ href: histologyPath, name: histologyLabel }] : []),
      ]),
      { href: '/kinh-hien-vi', name: 'Kính hiển vi' },
    ]
  }
  const parts = cmsCategoryPath(pathName).split('/').filter(Boolean)
  if (parts[0] === 'kinh-hien-vi') {
    const categories = readMicroscopeCategories().filter((item) => item.status === 'active')
    return categories.filter((item) => parts.length === 1 ? !item.parentSlug : item.parentSlug === parts.at(-1))
      .map((item) => ({ href: `/kinh-hien-vi/${item.parentSlug ? `${encodeURIComponent(item.parentSlug)}/` : ''}${encodeURIComponent(item.slug)}`, name: item.label }))
      .filter((item) => hasPublicCategoryProducts(item.href, activeProducts))
  }
  if (pathName === '/khang-the/khang-the-vitro') {
    return Object.entries(vitroPanelNames).map(([slug, name]) => ({ href: `/khang-the/khang-the-vitro/${slug}`, name }))
  }
  const parentSlug = Object.entries(publicCategoryBases).find(([, base]) => base === pathName)?.[0]
  if (parts[0] === 'hoi-suc-tich-cuc' && parts.length === 2) {
    const parent = readCategories().find(c=>c.slug === 'intensive-care' && c.status === 'active')
    const child = parent?.children?.find(c=>c.slug === parts[1] && c.status === 'active')
    return (child?.children || []).filter(c=>c.status === 'active')
      .map(c=>({name:c.label, href:'/hoi-suc-tich-cuc/' + encodeURIComponent(c.slug)}))
      .filter(c=>hasPublicCategoryProducts(c.href, activeProducts))
  }
  if (!parentSlug) return []
  const parent = readCategories().find((item) => item.slug === parentSlug && item.status === 'active')
  const links = (parent?.children || []).filter((item) => item.status === 'active')
    .map((item) => ({ href: `${pathName}/${encodeURIComponent(item.slug)}`, name: item.label }))
    .filter((item) => hasPublicCategoryProducts(item.href, activeProducts))
  if (pathName === '/khang-the' && !links.some((item) => item.href === '/khang-the/khang-the-vitro')) {
    links.push({ href: '/khang-the/khang-the-vitro', name: 'Kháng thể Vitro theo nhóm bệnh lý' })
  }
  return links
}

function withInitialDetail(html, kind, detail) {
  const json = JSON.stringify(detail).replace(/</g, '\\u003c')
  return html.replace('</body>', () => '<script type="application/json" id="ecolink-detail" data-kind="' + kind + '">' + json + '</script></body>')
}

const categoryHeadings = {
  '/giai-phau-benh': 'Thiết bị giải phẫu bệnh',
  '/giai-phau-benh/laminating-machine': 'Máy dán lamen tự động',
  '/khang-the': 'Kháng thể',
  '/khang-the/khang-the-vitro': 'Kháng thể cho hóa mô miễn dịch',
  '/hoa-chat': 'Hóa chất',
  '/vat-tu-tieu-hao': 'Vật tư tiêu hao',
  '/kinh-hien-vi': 'Kính hiển vi',
}


const guideFile = path.join(dataDir,'category-guides.json')
function guideInfo(route) {
  if (!publicCategorySubpagePattern.test(route)) return null
  const parts=cmsCategoryPath(route).split('/')
  const parent=Object.keys(publicCategoryBases).find(k=>publicCategoryBases[k]==='/'+parts[1])
  const children=readCategories().find(c=>c.slug===parent && c.status==='active')?.children || []
  const list=parts[1]==='kinh-hien-vi'?readMicroscopeCategories():children.flatMap(c=>[c,...(c.children||[])])
  const category=list.find(c=>c.slug===parts.at(-1)&&c.status==='active')
  if (!category) return null
  const key=(parent || 'microscopes')+':'+category.id
  const template=Object.keys(buyingGuides).find(p=>p.split('/')[1]===parts[1]&&p.endsWith('/'+category.id)) || route
  return {key,template,description:category.description}
}
function categoryGuide(route, saved=readJsonFile(guideFile,{})) {
  const info=guideInfo(route)
  if(!info)return null
  const override=saved[info.key]
  const defaults=buyingGuides[info.template]
  if(!override&&!defaults)return null
  const {products,articles}=publicCatalog()
  const pathology = route.startsWith('/giai-phau-benh/')
  const available = pathology ? products.filter(item => !histologyOnly(item)) : products
  const guide=resolveBuyingGuide(route,available,articles,override?'':info.description,{...defaults,...override})
  const valid=renderingBatch?.urls || sitemapEntries().urls
  const excluded = new Set(pathology ? products.filter(histologyOnly).map(item => item.canonicalPath) : [])
  guide.links=guide.links.map(link=>({...link, href: publicLink(link.href)})).filter(l=>!l.href.startsWith('/') || (valid.has(l.href) && !excluded.has(l.href)))
  if (guide.comparison?.columns.some(link => excluded.has(link.href))) guide.comparison = undefined
  if (guide.comparison) guide.comparison = {...guide.comparison, columns: guide.comparison.columns.map(link=>({...link,href:publicLink(link.href)}))}
  return guide
}
app.get('/api/public/category-guide', (req, res) => {
  const guide = typeof req.query.path === 'string' && categoryGuide(req.query.path)
  if (!guide) return res.json(null)
  return res.set('Cache-Control','no-cache').json(guide)
})

function directoryFor(route) {
  const home = route === '/'
  if (!home && route !== '/san-pham') return null
  const products = publicProductLinksForPath('/san-pham')
  const groups = [{ title: 'Sản phẩm', links: home ? featuredLinks(products, 12) : products }]
  if (home) {
    const articles = newsStore.published().filter(item => !item.editorial?.noindex)
    groups.push({ title: 'Tin tức', links: featuredLinks(articles, 6).map(article => ({
      name: article.title, href: '/tin-tuc/' + encodeURIComponent(article.slug),
    })) })
  }
  return { route, groups: groups.map(group => ({
    title: group.title, links: group.links.map(({name, href}) => ({ name, href })),
  })) }
}

app.get('/api/public/directory', (req, res) => {
  const data = directoryFor(req.query.path)
  if (!data) return res.sendStatus(404)
  res.set('Cache-Control', 'no-cache').json(data)
})

function categoryTrail(route, title) {
  if (route === vitroPath) return vitroTrail()
  if (Object.hasOwn(catalogLookups, route)) {
    const lookup = catalogLookups[route]
    return [{ label: 'Trang chủ', to: '/' }, { label: lookup.parentLabel, to: lookup.parent }, { label: title }]
  }
  const [, group, slug, sub] = cmsCategoryPath(route).split('/')
  const items = [{ label: 'Trang chủ', to: '/' }]
  if (slug) {
    const base = '/' + group
    const label = categoryHeadings[base] || staticSeo[base][0].split(' | ')[0]
    items.push({ label, to: base })
    if (sub && group === 'kinh-hien-vi') {
      const parent = readMicroscopeCategories().find(c => c.slug === slug && !c.parentSlug)
      if (parent) items.push({ label: parent.label, to: publicCategoryPath(base + '/' + slug) })
    }
    if (group === 'hoi-suc-tich-cuc') {
      const groups = readCategories().find(c => c.slug === 'intensive-care')?.children || []
      const parent = groups.find(c => c.children?.some(child => child.slug === slug))
      if (parent) items.push({ label: parent.label, to: base + '/' + parent.slug })
    }
  }
  return [...items, { label: title }]
}

// The initial script is inside #root. React replaces it with the same trail in SeoHead.
function trailHtml(route, items) {
  const schema = { '@context': 'https://schema.org', ...breadcrumbSchema(SITE_URL, route, items) }
  return '<script type="application/ld+json">' + JSON.stringify(schema).replace(/</g, '\\u003c') + '</script>'
}

function categoryHtml(path, title, description, products, categories, guide = categoryGuide(path), filter) {
  const meta = scopeMetadata(path, products)
  const slug = cmsCategoryPath(path).split('/').at(-1)
  const trailTitle = categoryHeadings[cmsCategoryPath(path)] ||
    (meta && readMicroscopeCategories().find(c=>c.slug===slug)?.label) || title
  title = meta?.heading || trailTitle
  const schema = collectionSchema(SITE_URL, path, title, products)
  const json = JSON.stringify(schema).replace(/</g, '\\u003c')
  const dossier = path === vitroPath ? '<p><a href="' + vitroDossier + '">Tài liệu tổng hợp kháng thể Vitro (PDF)</a></p>' : ''
  return renderCategoryInitialHtml(title, description, products, categories, guide, dossier,
    categoryApplications(path,filter), !!meta, path !== '/kinh-hien-vi') +
    trailHtml(path, categoryTrail(path, trailTitle)) +
    '<script type="application/ld+json" id="ecolink-collection">' + json + '</script>'
}

function productSeoBreadcrumbs(product) {
  if (product.parentCategorySlug === 'equipment' && histologyOnly(product)) {
    return [
      { name: 'Trang chủ', path: '/' },
      { name: histologyLabel, path: histologyPath },
      { name: buildProductHeading(product.name, product.model, product.brand, product.seoName), path: product.canonicalPath },
    ]
  }
  const parentPath = product.parentCategorySlug === 'microscopes'
    ? '/kinh-hien-vi' : Object.entries(publicCategoryBases).find(([slug]) => slug === product.parentCategorySlug)?.[1]
  return [
    { name: 'Trang chủ', path: '/' },
    ...(parentPath ? [{ name: product.parentCategoryLabel || 'Sản phẩm', path: parentPath }] : [{ name: 'Sản phẩm', path: '/san-pham' }]),
    ...(parentPath && product.categoryParentLabel && product.categoryParentSlug
      ? [{name:product.categoryParentLabel, path:publicCategoryPath(parentPath + '/' + encodeURIComponent(product.categoryParentSlug))}] : []),
    ...(parentPath && product.categorySlug && product.categoryLabel && product.categoryLabel !== product.parentCategoryLabel
      ? [{name:product.categoryLabel, path:publicCategoryPath(parentPath + '/' +
        (product.type === 'microscope' && product.categoryParentSlug ? encodeURIComponent(product.categoryParentSlug) + '/' : '') +
        encodeURIComponent(product.categorySlug))}] : []),
    { name: reviewedScope(product) ? product.name : buildProductHeading(product.name, product.model || product.sku, product.brand, product.seoName), path: product.canonicalPath },
  ]
}

const vitroPanels = readJsonFile(new URL('../src/data/vitroPanels.json', import.meta.url), [])
const vitroPanelNames = Object.fromEntries(vitroPanels.map(({ slug, title }) => [slug, title]))

const publicPolicySeo = Object.fromEntries(readJsonFile(sitePoliciesFile, []).map(({slug,title,summary}) => [slug, [title,summary]]))

function sitemapEntries(includeImages = false) {
  const keys = new Map()
  const urls = new Map()
  const images = new Map()
  const add = (pathName, lastmod, id = pathName) => {
    const canonical = publicCategoryPath(pathName)
    keys.set(canonical,id)
    urls.set(canonical, validTime(lastmod))
  }
  ;['/', '/gioi-thieu', '/tin-tuc', '/san-pham', '/giai-phau-benh', histologyPath, '/vat-tu-tieu-hao', '/hoa-chat', '/khang-the', '/kinh-hien-vi', '/hoi-suc-tich-cuc', '/giam-dinh-hinh-su', '/lien-he', '/chinh-sach', '/chinh-sach-bao-mat', '/hang-dai-dien', '/dich-vu-ho-tro'].forEach((pathName) => add(pathName))
  for (const slug of Object.keys(publicPolicySeo)) add(`/chinh-sach/${slug}`)
  add('/khang-the/khang-the-vitro')
  for (const slug of Object.keys(vitroPanelNames)) add(`/khang-the/khang-the-vitro/${slug}`)
  const activeProducts = allSeoProducts({ activeOnly: true })
  for (const category of readCategories().filter((item) => item.status === 'active')) {
    for (const child of category.children.filter((item) => item.status === 'active')) {
      const base = publicCategoryBases[category.slug]
      const pathName = base ? `${base}/${encodeURIComponent(child.slug)}` : null
      if (pathName && hasPublicCategoryProducts(pathName, activeProducts)) add(pathName)
      if (base && category.slug === 'intensive-care') {
        for (const nested of child.children || []) {
          const path = base + '/' + encodeURIComponent(nested.slug)
          if (nested.status === 'active' && hasPublicCategoryProducts(path, activeProducts)) add(path)
        }
      }
    }
  }
  const microscopeCategories = readMicroscopeCategories()
  for (const category of microscopeCategories.filter((item) => item.status === 'active')) {
    const parent = category.parentSlug ? microscopeCategories.find((item) => item.slug === category.parentSlug && item.status === 'active') : null
    if (category.parentSlug && !parent) continue
    const pathName = parent
      ? `/kinh-hien-vi/${encodeURIComponent(parent.slug)}/${encodeURIComponent(category.slug)}`
      : `/kinh-hien-vi/${encodeURIComponent(category.slug)}`
    if (hasPublicCategoryProducts(pathName, activeProducts)) add(pathName)
  }
  for (const product of activeProducts) {
    // Group cards have dedicated panel pages, listed above in this sitemap.
    if (!antibodyPanelPath(product) && !product.editorial?.noindex) {
      add(product.canonicalPath, null, product.type + ':' + product.id)
      if (!includeImages) continue
      const productImages = sitemapProductImages(detailProfile(product, activeProducts), SITE_URL, root)
      if (productImages.length) images.set(product.canonicalPath, productImages)
    }
  }
  for (const article of newsStore.published()) {
    if (article.editorial?.noindex) continue
    const articlePath = `/tin-tuc/${encodeURIComponent(article.slug)}`
    add(articlePath, article.updatedAt || article.publishedAt, 'article:' + article.id)
    if (!includeImages) continue
    const image = buildArticleSeoSchema(publicImages(article), SITE_URL)['@graph'][0].image
    if (image) images.set(articlePath, [image])
  }
  for (let page = 2; page <= Math.ceil(newsStore.published().length / 6); page += 1) add(`/tin-tuc?page=${page}`)
  return { urls, images, keys }
}

const revisions = revisionStore(dataDir)
app.get('/sitemap.xml', (_req, res) => {
  res.set('Cache-Control', 'no-store')
  const {urls,images,keys} = sitemapEntries(true)
  const state = revisions.read()
  const body = [...urls.keys()].map(pathName => {
    const lastmod = publicLastmod(state, keys.get(pathName), pathName)
    const pageImages = images.get(pathName) || []
    return `  <url><loc>${escapeHtml(`${SITE_URL}${pathName}`)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}${pageImages.map((image) => `<image:image><image:loc>${escapeHtml(image)}</image:loc></image:image>`).join('')}</url>`
  }).join('\n')
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${body}\n</urlset>`)
})

app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next()
  if (/^\/cassette-nhua-co-nap-lo-nho\/?$/.test(req.path)) {
    return res.set('X-Robots-Tag', 'noindex').sendStatus(404)
  }
  const query = req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : ''
  const retired = retiredPublicRoute(req.path, new URLSearchParams(query))
  if (retired?.target) return res.redirect(retired.status, retired.target)
  if (retired) return res.set('X-Robots-Tag', 'noindex').sendStatus(retired.status)
  if (/^\/(?!\/)/.test(req.path) && !/^\/(?:api|uploads|admin)(?:\/|$)/.test(req.path)) {
    const clean = req.path.replace(/\/+$/, '') || '/'
    let target = legacyPublicRedirect(req.path + query)
    const slug = clean.match(/^\/san-pham\/([^/]+)$/)?.[1]
    if (slug && clean !== req.path) {
      const product = findSeoProductBySlug(slug)
      if (product?.status === 'active') target = (antibodyPanelPath(product) || product.canonicalPath) + query
    }
    const targetPath = target ? target.split('?')[0] : clean
    if (publicCategorySubpagePattern.test(targetPath) && !Object.hasOwn(catalogLookups, targetPath)) {
      const category = resolvePublicCategorySeo(targetPath, readCategories(), readMicroscopeCategories())
      if (category?.redirect) {
        if (['/giai-phau-benh/may-in-lam-kinh', '/kinh-hien-vi/kinh-hien-vi-quang-hoc/kinh-hien-vi-dao-nguoc'].includes(targetPath))
          return res.redirect(301, publicCategoryPath(category.redirect) + query)
        return res.set('X-Robots-Tag','noindex').sendStatus(404)
      }
    }
    if (target) return res.redirect(301, target)
  }
  return next()
})

app.get('/api/public/products/:slug', (req, res) => {
  const product = findSeoProductBySlug(req.params.slug)
  if (!product || product.status !== 'active') return res.status(404).json({ error: 'Product not found' })
  res.json(publicProductDetail(product))
})

app.get('/san-pham-chi-tiet', (req, res, next) => {
  const id = String(req.query.id || '').trim()
  const product = id ? findSeoProductByLegacyId(id) : null
  if (product?.status === 'active') return res.redirect(301, antibodyPanelPath(product) || product.canonicalPath)
  return res.set('X-Robots-Tag','noindex').sendStatus(404)
})

app.get('/san-pham/:slug', (req, res, next) => {
  const product = findSeoProductBySlug(req.params.slug)
  if (product && product.status !== 'active') return res.set('X-Robots-Tag','noindex').sendStatus(404)
  const panelPath = antibodyPanelPath(product)
  if (panelPath) return res.redirect(301, panelPath)
  if (product && req.params.slug !== product.slug) return res.redirect(301, product.canonicalPath)
  return next()
})

// Acquire before reading the editable collection, not just around rename.
app.use((req,res,next)=>{
  if (!['POST','PUT','DELETE','PATCH'].includes(req.method) ||
      !/^\/api\/(?:products(?!\/upload-image)|categories|microscopes|microscope-categories|forensic-products|picc-products|brands|admin\/(?:news|guides|placements))(?:\/|$)/.test(req.path)) return next()
  return requireAdminApi(req,res,()=>revisions.exclusive(()=>{
    const before = revisions.read() || revise(null, publicVersions())
    const send = res.end
    res.end = function (...args) {
      res.end = send
      if (res.statusCode >= 200 && res.statusCode < 300) {
        const after = revise(before,publicVersions(),Date.now())
        if (digest(before)!==digest(after)) revisions.save(after)
      }
      return send.apply(this,args)
    }
    return next()
  }))
})

app.get('/api/public/placements',(_req,res)=>{
  res.set('Cache-Control','no-cache').json(placementSnapshot(publicPlacements()))
})
app.get('/api/admin/placements',requireAdminApi,(_req,res)=>{
  res.set('Cache-Control','private, no-store').json(currentPlacements().admin)
})
app.post('/api/admin/placements',requireAdminApi,(req,res)=>{
  const result=updatePlacement(currentPlacements(),req.body)
  if (result.error) return res.status(result.status).json({error:result.error})
  writeJsonFileAtomic(placementsFile,result.next)
  cachedPlacements=undefined
  res.set('Cache-Control','private, no-store').json(currentPlacements().admin)
})

app.get('/api/admin/guides',requireAdminApi,(_req,res)=>{
  const saved=readJsonFile(guideFile,{})
  const list=[...sitemapEntries().urls.keys()].flatMap(route=>{
    const info=guideInfo(route)
    if(!info)return []
    const guide=categoryGuide(route,saved)
    return [{route,guide,revision:digest([saved[info.key],guide])}]
  })
  res.set('Cache-Control','private, no-store').json(list)
})
app.put('/api/admin/guides',requireAdminApi,(req,res)=>{
  const {route,revision,guide}=req.body || {}
  const paths=sitemapEntries().urls
  const info=paths.has(route)&&guideInfo(route)
  if(!info)return res.sendStatus(404)
  const all=readJsonFile(guideFile,{})
  const previous=categoryGuide(route,all)
  if(revision!==digest([all[info.key],previous]))return res.status(409).json({error:'Nội dung đã thay đổi. Hãy tải lại trước khi lưu.'})
  let next
  try {next=validateGuide(guide,route,paths,publicCatalog())}
  catch {return res.status(400).json({error:'Vui lòng kiểm tra nội dung, độ dài và liên kết.'})}
  all[info.key]=next
  writeJsonFileAtomic(guideFile,all)
  const current=categoryGuide(route,all)
  return res.json({route,guide:current,revision:digest([next,current])})
})

app.get('/api/categories', (_req, res) => {
  res.json(readCategories())
})

app.post('/api/categories', requireAdminApi, (req, res) => {
  const id = String(req.body?.id || req.body?.slug || '').trim()
  const slug = String(req.body?.slug || '').trim()
  const label = String(req.body?.label || '').trim()
  const imageUrl = String(req.body?.imageUrl || '').trim()
  const sortOrder = Number.isFinite(Number(req.body?.sortOrder)) ? Number(req.body.sortOrder) : undefined
  const status = req.body?.status === 'hidden' ? 'hidden' : 'active'
  const parentId = String(req.body?.parentId || '').trim()
  if (!slug || !label) return res.status(400).json({ error: 'Missing category slug/label' })

  const categories = readCategories()
  const categoryId = id || slug
  if (categorySlugExists(categories, slug, categoryId)) {
    return res.status(409).json({ error: 'Slug danh mục đã tồn tại' })
  }

  const previous = findCategoryNode(categories, categoryId)
  const description = String(req.body?.description ?? previous?.category.description ?? '').trim().slice(0,1200)
  const previousParentSlug = previous?.type === 'parent' ? previous.category.slug : previous?.parent.slug
  const previousSlug = previous?.category.slug
  const previousChildren = previous?.type === 'parent' || previous?.type === 'child'
    ? previous.category.children ?? []
    : []
  for (const category of categories) {
    category.children = category.children.filter((child) => child.id !== categoryId)
    for (const child of category.children) {
      child.children = (child.children ?? []).filter((nested) => nested.id !== categoryId)
    }
  }

  const parent = parentId ? categories.find((category) => category.id === parentId) : null
  const groupParent = parentId && !parent
    ? categories.find((category) => category.children.some((child) => child.id === parentId))
    : null
  const group = groupParent?.children.find((child) => child.id === parentId)
  if (parentId && !parent && !group) return res.status(400).json({ error: 'Danh mục cha không hợp lệ' })
  if (group && previousChildren.length) return res.status(400).json({ error: 'Không thể đưa nhóm có danh mục con vào danh mục cấp ba' })
  if (parent) {
    parent.children.push({ id: categoryId, slug, label, description, imageUrl, sortOrder, status, children: previousChildren })
  } else if (group) {
    group.children ??= []
    group.children.push({ id: categoryId, slug, label, description, imageUrl, sortOrder, status })
  } else {
    const existingIndex = categories.findIndex((category) => category.id === categoryId)
    const next = { id: categoryId, slug, label, description, imageUrl, sortOrder, status, children: previousChildren }
    if (existingIndex >= 0) categories[existingIndex] = next
    else categories.push(next)
  }

  writeCategories(categories)

  if (previous) {
    if (previous.type === 'parent' && previousSlug !== slug) {
      migrateProductsForCategoryChange({
        oldParentSlug: previousSlug,
        newParentSlug: slug,
      })
    }
    if (previous.type !== 'parent' && (previousSlug !== slug || (previous.type === 'child' ? previous.parent.id : previous.group.id) !== parentId)) {
      migrateProductsForCategoryChange({
        oldParentSlug: previousParentSlug,
        newParentSlug: parent?.slug || groupParent?.slug || previousParentSlug,
        oldChildSlug: previousSlug,
        newChildSlug: slug,
      })
      if (previousParentSlug === 'intensive-care' && previousSlug !== slug) {
        writePiccProducts(readPiccProducts().map((item) => item.categorySlug === previousSlug
          ? { ...item, categorySlug: slug, updatedAt: Date.now() }
          : item))
      }
    }
  }

  res.json(readCategories())
})

app.delete('/api/categories/:id', requireAdminApi, (req, res) => {
  const id = req.params.id
  const categories = readCategories()
  const node = findCategoryNode(categories, id)
  if (!node) return res.status(404).json({ error: 'Không tìm thấy danh mục' })
  if ((node.type === 'parent' || node.type === 'child') && node.category.children?.length > 0) {
    return res.status(409).json({ error: 'Không thể xóa danh mục cha khi vẫn còn danh mục con. Hãy chuyển hoặc xóa danh mục con trước.' })
  }

  const parentSlug = node.type === 'parent' ? node.category.slug : node.parent.slug
  const used = readProducts().some((product) => productUsesCategory(product, node, parentSlug))
    || (parentSlug === 'intensive-care' && readPiccProducts().some((item) => item.categorySlug === node.category.slug))
    || (parentSlug === 'forensic-science' && readForensicProducts().some((item) => item.categorySlug === node.category.slug))
  if (used) {
    return res.status(409).json({ error: 'Không thể xóa danh mục khi vẫn còn sản phẩm thuộc danh mục này' })
  }

  if (node.type === 'parent') {
    const index = categories.findIndex((category) => category.id === id)
    categories.splice(index, 1)
  } else if (node.type === 'child') {
    node.parent.children = node.parent.children.filter((child) => child.id !== id)
  } else {
    node.group.children = node.group.children.filter((child) => child.id !== id)
  }
  writeCategories(categories)
  res.json(readCategories())
})

app.get('/api/products', (req, res) => {
  catalogResponse(req, res, readProducts().map(normalizeProductCategoryFields).map(normalizeProductImages).sort(compareDisplayOrder))
})

app.post('/api/products', requireAdminApi, (req, res) => {
  const now = Date.now()
  const {
    id,
    title,
    category,
    parentCategorySlug,
    categoryId,
    categorySlug,
    consumableGroup,
    chemicalGroup,
    imageUrl,
    imageUrls,
    installationPhotos,
    highlights,
    faqs,
    shortDescription,
    price,
    sku,
    model,
    brand,
    origin,
    description,
    specs,
    pdfUrl,
    manufacturerUrl,
    youtubeUrl,
    slug,
    seoTitle,
    seoName,
    seoDescription,
    status,
    featured,
    sortOrder,
  } = req.body ?? {}
  if (!id || !title) return res.status(400).json({ error: 'Missing id/title' })
  const note = req.body.histologyNote
  if (note !== undefined && (typeof note !== 'string' || note.length > 600)) {
    return res.status(400).json({ error: 'Mô tả giám định vi thể tối đa 600 ký tự.' })
  }

  const normalizedImageUrls = Array.isArray(imageUrls) ? imageUrls.filter((x) => typeof x === 'string') : undefined
  const normalizedCategory = typeof category === 'string' ? category.trim() : undefined
  const normalizedParentCategorySlug =
    typeof parentCategorySlug === 'string' ? parentCategorySlug.trim() : normalizedCategory
  const normalizedCategorySlug = typeof categorySlug === 'string' ? categorySlug.trim() : undefined
  const normalizedCategoryId = typeof categoryId === 'string' ? categoryId.trim() : undefined
  const normalizedConsumableGroup = typeof consumableGroup === 'string' ? consumableGroup.trim() : undefined
  const normalizedChemicalGroup = typeof chemicalGroup === 'string' ? chemicalGroup.trim() : undefined
  const normalizedStatus = status === 'draft' || status === 'hidden' ? status : 'active'
  const requestedSlug = String(slug || '').trim()
  const generatedSlug = makeSeoSlug(title) || String(id)
  const resolvedSlug = requestedSlug || (listSlugForId(readProducts(), id) || generatedSlug)
  const slugConflict = allSeoProducts().some((item) =>
    !(item.type === 'product' && item.id === id) && (item.slug === resolvedSlug || item.legacySlugs?.includes(resolvedSlug)),
  )
  if (slugConflict) return res.status(409).json({ error: 'Slug sản phẩm đã tồn tại' })
  const categoryPayload = normalizeProductCategoryFields({
    category: normalizedParentCategorySlug,
    parentCategorySlug: normalizedParentCategorySlug,
    categoryId: normalizedCategoryId,
    categorySlug: normalizedCategorySlug,
    consumableGroup: normalizedConsumableGroup,
    chemicalGroup: normalizedChemicalGroup,
  })

  const list = readProducts()
  const idx = list.findIndex((p) => p.id === id)
  if (idx >= 0) {
    const legacySlugs = list[idx].slug && list[idx].slug !== resolvedSlug
      ? [...new Set([...(list[idx].legacySlugs || []), list[idx].slug])].filter((value) => value !== resolvedSlug)
      : list[idx].legacySlugs?.filter((value) => value !== resolvedSlug)
    const updated = {
      ...list[idx],
      id,
      title,
      ...categoryPayload,
      imageUrl: imageUrl === undefined ? list[idx].imageUrl : imageUrl,
      imageUrls: imageUrls === undefined ? list[idx].imageUrls : normalizedImageUrls,
      installationPhotos: installationPhotos === undefined ? list[idx].installationPhotos : normalizeInstallationPhotos(installationPhotos),
      highlights: highlights === undefined ? list[idx].highlights : normalizeProductHighlights(highlights),
      editorial: editorialFields(req.body.editorial, list[idx].editorial),
      faqs: faqs === undefined ? list[idx].faqs : normalizeProductFaqs(faqs),
      histologyNote: note === undefined ? list[idx].histologyNote : note.trim(),
      shortDescription,
      price,
      sku: sku === undefined ? list[idx].sku : sku,
      model: model === undefined ? list[idx].model : String(model || '').trim().slice(0, 180) || undefined,
      brand,
      origin,
      description,
      specs,
      pdfUrl: pdfUrl === undefined ? list[idx].pdfUrl : pdfUrl,
      manufacturerUrl: manufacturerUrl === undefined ? list[idx].manufacturerUrl : normalizeManufacturerUrl(manufacturerUrl),
      youtubeUrl,
      slug: resolvedSlug,
      legacySlugs,
      seoTitle: String(seoTitle || '').trim() || undefined,
      seoName: seoName === undefined ? list[idx].seoName : String(seoName || '').trim() || undefined,
      seoDescription: String(seoDescription || '').trim() || undefined,
      status: normalizedStatus,
      featured: Boolean(featured),
      sortOrder: normalizeDisplayOrder(sortOrder),
      updatedAt: now,
    }
    list[idx] = updated
    writeProducts(list)
    return res.json(normalizeProductImages(updated))
  }

  const created = {
    id,
    title,
    ...categoryPayload,
    imageUrl,
    imageUrls: normalizedImageUrls,
    installationPhotos: normalizeInstallationPhotos(installationPhotos),
    highlights: normalizeProductHighlights(highlights),
    editorial: editorialFields(req.body.editorial),
    faqs: normalizeProductFaqs(faqs),
    histologyNote: note?.trim(),
    shortDescription,
    price,
    sku,
    model: String(model || '').trim().slice(0, 180) || undefined,
    brand,
    origin,
    description,
    specs,
    pdfUrl,
    manufacturerUrl: normalizeManufacturerUrl(manufacturerUrl),
    youtubeUrl,
    slug: resolvedSlug,
    seoTitle: String(seoTitle || '').trim() || undefined,
    seoName: String(seoName || '').trim() || undefined,
    seoDescription: String(seoDescription || '').trim() || undefined,
    status: normalizedStatus,
    featured: Boolean(featured),
    sortOrder: normalizeDisplayOrder(sortOrder),
    createdAt: now,
    updatedAt: now,
  }
  writeProducts([...list, created])
  return res.json(normalizeProductImages(created))
})

app.delete('/api/products/:id', requireAdminApi, (req, res) => {
  const id = req.params.id
  const next = readProducts().filter((p) => p.id !== id)
  writeProducts(next)
  res.json({ ok: true })
})

app.get('/api/brands', (_req, res) => {
  res.json(readBrands())
})

app.post('/api/brands', requireAdminApi, (req, res) => {
  const now = Date.now()
  const id = String(req.body?.id || '').trim()
  const name = String(req.body?.name || '').trim()
  if (!id || !name) return res.status(400).json({ error: 'Thiếu mã hoặc tên hãng' })

  const input = {
    id,
    name,
    country: String(req.body?.country || '').trim(),
    url: String(req.body?.url || '').trim(),
    description: String(req.body?.description || '').trim(),
    imageUrl: normalizeUploadRef(String(req.body?.imageUrl || '').trim()),
    featured: Boolean(req.body?.featured),
    status: req.body?.status === 'hidden' ? 'hidden' : 'active',
    sortOrder: normalizeDisplayOrder(req.body?.sortOrder),
  }
  const brands = readBrands()
  const index = brands.findIndex((brand) => brand.id === id)
  const saved = index >= 0
    ? { ...brands[index], ...input, updatedAt: now }
    : { ...input, createdAt: now, updatedAt: now }
  if (index >= 0) brands[index] = saved
  else brands.push(saved)
  writeBrands(brands)
  res.json(saved)
})

app.delete('/api/brands/:id', requireAdminApi, (req, res) => {
  const id = String(req.params.id || '')
  const brands = readBrands()
  if (!brands.some((brand) => brand.id === id)) return res.status(404).json({ error: 'Không tìm thấy hãng' })
  writeBrands(brands.filter((brand) => brand.id !== id))
  res.json({ ok: true })
})

app.get('/api/news', (_req, res) => {
  res.json(publicCatalog().articles)
})

app.get('/api/news/:slug', (req, res) => {
  const article = newsStore.findPublished(req.params.slug)
  if (!article) return res.status(404).json({ error: 'Không tìm thấy bài viết' })
  return res.json(publicNewsArticle(article))
})

app.get('/api/admin/news', requireAdminApi, (_req, res) => {
  res.json(newsStore.list())
})

function sendNewsError(res, error) {
  if (error instanceof NewsError) return res.status(error.status).json({ error: error.message })
  console.error('News save failed', error)
  return res.status(500).json({ error: 'Không lưu được bài viết' })
}

app.post('/api/admin/news', requireAdminApi, (req, res) => {
  try {
    return res.status(201).json(newsStore.save(req.body))
  } catch (error) {
    return sendNewsError(res, error)
  }
})

app.put('/api/admin/news/:id', requireAdminApi, (req, res) => {
  try {
    return res.json(newsStore.save(req.body, req.params.id))
  } catch (error) {
    return sendNewsError(res, error)
  }
})

app.delete('/api/admin/news/:id', requireAdminApi, (req, res) => {
  try {
    newsStore.remove(req.params.id)
    return res.json({ ok: true })
  } catch (error) {
    return sendNewsError(res, error)
  }
})

app.get('/api/microscope-categories', (_req, res) => {
  res.json(readMicroscopeCategories())
})

app.post('/api/microscope-categories', requireAdminApi, (req, res) => {
  const id = String(req.body?.id || req.body?.slug || '').trim()
  const slug = String(req.body?.slug || '').trim()
  const label = String(req.body?.label || '').trim()
  const sortOrder = Number.isFinite(Number(req.body?.sortOrder)) ? Number(req.body.sortOrder) : undefined
  const status = req.body?.status === 'hidden' ? 'hidden' : 'active'
  const parentSlug = String(req.body?.parentSlug || '').trim()
  if (!slug || !label) return res.status(400).json({ error: 'Missing microscope category slug/label' })

  const categories = readMicroscopeCategories()
  const categoryId = id || slug
  const duplicate = categories.some((item) => item.slug === slug && item.id !== categoryId)
  if (duplicate) return res.status(409).json({ error: 'Slug danh mục kính hiển vi đã tồn tại' })

  const previous = categories.find((item) => item.id === categoryId)
  if (previous?.slug === 'light-microscopes' && slug !== previous.slug) return res.status(409).json({ error: 'Không thể đổi slug danh mục kính hiển vi quang học' })
  if (parentSlug && (parentSlug !== 'light-microscopes' || !categories.some((item) => item.slug === parentSlug) || slug === parentSlug)) {
    return res.status(400).json({ error: 'Danh mục cha không hợp lệ' })
  }
  const nextCategory = { id: categoryId, slug, label, parentSlug: parentSlug || undefined, sortOrder, status }
  const index = categories.findIndex((item) => item.id === categoryId)
  if (index >= 0) categories[index] = nextCategory
  else categories.push(nextCategory)
  writeMicroscopeCategories(categories)

  if (previous && previous.slug !== slug) {
    const nextMicroscopes = readMicroscopes().map((item) =>
      item.categorySlug === previous.slug ? { ...item, categorySlug: slug, updatedAt: Date.now() } : item,
    )
    writeMicroscopes(nextMicroscopes)
  }

  res.json(readMicroscopeCategories())
})

app.delete('/api/microscope-categories/:id', requireAdminApi, (req, res) => {
  const id = req.params.id
  const categories = readMicroscopeCategories()
  const category = categories.find((item) => item.id === id)
  if (!category) return res.status(404).json({ error: 'Không tìm thấy danh mục kính hiển vi' })
  const used = readMicroscopes().some((item) => item.categorySlug === category.slug)
  if (used) return res.status(409).json({ error: 'Không thể xóa danh mục khi vẫn còn kính hiển vi thuộc danh mục này' })
  if (categories.some((item) => item.parentSlug === category.slug)) return res.status(409).json({ error: 'Không thể xóa danh mục khi còn danh mục con' })
  writeMicroscopeCategories(categories.filter((item) => item.id !== id))
  res.json(readMicroscopeCategories())
})

app.get('/api/microscopes', (req, res) => {
  if (req.query.view === 'catalog') {
    const scopes = withDigitalSetting(readMicroscopes().filter(p=>p.status==='active').map(publicCatalogItem))
    const comparison = readForensicProducts().filter(p=>p.status==='active' && comparisonScope(p)).map(publicCatalogItem)
    const groups = publicPlacements().microscopes?.groups ?? applicationGroups(scopeList(scopes,comparison,readMicroscopeCategories()))
    return res.set('Cache-Control','private, no-store').json({
      items: scopes, comparison, groups, ...scopeNavigation(groups),
    })
  }
  catalogResponse(req, res, readMicroscopes())
})

app.post('/api/microscopes', requireAdminApi, (req, res) => {
  const now = Date.now()
  const id = String(req.body?.id || '').trim()
  const name = String(req.body?.name || '').trim()
  const model = String(req.body?.model || '').trim()
  const brand = String(req.body?.brand || '').trim() || undefined
  const categorySlug = String(req.body?.categorySlug || '').trim()
  const imageUrl = normalizeUploadRef(String(req.body?.imageUrl || '').trim()) || undefined
  const imageUrls = Array.isArray(req.body?.imageUrls) ? req.body.imageUrls.map((url) => normalizeUploadRef(String(url || '').trim())).filter(Boolean) : undefined
  const installationPhotos = normalizeInstallationPhotos(req.body?.installationPhotos)
  const highlights = normalizeProductHighlights(req.body?.highlights)
  const shortDescription = String(req.body?.shortDescription || '').trim()
  const description = String(req.body?.description || '').trim() || undefined
  const specs = String(req.body?.specs || '').trim() || undefined
  const pdfUrl = normalizeUploadRef(String(req.body?.pdfUrl || '').trim()) || undefined
  const manufacturerUrl = normalizeManufacturerUrl(req.body?.manufacturerUrl)
  const youtubeUrl = String(req.body?.youtubeUrl || '').trim() || undefined
  const status = req.body?.status === 'hidden' ? 'hidden' : 'active'
  const sortOrder = normalizeDisplayOrder(req.body?.sortOrder)
  if (!id || !name) return res.status(400).json({ error: 'Missing microscope id/name' })
  if (!categorySlug) return res.status(400).json({ error: 'Missing microscope category' })

  const categoryExists = readMicroscopeCategories().some((item) => item.slug === categorySlug)
  if (!categoryExists) return res.status(400).json({ error: 'Danh mục kính hiển vi không hợp lệ' })

  const list = readMicroscopes()
  const index = list.findIndex((item) => item.id === id)
  const previous = index >= 0 ? list[index] : null
  const requestedSlug = String(req.body?.slug || '').trim()
  const slug = previous && reviewedScope(previous) ? previous.slug
    : requestedSlug === previous?.slug ? requestedSlug : (makeSeoSlug(requestedSlug) || previous?.slug || makeSeoSlug(name) || id)
  const slugConflict = allSeoProducts().some((item) =>
    !(item.type === 'microscope' && item.id === id) && (item.slug === slug || item.legacySlugs?.includes(slug)),
  )
  if (slugConflict) return res.status(409).json({ error: 'Slug kính hiển vi đã tồn tại' })
  const legacySlugs = previous?.slug && previous.slug !== slug
    ? [...new Set([...(previous.legacySlugs || []), previous.slug])].filter((value) => value !== slug)
    : previous?.legacySlugs?.filter((value) => value !== slug)
  const base = {
    id,
    name,
    model,
    brand: req.body?.brand === undefined ? previous?.brand : brand,
    categorySlug,
    imageUrl,
    imageUrls: req.body?.imageUrls === undefined ? previous?.imageUrls : imageUrls,
    installationPhotos: req.body?.installationPhotos === undefined ? previous?.installationPhotos : installationPhotos,
    highlights: req.body?.highlights === undefined ? previous?.highlights : highlights,
    editorial: editorialFields(req.body.editorial, previous?.editorial),
    faqs: req.body?.faqs === undefined ? previous?.faqs : normalizeProductFaqs(req.body.faqs),
    shortDescription,
    description: req.body?.description === undefined ? previous?.description : description,
    specs: req.body?.specs === undefined ? previous?.specs : specs,
    pdfUrl: req.body?.pdfUrl === undefined ? previous?.pdfUrl : pdfUrl,
    manufacturerUrl: req.body?.manufacturerUrl === undefined ? previous?.manufacturerUrl : manufacturerUrl,
    youtubeUrl: req.body?.youtubeUrl === undefined ? previous?.youtubeUrl : youtubeUrl,
    slug,
    legacySlugs,
    seoTitle: req.body?.seoTitle === undefined ? previous?.seoTitle : String(req.body.seoTitle || '').trim() || undefined,
    seoName: req.body?.seoName === undefined ? previous?.seoName : String(req.body.seoName || '').trim() || undefined,
    seoDescription: req.body?.seoDescription === undefined ? previous?.seoDescription : String(req.body.seoDescription || '').trim() || undefined,
    status,
    sortOrder,
    updatedAt: now,
  }
  if (index >= 0) {
    const updated = { ...list[index], ...base, createdAt: list[index].createdAt || now }
    list[index] = updated
    writeMicroscopes(list)
    return res.json(updated)
  }

  const created = { ...base, createdAt: now }
  writeMicroscopes([...list, created])
  res.json(created)
})

app.delete('/api/microscopes/:id', requireAdminApi, (req, res) => {
  const id = req.params.id
  writeMicroscopes(readMicroscopes().filter((item) => item.id !== id))
  res.json({ ok: true })
})

app.get('/api/forensic-products', (req, res) => {
  catalogResponse(req, res, readForensicProducts())
})

app.post('/api/forensic-products', requireAdminApi, (req, res) => {
  const now = Date.now()
  const id = String(req.body?.id || '').trim()
  const name = String(req.body?.name || '').trim()
  const model = String(req.body?.model || '').trim()
  const categorySlug = String(req.body?.categorySlug || '').trim()
  const imageUrl = normalizeUploadRef(String(req.body?.imageUrl || '').trim()) || undefined
  const installationPhotos = normalizeInstallationPhotos(req.body?.installationPhotos)
  const highlights = normalizeProductHighlights(req.body?.highlights)
  const shortDescription = String(req.body?.shortDescription || '').trim()
  const specs = String(req.body?.specs || '').trim() || undefined
  const status = req.body?.status === 'hidden' ? 'hidden' : 'active'
  const sortOrder = normalizeDisplayOrder(req.body?.sortOrder)
  if (!id || !name) return res.status(400).json({ error: 'Missing forensic product id/name' })
  if (!categorySlug) return res.status(400).json({ error: 'Missing forensic product category' })

  const forensicCategory = readCategories().find((item) => item.slug === 'forensic-science')
  const categoryExists = forensicCategory?.children.some((item) => item.slug === categorySlug)
  if (!categoryExists) return res.status(400).json({ error: 'Danh mục giám định hình sự không hợp lệ' })

  const list = readForensicProducts()
  const index = list.findIndex((item) => item.id === id)
  const previous = list[index]
  const requestedSlug = String(req.body?.slug || previous?.slug || makeSeoSlug(name) || id).trim()
  const slug = previous && reviewedScope(previous) ? previous.slug
    : requestedSlug === previous?.slug ? requestedSlug : (makeSeoSlug(requestedSlug) || previous?.slug || makeSeoSlug(name) || id)
  if (allSeoProducts().some((item) => !(item.type === 'forensic' && item.id === id)
    && (item.slug === slug || item.legacySlugs?.includes(slug)))) {
    return res.status(409).json({ error: 'Slug sản phẩm đã được sử dụng' })
  }
  const legacySlugs = previous?.slug && previous.slug !== slug
    ? [...new Set([...(previous.legacySlugs || []), previous.slug])].filter((value) => value !== slug)
    : previous?.legacySlugs?.filter((value) => value !== slug)
  const base = {
    id,
    name,
    model,
    categorySlug,
    imageUrl,
    installationPhotos,
    highlights,
    editorial: editorialFields(req.body.editorial, previous?.editorial),
    faqs: req.body?.faqs === undefined ? list[index]?.faqs : normalizeProductFaqs(req.body.faqs),
    shortDescription,
    description: req.body?.description === undefined ? previous?.description : String(req.body.description || '').trim() || undefined,
    brand: req.body?.brand === undefined ? previous?.brand : String(req.body.brand || '').trim() || undefined,
    origin: req.body?.origin === undefined ? previous?.origin : String(req.body.origin || '').trim() || undefined,
    manufacturerUrl: req.body?.manufacturerUrl === undefined ? previous?.manufacturerUrl : normalizeManufacturerUrl(req.body.manufacturerUrl),
    pdfUrl: req.body?.pdfUrl === undefined ? previous?.pdfUrl : normalizeUploadRef(String(req.body.pdfUrl || '').trim()) || undefined,
    slug,
    legacySlugs,
    seoTitle: req.body?.seoTitle === undefined ? previous?.seoTitle : String(req.body.seoTitle || '').trim() || undefined,
    seoName: req.body?.seoName === undefined ? list[index]?.seoName : String(req.body.seoName || '').trim() || undefined,
    seoDescription: req.body?.seoDescription === undefined ? previous?.seoDescription : String(req.body.seoDescription || '').trim() || undefined,
    specs,
    status,
    sortOrder,
    updatedAt: now,
  }
  if (index >= 0) {
    const updated = { ...list[index], ...base, createdAt: list[index].createdAt || now }
    list[index] = updated
    writeForensicProducts(list)
    return res.json(updated)
  }

  const created = { ...base, createdAt: now }
  writeForensicProducts([...list, created])
  res.json(created)
})

app.delete('/api/forensic-products/:id', requireAdminApi, (req, res) => {
  const id = req.params.id
  writeForensicProducts(readForensicProducts().filter((item) => item.id !== id))
  res.json({ ok: true })
})

app.get('/api/picc-products', (req, res) => {
  catalogResponse(req, res, readPiccProducts())
})

app.post('/api/picc-products', requireAdminApi, (req, res) => {
  const now = Date.now()
  const id = String(req.body?.id || '').trim()
  const name = String(req.body?.name || '').trim()
  const model = String(req.body?.model || '').trim()
  const categorySlug = String(req.body?.categorySlug || '').trim()
  const imageUrl = normalizeUploadRef(String(req.body?.imageUrl || '').trim()) || undefined
  const installationPhotos = normalizeInstallationPhotos(req.body?.installationPhotos)
  const highlights = normalizeProductHighlights(req.body?.highlights)
  const shortDescription = String(req.body?.shortDescription || '').trim()
  const specs = String(req.body?.specs || '').trim() || undefined
  const status = req.body?.status === 'hidden' ? 'hidden' : 'active'
  const sortOrder = normalizeDisplayOrder(req.body?.sortOrder)
  if (!id || !name) return res.status(400).json({ error: 'Missing PICC product id/name' })
  if (!categorySlug) return res.status(400).json({ error: 'Missing PICC product category' })

  const piccCategory = readCategories().find((item) => item.slug === 'intensive-care')
  const categoryExists = piccCategory?.children.some((item) => item.slug === categorySlug || item.children?.some((child) => child.slug === categorySlug))
  if (!categoryExists) return res.status(400).json({ error: 'Danh mục đường tiếp cận mạch máu không hợp lệ' })

  const list = readPiccProducts()
  const index = list.findIndex((item) => item.id === id)
  const previous = list[index]
  const requestedSlug = String(req.body?.slug || previous?.slug || makeSeoSlug(name) || id).trim()
  const slug = requestedSlug === previous?.slug ? requestedSlug : (makeSeoSlug(requestedSlug) || previous?.slug || makeSeoSlug(name) || id)
  if (allSeoProducts().some((item) => !(item.type === 'picc' && item.id === id)
    && (item.slug === slug || item.legacySlugs?.includes(slug)))) {
    return res.status(409).json({ error: 'Slug sản phẩm đã được sử dụng' })
  }
  const legacySlugs = previous?.slug && previous.slug !== slug
    ? [...new Set([...(previous.legacySlugs || []), previous.slug])].filter((value) => value !== slug)
    : previous?.legacySlugs?.filter((value) => value !== slug)
  const base = {
    id,
    name,
    model,
    categorySlug,
    imageUrl,
    installationPhotos,
    highlights,
    editorial: editorialFields(req.body.editorial, previous?.editorial),
    faqs: req.body?.faqs === undefined ? list[index]?.faqs : normalizeProductFaqs(req.body.faqs),
    shortDescription,
    description: req.body?.description === undefined ? previous?.description : String(req.body.description || '').trim() || undefined,
    brand: req.body?.brand === undefined ? previous?.brand : String(req.body.brand || '').trim() || undefined,
    origin: req.body?.origin === undefined ? previous?.origin : String(req.body.origin || '').trim() || undefined,
    manufacturerUrl: req.body?.manufacturerUrl === undefined ? previous?.manufacturerUrl : normalizeManufacturerUrl(req.body.manufacturerUrl),
    pdfUrl: req.body?.pdfUrl === undefined ? previous?.pdfUrl : normalizeUploadRef(String(req.body.pdfUrl || '').trim()) || undefined,
    slug,
    legacySlugs,
    seoTitle: String(req.body?.seoTitle || '').trim() || undefined,
    seoName: req.body?.seoName === undefined ? list[index]?.seoName : String(req.body.seoName || '').trim() || undefined,
    seoDescription: String(req.body?.seoDescription || '').trim() || undefined,
    specs,
    status,
    sortOrder,
    updatedAt: now,
  }
  if (index >= 0) {
    const updated = { ...list[index], ...base, createdAt: list[index].createdAt || now }
    list[index] = updated
    writePiccProducts(list)
    return res.json(updated)
  }

  const created = { ...base, createdAt: now }
  writePiccProducts([...list, created])
  res.json(created)
})

app.delete('/api/picc-products/:id', requireAdminApi, (req, res) => {
  const id = req.params.id
  writePiccProducts(readPiccProducts().filter((item) => item.id !== id))
  res.json({ ok: true })
})

const uploadMaxMb = Math.min(Math.max(Number(process.env.UPLOAD_MAX_MB) || 50, 1), 200)
const uploadMaxBytes = uploadMaxMb * 1024 * 1024

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')
    cb(null, `${Date.now()}_${safe}`)
  },
})
const upload = multer({
  storage,
  limits: { fileSize: uploadMaxBytes },
})

const productImageStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, productUploadsDir),
  filename: (_req, file, cb) => {
    const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')
    cb(null, `${Date.now()}_${safe}`)
  },
})
const productImageUpload = multer({
  storage: productImageStorage,
  limits: { fileSize: uploadMaxBytes },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) return cb(null, true)
    cb(new Error('Chỉ chấp nhận file hình ảnh'))
  },
})

app.post('/api/products/upload-image', requireAdminApi, (req, res, next) => {
  productImageUpload.single('file')(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({ error: `File quá lớn (tối đa ${uploadMaxMb} MB)`, code: err.code })
      }
      return res.status(400).json({ error: err.message || 'Upload ảnh thất bại' })
    }
    if (!req.file) return res.status(400).json({ error: 'Không có file ảnh' })
    return res.json({ url: `/uploads/products/${req.file.filename}` })
  })
})

app.post('/api/upload', requireAdminApi, (req, res, next) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(413).json({
            error: `File too large (max ${uploadMaxMb} MB)`,
            code: err.code,
          })
        }
        return res.status(400).json({ error: err.message, code: err.code })
      }
      return next(err)
    }
    if (!req.file) return res.status(400).json({ error: 'No file' })
    res.json({ url: `/uploads/${req.file.filename}` })
  })
})

const isProd = process.env.NODE_ENV === 'production'
const staticSeo = {
  '/': ['Ecolink | Thiết bị khoa học, y tế và an ninh', 'Ecolink cung cấp thiết bị và giải pháp cho khoa học, y tế và an ninh. Xem danh mục sản phẩm và liên hệ tư vấn.'],
  '/san-pham': ['Sản phẩm | Ecolink', 'Sản phẩm Ecolink theo nhóm: giải phẫu bệnh, giám định vi thể và pháp y, giám định hình sự, kính hiển vi, vật tư, hóa chất, kháng thể và tiếp cận mạch máu.'],
  '/gioi-thieu': ['Giới thiệu Ecolink | Thiết bị và giải pháp khoa học', 'Tìm hiểu Ecolink và các lĩnh vực thiết bị giải phẫu bệnh, giám định, an ninh và nghiên cứu khoa học.'],
  '/lien-he': ['Liên hệ Ecolink | Tư vấn thiết bị và giải pháp', 'Liên hệ Ecolink qua hotline, email hoặc biểu mẫu để được tư vấn thiết bị, hóa chất, vật tư và giải pháp cho phòng xét nghiệm.'],
  '/chinh-sach-bao-mat': ['Chính sách bảo mật thông tin khách hàng | Ecolink', 'Tìm hiểu Ecolink thu thập, sử dụng, lưu giữ và bảo vệ thông tin khách hàng khi truy cập website, gửi yêu cầu tư vấn hoặc báo giá.'],
  '/chinh-sach': ['Chính sách và điều khoản | Ecolink', 'Xem điều khoản sử dụng, chính sách giá, thanh toán, giao nhận, đổi trả, bảo mật và hỗ trợ khách hàng của Ecolink.'],
  ...Object.fromEntries(Object.entries(publicPolicySeo).map(([slug, [title, description]]) => [`/chinh-sach/${slug}`, [`${title} | Ecolink`, description]])),
  '/dich-vu-ho-tro': ['Dịch vụ hỗ trợ | Ecolink', pageDescriptions['/dich-vu-ho-tro']],
  '/giai-phau-benh': ['Thiết bị giải phẫu bệnh, nhuộm và quét tiêu bản | Ecolink', 'Xem thiết bị giải phẫu bệnh tại Ecolink, từ máy in mã vạch cassette và lam kính đến máy nhuộm hóa mô miễn dịch, dán lamen và quét tiêu bản.'],
  [histologyPath]: [histologyTitle + ' | Ecolink', histologyDescription],
  '/giam-dinh-hinh-su': ['Giám định, khoa học, kỹ thuật, hình sự | Ecolink', pageDescriptions['/giam-dinh-hinh-su']],
  '/kinh-hien-vi': ['Kính hiển vi quang học, kỹ thuật số và soi nổi | Ecolink', 'Xem các dòng kính hiển vi quang học, kỹ thuật số và soi nổi tại Ecolink. So sánh model, ứng dụng và cấu hình trước khi gửi yêu cầu tư vấn.'],
  '/vat-tu-tieu-hao': ['Vật tư tiêu hao mô học: lam kính, cassette, lamen | Ecolink', 'Xem lam kính, cassette mô, lamen và vật tư tiêu hao phục vụ giải phẫu bệnh tại Ecolink. Kiểm tra model, tính tương thích và gửi yêu cầu báo giá.'],
  '/hoa-chat': ['Hóa chất mô học và tế bào học: H&E, PAP, PAS | Ecolink', 'Tìm hóa chất cho mô học và tế bào học tại Ecolink, gồm Hematoxylin, Eosin, PAP và thuốc thử PAS. Đối chiếu quy cách, tài liệu hãng và yêu cầu báo giá.'],
  '/khang-the': ['Kháng thể hóa mô miễn dịch Vitro theo nhóm bệnh lý | Ecolink', 'Tra cứu nhóm kháng thể hóa mô miễn dịch Vitro theo marker, clone và nhóm bệnh lý tại Ecolink. Đối chiếu tài liệu hãng và yêu cầu tư vấn từng kháng thể.'],
  '/khang-the/khang-the-vitro': ['Kháng thể hóa mô miễn dịch Vitro | Ecolink', 'Tám nhóm kháng thể hóa mô miễn dịch theo danh mục Vitro: thần kinh, bệnh truyền nhiễm, mô mềm, tuyến yên, mô lympho, tiết niệu, phổi và tuyến giáp.'],
  ...Object.fromEntries(Object.entries(vitroPanelNames).map(([slug, name]) => [
    `/khang-the/khang-the-vitro/${slug}`,
    [`Kháng thể Vitro – ${name} | Ecolink`, slug === 'benh-truyen-nhiem'
      ? `Tìm hiểu nhóm kháng thể ${name.toLocaleLowerCase('vi')} của Vitro và gửi yêu cầu tư vấn tại Ecolink.`
      : `Xem danh sách kháng thể ${name.toLocaleLowerCase('vi')} theo tài liệu Vitro và gửi yêu cầu báo giá từng kháng thể tại Ecolink.`],
  ])),
  '/hoi-suc-tich-cuc': ['Đường tiếp cận mạch máu | Ecolink', pageDescriptions['/hoi-suc-tich-cuc']],
  '/hang-dai-dien': ['Hãng đại diện | Ecolink', 'Xem các hãng và đối tác đang được giới thiệu trên website Ecolink, cùng thông tin về lĩnh vực sản phẩm của từng hãng.'],
  '/tin-tuc': ['Tin tức và cập nhật | Ecolink', 'Tin tức về sản phẩm, thiết bị và giải pháp được Ecolink giới thiệu trong lĩnh vực khoa học và y tế.'],
  '/tim-kiem': ['Tìm kiếm | Ecolink', 'Tìm thiết bị, vật tư tiêu hao, hóa chất, kháng thể và bài viết giải pháp tại Ecolink.'],
}
const decorate = isProd ? presentation(distDir, uploadsDir) : html => html
if (isProd && fs.existsSync(path.join(distDir, 'index.html'))) {
  app.use((req,res,next) => req.path === '/index.html' ? res.redirect(301, '/') : next())
  app.use(express.static(distDir, {
    index: false,
    setHeaders(res, filePath) {
      if (path.dirname(filePath) === path.join(distDir,'responsive') && /^[a-f0-9]{64}\.(?:webp|jpg|png|avif|gif)$/.test(path.basename(filePath))) res.setHeader('Cache-Control','public, max-age=31536000, immutable')
      if (/^[a-f0-9]{64}\.(?:webp|png|gif)$/.test(path.basename(filePath)) && path.dirname(filePath) === path.join(distDir, 'webp')) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
      }
      if (filePath.startsWith(`${path.join(distDir, 'assets')}${path.sep}`)
        && /-[A-Za-z0-9_-]{8,}\.[A-Za-z0-9]+$/.test(path.basename(filePath))) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
      }
    },
  }))
  app.use(renderPublicPage)
}

function missingPage(res) {
  const page=fs.readFileSync(path.join(distDir,'index.html'),'utf8')
    .replace('<title>Ecolink</title>','<title>Không tìm thấy trang | Ecolink</title><meta name="robots" content="noindex,follow">')
    .replace('<div id="root"></div>','<div id="root"><main><h1>Không tìm thấy trang</h1><a href="/san-pham">Xem danh mục sản phẩm</a></main></div>')
  return res.set('X-Robots-Tag','noindex').set('Cache-Control','no-store').status(404).type('html').send(page)
}

function renderPublicPage(req, res, next) {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next()
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next()
    const match = req.originalUrl.split('?')[0].match(/^\/san-pham\/([^/]+)$/)
    const product = match ? findSeoProductBySlug(decodeURIComponent(match[1])) : null
    const newsMatch = req.path.match(/^\/tin-tuc\/([^/]+)$/)
    const article = newsMatch ? newsStore.findPublished(newsMatch[1]) : null
    if (article && newsMatch[1] !== article.slug) return res.redirect(301, '/tin-tuc/' + encodeURIComponent(article.slug))
    const lookup = Object.hasOwn(catalogLookups, req.path) ? catalogLookups[req.path] : null
    const categorySeo = lookup ? {title: lookup.title + ' | Ecolink', description:lookup.description}
      : publicCategorySubpagePattern.test(req.path)
        ? resolvePublicCategorySeo(req.path, readCategories(), readMicroscopeCategories()) : null
    if (!product && match) return missingPage(res)
    if (!article && newsMatch) return missingPage(res)
    if (!product && !article && !categorySeo && !staticSeo[req.path]
      && req.path !== '/san-pham-chi-tiet' && req.path !== '/LaserSlide'
      && !/^\/admin(?:\/|$)/.test(req.path)) {
      res.set('X-Robots-Tag', 'noindex')
      return missingPage(res)
    }
    let html = fs.readFileSync(path.join(isProd ? distDir : root, 'index.html'), 'utf-8')
    const isNews = req.path === '/tin-tuc'
    const installationNews = isNews && req.query['chu-de'] === 'lap-dat'
    const filteredNews = isNews && Boolean(req.query.q || req.query.category || installationNews)
    if ((product || article)?.editorial?.noindex || filteredNews) {
      res.set('X-Robots-Tag','noindex, follow')
      html = html.replace('</head>', '<meta name="robots" content="noindex,follow"></head>')
    }
    const scopeRows = /^\/kinh-hien-vi(?:\/|$)/.test(req.path) ? publicProductLinksForPath(req.path) : undefined
    const scopeMeta = scopeRows && scopeMetadata(req.path,scopeRows)
    if (product) {
      const canonical = `${SITE_URL}${product.canonicalPath}`
      const detail = publicProductDetail(product)
      const image = product.editorial?.ogImage ? new URL(product.editorial.ogImage, SITE_URL).href : productSeoImageUrls(detail, SITE_URL)[0] || ''
      const schema = buildProductSeoSchema(detail, SITE_URL, detail.breadcrumbs)
      const head = `<meta name="description" content="${escapeHtml(detail.seoDescription)}"><link rel="canonical" href="${escapeHtml(canonical)}"><meta property="og:title" content="${escapeHtml(detail.seoTitle)}"><meta property="og:description" content="${escapeHtml(detail.seoDescription)}"><meta property="og:url" content="${escapeHtml(canonical)}">${image ? `<meta property="og:image" content="${escapeHtml(image)}">` : ''}<script type="application/ld+json" data-ecolink-seo="true">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>`
      html = html.replace('<title>Ecolink</title>', () => `<title>${escapeHtml(detail.seoTitle)}</title>`)
      html = html.replace('</head>', () => `${head}</head>`)
      html = withInitialDetail(html, 'product', detail)
      html = html.replace('<div id="root"></div>', () => `<div id="root">${renderProductInitialHtml(detail, SITE_URL, detail.related)}</div>`)
    } else if (article) {
      const currentArticle = publicNewsArticle(article)
      html = withInitialDetail(html, 'article', currentArticle)
      const title = article.editorial?.seoTitle || `${article.editorial?.heading || article.title} | Ecolink`
      const canonical = `${SITE_URL}/tin-tuc/${article.slug}`
      const schema = buildArticleSeoSchema(currentArticle, SITE_URL)
      const image = article.editorial?.ogImage ? new URL(article.editorial.ogImage, SITE_URL).href : schema['@graph'][0].image || ''
      const head = `<meta name="description" content="${escapeHtml(article.editorial?.seoDescription || article.excerpt)}"><link rel="canonical" href="${escapeHtml(canonical)}"><meta property="og:type" content="article"><meta property="og:title" content="${escapeHtml(title)}"><meta property="og:description" content="${escapeHtml(article.editorial?.seoDescription || article.excerpt)}"><meta property="og:url" content="${escapeHtml(canonical)}">${image ? `<meta property="og:image" content="${escapeHtml(image)}">` : ''}<script type="application/ld+json" data-ecolink-seo="true">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>`
      html = html.replace('<title>Ecolink</title>', () => `<title>${escapeHtml(title)}</title>`)
      html = html.replace('</head>', () => `${head}</head>`)
      html = html.replace('<div id="root"></div>', () => `<div id="root">${renderNewsInitialHtml(currentArticle)}</div>`)
    } else if (categorySeo && !categorySeo.redirect) {
      const { title, description } = scopeMeta || categorySeo
      const canonical = `${SITE_URL}${req.path}`
      const emptyCategory = !hasPublicCategoryProducts(req.path, allSeoProducts({ activeOnly: true }))
      if (lookup || emptyCategory) res.set('X-Robots-Tag', 'noindex, follow')
      const head = `<meta name="description" content="${escapeHtml(description)}">${lookup || emptyCategory ? '<meta name="robots" content="noindex,follow">' : ''}<link rel="canonical" href="${escapeHtml(canonical)}"><meta property="og:title" content="${escapeHtml(title)}"><meta property="og:description" content="${escapeHtml(description)}"><meta property="og:url" content="${escapeHtml(canonical)}">`
      html = html.replace('<title>Ecolink</title>', () => `<title>${escapeHtml(title)}</title>`)
      html = html.replace('</head>', () => `${head}</head>`)
      const guide = categoryGuide(req.path)
      if (guide) html = withInitialDetail(html, 'category-guide', { slug: req.path, guide })
      html = html.replace('<div id="root"></div>', () => `<div id="root">${categoryHtml(req.path, title.split(' | ')[0], description, scopeRows || publicProductLinksForPath(req.path), lookup ? [{href:lookup.parent,name:lookup.parentLabel},{href:'/lien-he',name:'Liên hệ Ecolink'}] : publicCategoryLinksForPath(req.path), guide)}</div>`)
    } else if (staticSeo[req.path]) {
      const [baseTitle, baseDescription] = scopeMeta ? [scopeMeta.title,scopeMeta.description] : staticSeo[req.path]
      const directory = directoryFor(req.path)
      if (directory) {
        const data = JSON.stringify(directory).replace(/</g, '\\u003c')
        html = html.replace('</body>', () => '<script type="application/json" id="ecolink-directory">' + data + '</script></body>')
      }
      const searchPage = req.path === '/tim-kiem'
      if (searchPage) res.set('X-Robots-Tag', 'noindex, follow')
      const requestedNewsPage = Number(req.query.page)
      const totalNewsPages = Math.max(1, Math.ceil(newsStore.published().length / 6))
      if (isNews && !filteredNews && req.query.page !== undefined) {
        if (!Number.isInteger(requestedNewsPage) || requestedNewsPage < 1 || requestedNewsPage > totalNewsPages)
          return res.set('X-Robots-Tag','noindex').sendStatus(404)
        if (requestedNewsPage === 1) return res.redirect(301, '/tin-tuc')
      }
      const newsPage = isNews && !filteredNews && Number.isInteger(requestedNewsPage) && requestedNewsPage > 1
        ? Math.min(requestedNewsPage, totalNewsPages) : 1
      const title = installationNews ? installationNewsHeading + ' | Ecolink' : newsPage > 1 ? `Tin tức và cập nhật - Trang ${newsPage} | Ecolink` : baseTitle
      const description = installationNews ? installationNewsDescription : newsPage > 1 ? `Trang ${newsPage} của mục tin tức Ecolink: thông tin về thiết bị, sản phẩm và giải pháp khoa học, y tế.` : baseDescription
      const canonical = `${SITE_URL}${req.path}${newsPage > 1 ? `?page=${newsPage}` : ''}`
      const head = `<meta name="description" content="${escapeHtml(description)}">${searchPage ? '<meta name="robots" content="noindex,follow">' : ''}<link rel="canonical" href="${escapeHtml(canonical)}"><meta property="og:title" content="${escapeHtml(title)}"><meta property="og:description" content="${escapeHtml(description)}"><meta property="og:url" content="${escapeHtml(canonical)}">`
      html = html.replace('<title>Ecolink</title>', () => `<title>${escapeHtml(title)}</title>`)
      html = html.replace('</head>', () => `${head}</head>`)
      if (isNews) {
        const articles = newsStore.published()
        const params = new URLSearchParams(req.originalUrl.split('?').slice(1).join('?'))
        const options = filteredNews ? {
          heading: installationNews ? installationNewsHeading : undefined,
          intro: installationNews ? installationNewsDescription : undefined,
          pageHref: (page) => newsListingHref(page, params),
        } : undefined
        const results = filteredNews ? filterNewsListing(articles, params) : articles
        const page = filteredNews && Number.isInteger(requestedNewsPage) ? requestedNewsPage : newsPage
        html = html.replace('<div id="root"></div>', () => `<div id="root">${renderNewsIndexInitialHtml(results.map(item=>publicImages(item)), page, 6, options)}</div>`)
      } else if (req.path === histologyPath) {
        const groups = publicCategoryLinksForPath(histologyPath)
        const filter = groups.find(group => group.slug === cmsEquipmentSlug(req.query.nhom))
        const products = publicProductLinksForPath(histologyPath, filter?.slug)
        const content = categoryHtml(histologyPath, histologyTitle, histologyIntro, products, groups, undefined, filter?.slug)
        html = html.replace('<div id="root"></div>', () => '<div id="root">' + content + '</div>')
      } else if (req.path === '/san-pham' || Object.values(publicCategoryBases).includes(req.path) || req.path === '/kinh-hien-vi' || req.path === '/khang-the/khang-the-vitro') {
        const heading = req.path === '/giai-phau-benh' ? 'Thiết bị giải phẫu bệnh' : title.split(' | ')[0]
        html = html.replace('<div id="root"></div>', () => `<div id="root">${categoryHtml(req.path, heading, description, scopeRows || publicProductLinksForPath(req.path), publicCategoryLinksForPath(req.path))}</div>`)
      } else {
        const panelSlug = req.path.startsWith('/khang-the/khang-the-vitro/') ? req.path.split('/').at(-1) : ''
        const names = panelSlug ? readJsonFile(vitroAntibodyNamesFile, {})[panelSlug] || [] : []
        const policies = req.path.startsWith('/chinh-sach') ? readJsonFile(sitePoliciesFile, []) : []
        const policySlug = req.path.startsWith('/chinh-sach/') ? req.path.split('/').at(-1) : ''
        html = html.replace('<div id="root"></div>', () => `<div id="root">${renderStaticInitialHtml(req.path, title, description, {
          heading: vitroPanelNames[panelSlug] || ({'/gioi-thieu':'GIỚI THIỆU ECOLINK','/lien-he':'Liên hệ'})[req.path],
          products: directory?.groups[0].links || [],
          articles: directory?.groups[1]?.links || [],
          brands: req.path === '/hang-dai-dien' ? readBrands().filter((brand) => brand.status === 'active') : [],
          policies: req.path === '/chinh-sach' ? policies.map((policy) => ({ name: policy.title, summary: policy.summary, href: `/chinh-sach/${policy.slug}` })) : [],
          policy: policySlug ? policies.find((policy) => policy.slug === policySlug) : null,
          panelLinks: req.path === '/khang-the/khang-the-vitro' ? Object.entries(vitroPanelNames).map(([slug, name]) => ({ name, href: `/khang-the/khang-the-vitro/${slug}` })) : [],
          panel: vitroPanels.find((panel) => panel.slug === panelSlug),
          antibodyNames: Array.isArray(names) ? names : [],
        })}${vitroPanelNames[panelSlug] ? trailHtml(req.path, vitroTrail(vitroPanelNames[panelSlug])) : ''}</div>`)
      }
    }
    if (!html.includes('property="og:image"') && (staticSeo[req.path] || categorySeo || product || article)) {
      const image = new URL(sharingImage(req.path), SITE_URL).href
      html = html.replace('</head>', () => `<meta property="og:image" content="${escapeHtml(image)}"></head>`)
    }
    if (product && (product.type==='microscope' || comparisonScope(product)) || scopeMeta) {
      const tags = [...html.matchAll(/<meta property="og:(title|description|image)" content="([^"]*)">/g)]
        .map(([,key,value])=>'<meta name="twitter:'+key+'" content="'+value+'">').join('')
      html = html.replace('</head>',()=>'<meta name="twitter:card" content="summary_large_image">'+tags+'</head>')
    }
    if (req.path.startsWith('/admin/') || req.path === '/admin' || req.path === '/san-pham-chi-tiet') {
      res.set('X-Robots-Tag', 'noindex, follow')
      html = html.replace('</head>', '<meta name="robots" content="noindex,follow"></head>')
    }
    html = html.replace('</head>', () => `<script type="application/ld+json" data-ecolink-organization="true">${JSON.stringify(buildOrganizationSeoSchema(SITE_URL)).replace(/</g, '\\u003c')}</script><script type="application/ld+json" data-ecolink-website="true">${JSON.stringify(buildWebsiteSeoSchema(SITE_URL)).replace(/</g, '\\u003c')}</script></head>`)
    html = html.replace(/\bhref="([^"]+)"/g, (tag, value) => {
      const decoded = value.replaceAll('&amp;', '&')
      const mapped = publicLink(decoded)
      return mapped === decoded ? tag : 'href="' + escapeHtml(mapped) + '"'
    })
    if (renderingBatch) return html
    if (!req.path.startsWith('/admin')) {
      const views=publicPlacements()
      if (views.microscopes) {
        const data=placementSnapshot(views)
        html=html.replace('</head>',()=>'<script type="application/json" id="product-placements">'+JSON.stringify(data).replace(/</g,'\\u003c')+'</script></head>')
      }
      html = html.replace('</head>', () => '<script type="application/json" id="scope-menu">'+scopeMenuJson()+'</script></head>')
    }
    res.set('Cache-Control','no-cache').type('text/html; charset=utf-8').send(encode(req,res,decorate(html,req.path)))
}
function publicVersions() {
  renderingBatch = {}
  try {
    const {urls,keys}=sitemapEntries()
    renderingBatch.urls=urls
    return [...urls].map(([url,initial])=>{
      const page = new URL(url,SITE_URL)
      const req = {method:'GET',path:page.pathname,originalUrl:url,query:Object.fromEntries(page.searchParams)}
      const html=renderPublicPage(req,{set(){return this}},()=>{throw Error('Not rendered: '+url)})
      return {key:keys.get(url),url,initial,hash:fingerprint(html)}
    })
  } finally { renderingBatch = undefined }
}

// CLI runs under the same lock as admin. A deploy supplies its real activation
// instant once. Ordinary processes never substitute their boot time.
const action=process.argv[2]
if (!action) revisions.exclusive(()=>{
  initializingCatalog = true
  try {readCategories();readMicroscopeCategories()} finally {initializingCatalog = false}
})
if (['--preview','--activate','--seed','--rollback'].includes(action)) {
  revisions.exclusive(()=>{
    const old = revisions.read()
    const entries=publicVersions()
    const journal=path.join(dataDir,'release-revisions.json')
    if(action==='--rollback'){
      const {before,after}=JSON.parse(fs.readFileSync(journal,'utf8'))
      const restored={...old}
      for(const key of new Set([...Object.keys(before),...Object.keys(after)])){
        if(JSON.stringify(old?.[key])!==JSON.stringify(after[key]))continue
        if(before[key])restored[key]=before[key]
        else delete restored[key]
      }
      revisions.save(restored)
      return
    }
    if(action==='--seed'){
      if(old) return
      const baseline=JSON.parse(fs.readFileSync(process.argv[3],'utf8'))
      // An optional, operator-reviewed list of verified publication dates.
      // Never restore a stale date after the underlying page changed.
      const proof=process.argv[4]?JSON.parse(fs.readFileSync(process.argv[4],'utf8')):{}
      for(const [url,p] of Object.entries(proof)){
        if(!baseline[url] || p.hash!==baseline[url].hash || !validTime(p.date) || !p.evidence?.trim())throw Error('Invalid date evidence '+url)
      }
      const records=entries.filter(e=>Object.hasOwn(baseline,e.url)).map(e=>({...e,hash:baseline[e.url].hash,
        initial:proof[e.url]?.date ?? (e.key.startsWith('article:')?baseline[e.url].date:null)}))
      if(records.length!==Object.keys(baseline).length)throw Error('Baseline paths changed')
      revisions.save(revise(null,records))
      return
    }
    if(!old)throw Error('Seed public revisions first')
    const token=digest([old,entries.map(({key,url,hash})=>[key,url,hash])])
    if(action==='--activate' && process.argv[3] && process.argv[3]!==token)throw Error('Public data changed since preview')
    const after=revise(old,entries,action==='--activate'?new Date().toISOString():null)
    const changed=Object.keys(after).filter(k=>after[k].hash!==old[k]?.hash || after[k].url!==old[k]?.url)
    console.log(JSON.stringify({token,changed:changed.map(k=>after[k].url),removed:Object.keys(old).filter(k=>!after[k]).map(k=>old[k].url)}))
    if(action==='--activate' && digest(after)!==digest(old)){
      writeJsonFileAtomic(journal,{before:old,after})
      revisions.save(after)
    }
  })
} else {
if (isProd && fs.existsSync(path.join(distDir,'index.html'))) revisions.exclusive(()=>{
  if (!revisions.read()) revisions.save(revise(null,publicVersions()))
})
const port = Number(process.env.API_PORT) || 5175
const bindHost = process.env.API_HOST || '0.0.0.0'
app.listen(port, bindHost, () => {
  console.log(`API server running on http://${bindHost}:${port}`)
  logAdminAuthStartup()
  if (isProd && fs.existsSync(path.join(distDir, 'index.html'))) {
    console.log('Serving SPA from dist/')
  }
})
}
