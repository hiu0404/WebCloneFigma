import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

// A generated variant can outlive its last catalog reference. Validate the
// current page assets and the complete build manifest as separate sets.
export async function verifyReleaseMedia({ base, imageChecks, pages }, sources, root, read) {
  const checked = new Map(imageChecks.map(item => [item.url, item]))
  for (const page of pages) {
    for (const url of page.images) {
      assert.equal(checked.get(url)?.status, 200, 'Missing page image: ' + url)
    }
  }
  for (const item of imageChecks) assert.equal(item.status, 200, item.url)
  let bytes = 0, listed = 0
  for (const entry of Object.values(sources)) {
    const format = entry.format || 'webp'
    const file = (entry.sha256 || entry) + '.' + format
    assert.match(file, /^[a-f0-9]{64}\.(?:webp|gif|png)$/)
    const url = base + '/webp/' + file
    const response = await read(url)
    assert.equal(response.status, 200, url)
    assert.equal(response.headers.get('content-type')?.split(';')[0], 'image/' + format, url)
    const data = Buffer.from(await response.arrayBuffer())
    assert.ok(data.length > 0 && data.length < 1000000, url)
    assert.ok(data.equals(fs.readFileSync(path.join(root, 'dist/webp', file))), 'Build mismatch: ' + url)
    if (checked.has(url)) listed++
    bytes += data.length
  }
  return { verified: Object.keys(sources).length, listed, bytes }
}
