import { additions } from './pathology-release.mjs'
// Compare an activation trial (ledger) or the actual HTTP response with the running predecessor.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { validTime } from '../server/public-revisions.js'

let [before, preview, result] = process.argv.slice(2, 5).map(file => JSON.parse(fs.readFileSync(file, 'utf8')))
const trial = process.argv.includes('--ledger')
const after = trial
  ? Object.fromEntries(Object.values(result).map(({ url, hash, modified }) => [url, { hash, date: modified }]))
  : result

assert.ok(Object.keys(before).length > 0)
assert.deepEqual(preview.removed, [])
if (process.argv.includes('--url-vi')) {
  const approved = JSON.parse(fs.readFileSync(new URL('../reports/url-vi/verification.json', import.meta.url), 'utf8'))
  const moves = new Map(approved.redirects.map(({before,after})=>[before,after]))
  assert.equal(moves.size,15)
  for (const [source,target] of moves) {
    assert.ok(Object.hasOwn(before,source), 'Approved source URL missing ' + source)
    assert.ok(!Object.hasOwn(before,target), 'Approved target already exists ' + target)
    assert.ok(preview.changed.includes(target), 'Missing revision for migrated URL ' + target)
  }
  const projected = Object.entries(before).map(([url,record])=>[moves.get(url) || url,record])
  before = Object.fromEntries(projected)
  assert.equal(Object.keys(before).length,projected.length,'Duplicate projected sitemap URL')
}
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
