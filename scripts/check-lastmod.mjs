import { additions } from './pathology-release.mjs'
// Compare an activation trial (ledger) or the actual HTTP response with the running predecessor.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { validTime } from '../server/public-revisions.js'

const [before, preview, result] = process.argv.slice(2, 5).map(file => JSON.parse(fs.readFileSync(file, 'utf8')))
const trial = process.argv[5] === '--ledger'
const after = trial
  ? Object.fromEntries(Object.values(result).map(({ url, hash, modified }) => [url, { hash, date: modified }]))
  : result

assert.ok(Object.keys(before).length > 0)
assert.deepEqual(preview.removed, [])
assert.deepEqual(Object.keys(after).sort(), [...Object.keys(before), ...(process.argv.includes('--pathology') ? additions : [])].sort(), 'Unexpected sitemap URL change')
const changed = new Set(preview.changed)
let filled = 0
for (const [url, { date, hash }] of Object.entries(after)) {
  const old = before[url] || {}
  assert.ok(validTime(date), 'Missing or invalid lastmod ' + url)
  assert.equal(changed.has(url), old.hash !== hash, 'Unexpected content change ' + url)
  if (changed.has(url)) {
    if (!old.date) filled++
    else assert.ok(Date.parse(date) > Date.parse(old.date), 'Stale lastmod ' + url)
  } else {
    assert.equal(date, old.date, 'Unchanged page was redated ' + url)
  }
}
console.log(trial ? 'TRIAL_SITEMAP_OK' : 'SITEMAP_OK', Object.keys(after).length, 'FILLED', filled, 'UPDATED', changed.size, 'MISSING', 0)
