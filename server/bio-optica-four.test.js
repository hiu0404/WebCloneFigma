import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { profiles, reviewedModel } from './bio-optica-four.js'
import { update } from '../scripts/bio4-release.mjs'

test('four distinct Bio-Optica covers have the declared WebP dimensions',()=>{
  const photos=new Set()
  for (const p of Object.values(profiles)) {
    const data=fs.readFileSync(new URL('../public/uploads/product-covers/'+p.image.split('/').pop(),import.meta.url))
    assert.equal(data.toString('ascii',8,12),'WEBP')
    const dimensions=data.toString('ascii',12,16)==='VP8X'
      ? [data.readUIntLE(24,3)+1,data.readUIntLE(27,3)+1]
      : [data.readUInt16LE(26)&16383,data.readUInt16LE(28)&16383]
    assert.deepEqual(dimensions,p.size)
    photos.add(data.toString('base64'))
  }
  assert.equal(photos.size,4)
})

test('an edited, missing or duplicated four-model record stops the batch',()=>{
  const [id,p]=Object.entries(profiles)[0]
  const edited={id,brand:'Bio-Optica',...p,imageUrl:p.previous,status:'active',
    equipmentScope:'pathology',specs:'Chỉnh sửa',description:'Thông tin mới'}
  assert.equal(reviewedModel(edited),undefined)
  assert.throws(()=>update([]))
  assert.throws(()=>update([edited]))
  assert.throws(()=>update([edited,edited]))
  assert.equal(edited.imageUrl,p.previous)
})
