import assert from 'node:assert/strict'
import fs from 'node:fs'
import { pathToFileURL } from 'node:url'

export const targets = [
  [
    "Trimming Tech 150",
    "ban-phau-tich-trimming-tech-150",
    "trimmingtech",
    "1798452438652_bio-optica-trimming-tech-150.jpeg",
    "Trimmingtech150_en",
    "Bàn phẫu tích bệnh phẩm Bio-Optica Trimming Tech 150"
  ],
  [
    "Trimming Tech 180",
    "ban-phau-tich-trimming-tech-180",
    "trimmingtech",
    "1798452528112_bio-optica-trimming-tech-180.jpeg",
    "Trimmingtech180_en",
    "Bàn phẫu tích bệnh phẩm Bio-Optica Trimming Tech 180"
  ],
  [
    "B-MACRO",
    "camera-chup-anh-dai-the-b-macro",
    "trimmingtech",
    "1798452558283_bio-optica-b-macro.jpeg",
    "SistemaAcquisizioneImmagini_en",
    "Camera chụp ảnh đại thể Bio-Optica B-MACRO"
  ],
  [
    "WB100",
    "be-cang-mo-tron-wb100",
    "tissue-tension",
    "1798452587962_bio-optica-wb100.jpeg",
    "Bagno100_en",
    "Bể căng mô tròn Bio-Optica WB100"
  ],
  [
    "B-Print C",
    "may-in-laser-cassette-b-print-c",
    "laser-cassette",
    "1798452619257_bio-optica-b-print-c.jpeg",
    "B-PRINT%20C%20TDS_En",
    "Máy in laser cassette Bio-Optica B-Print C"
  ]
]
export const additions = targets.map(([,slug]) => '/san-pham/' + slug)

export function publish(records) {
  const changes = new Set()
  for (const [model, slug, group, image, doc, title] of targets) {
    const matched = records.filter(p => p.slug === slug || p.legacySlugs?.includes(slug) ||
      (p.brand === 'Bio-Optica' && p.model === model))
    assert.equal(matched.length, 1, 'Missing or duplicate ' + slug)
    const [p] = matched
    assert.ok(p.id && records.filter(row=>row.id===p.id).length===1)
    assert.deepEqual([p.model,p.slug,p.categorySlug,p.title,p.brand,p.status,p.parentCategorySlug || p.category],
      [model,slug,group,title,'Bio-Optica','draft','equipment'], slug)
    assert.equal(p.imageUrl, '/uploads/products/' + image)
    assert.equal(p.pdfUrl, 'https://bio-optica.it/ftp/Sito/technical_datasheet/' + doc + '.pdf')
    assert.ok(!p.editorial?.noindex && p.description && p.specs && p.shortDescription && p.seoTitle && p.seoDescription)
    assert.equal(p.faqs.filter(f=>f.enabled !== false && f.sourceUrl?.startsWith('https://bio-optica.it/')).length, 2)
    changes.add(p.id)
  }
  assert.equal(changes.size, targets.length)
  return records.map(p => changes.has(p.id) ? {...p, equipmentScope:'pathology',status:'active'} : p)
}

// Run on a private copy first. The live switch and rollback are done with PM2 stopped.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = 'server/data/products.json'
  const original = fs.readFileSync(process.argv[2], 'utf8')
  const next = publish(JSON.parse(original))
  const result = JSON.stringify(next, null, 2) + '\n'
  const current = fs.readFileSync(file,'utf8')
  if (process.argv[3] === '--restore') {
    if (current !== original) {
      assert.equal(current === result, true, 'CMS has changed since activation. Preserve edits for review.')
      replace(original)
    }
  } else {
    assert.ok(current === original, 'CMS changed before activation')
    for (const [,,,image] of targets) assert.ok(fs.statSync('public/uploads/products/'+ image).size > 0)
    replace(result)
  }
  function replace(text) {
    const tmp = file + '.publish-' + process.pid
    fs.writeFileSync(tmp,text,{mode:fs.statSync(file).mode & 0o777,flag:'wx'})
    fs.renameSync(tmp,file)
  }
  console.log('PATHOLOGY_RECORDS_OK', targets.length, 'TOTAL', next.length)
}
