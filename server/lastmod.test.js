import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { renderStaticInitialHtml } from './public-seo.js'
import { fingerprint, revise } from './public-revisions.js'

const read = file => JSON.parse(fs.readFileSync(new URL('../src/data/' + file, import.meta.url), 'utf8'))
const html = (path, options) => renderStaticInitialHtml(path, 'Title', 'Description', options)
const hash = (path, options) => fingerprint(html(path, options))

test('contact FAQ and privacy sections are in the page revision, even without JavaScript', () => {
  for (const faq of read('contactContent.json').faqs) assert.ok(html('/lien-he').includes(faq.answer))
  assert.equal(html('/chinh-sach-bao-mat').match(/<section>/g).length, 8)
})

test('each policy body and the summaries on the index participate in revisions', () => {
  const policies = read('sitePolicies.json')
  assert.equal(policies.length, 8)
  for (const policy of policies) {
    const href = '/chinh-sach/' + policy.slug
    const summary = text => hash('/chinh-sach', { policies: [{ href, name: policy.title, summary: text }] })
    assert.notEqual(summary(policy.summary), summary('Updated'))
    const edited = structuredClone(policy)
    edited.sections[0].paragraphs.push('Updated')
    assert.notEqual(hash(href, {policy}), hash(href, {policy: edited}))
  }
})

test('panel description and verified documents are tracked, with no unverified PDF', () => {
  const panels = read('vitroPanels.json')
  assert.equal(panels.length, 8)
  for (const panel of panels) {
    const url = '/khang-the/khang-the-vitro/' + panel.slug
    const options = { panel, antibodyNames: panel.pdf ? ['Test'] : [] }
    assert.notEqual(hash(url, options), hash(url, { ...options, panel: {...panel, description: 'Updated'} }))
    if (panel.pdf) assert.ok(html(url, options).includes(panel.pdf))
    else assert.doesNotMatch(html(url, options), /\.pdf/i)
  }
})

test('brand edits update lastmod once, ignoring save timestamps and unsafe markup', () => {
  const url = '/hang-dai-dien'
  const entry = values => [{ key: url, url, hash: hash(url, { brands: [{name:'Test', ...values}] }) }]
  const first = revise(null, entry({}))
  const change = { description: '<script>1</script>', url: 'javascript:1' }
  assert.doesNotMatch(html(url, { brands: [{ name: 'Test', ...change }] }), /<script>|javascript:/)
  const second = revise(first, entry(change), '2025-01-01')
  assert.equal(second[url].modified, '2025-01-01')
  assert.deepEqual(revise(second, entry({...change, updatedAt: 12}), '2025-02-01'), second)
  for (const edit of [{imageUrl:'/uploads/logo.png'}, {url:'https://example.com'}]) {
    assert.equal(revise(second, entry({...change, ...edit}), '2025-02-01')[url].modified, '2025-02-01')
  }
})
