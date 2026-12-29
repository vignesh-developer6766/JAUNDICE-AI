import test from 'node:test'
import assert from 'node:assert/strict'
import { validate } from '../src/data/validate.mjs'

// Synthetic rows exercise validation only and are not research data.
test('counts duplicate records and missing numeric fields', () => {
  const row = '40,Male,1,0.2,100,20,22,7,4,,1'
  const result = validate(`${row}\n${row}\n`)
  assert.equal(result.rows, 2)
  assert.equal(result.duplicateValidRows, 1)
  assert.equal(result.missing.albumin_globulin_ratio, 2)
  assert.equal(result.errors.length, 0)
})
test('rejects invalid categories and malformed rows', () => {
  const result = validate('40,Unknown,1,0.2,100,20,22,7,4,1,1\nbad')
  assert.equal(result.validRows, 0)
  assert.equal(result.errors.length, 2)
})
