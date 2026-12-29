import assert from 'node:assert/strict'
import { test } from 'node:test'
import { matchesSiteSearch, siteSearchRank } from './siteSearch.js'

test('Vietnamese spellings, equivalents and product models can be combined', () => {
  const title = 'Máy xử lý mô bệnh phẩm Bio-Optica B-PRO450'
  for (const query of ['máy xử lý mô', 'may xu ly mo', 'máy chuyển mô', 'tissue processor', 'B PRO 450', 'tissue processor BPRO450']) {
    assert.ok(matchesSiteSearch(query,title), query)
  }
  assert.ok(matchesSiteSearch('coverslipper IPI', 'Máy dán lam kính IPI Pathomat'))
  assert.ok(matchesSiteSearch('digital microscope', 'Kính hiển vi kỹ thuật số Leica DVM6 A'))
  assert.ok(matchesSiteSearch('IHC', 'Máy nhuộm hóa mô miễn dịch VitroStainer'))
  assert.ok(!matchesSiteSearch('slide printer','Máy in mã vạch cassette UC-160'))
  assert.ok(!matchesSiteSearch('grossing station','Máy nhuộm hóa mô miễn dịch VitroStainer'))
  assert.ok(siteSearchRank('UC160', 'Máy in cassette Citotest', ['UC-160']) >
    siteSearchRank('UC160', 'Bài viết về UC-160'))
})
