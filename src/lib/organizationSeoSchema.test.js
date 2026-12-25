import assert from 'node:assert/strict'
import test from 'node:test'
import { buildOrganizationSeoSchema, buildWebsiteSeoSchema } from './organizationSeoSchema.js'

test('website and organization share stable identifiers', () => {
  const organization = buildOrganizationSeoSchema('https://eco-link.vn')
  const website = buildWebsiteSeoSchema('https://eco-link.vn')
  assert.equal(organization['@id'], 'https://eco-link.vn/#organization')
  assert.equal(website['@id'], 'https://eco-link.vn/#website')
  assert.deepEqual(website.publisher, { '@id': organization['@id'] })
})
