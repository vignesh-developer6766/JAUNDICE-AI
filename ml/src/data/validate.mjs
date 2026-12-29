import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

export const columns = ['age', 'gender', 'total_bilirubin', 'direct_bilirubin',
  'alkaline_phosphatase', 'alt', 'ast', 'total_proteins', 'albumin',
  'albumin_globulin_ratio', 'target']

// UCI's headerless ILPD uses unquoted comma-separated fields.
export function validate(text) {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter(line => line.trim())
  const missing = Object.fromEntries(columns.map(name => [name, 0]))
  const classes = { '1': 0, '2': 0 }
  const errors = []
  const unique = new Set()
  const uniqueClasses = { '1': 0, '2': 0 }
  for (const [index, line] of lines.entries()) {
    const cells = line.split(',').map(cell => cell.trim())
    if (cells.length !== columns.length || line.includes('"')) {
      errors.push({ row: index + 1, issue: 'Expected 11 unquoted fields' })
      continue
    }
    let valid = true
    cells.forEach((cell, i) => {
      if (cell === '') { missing[columns[i]]++; return }
      const okay = i === 1 ? ['Male', 'Female'].includes(cell)
        : i === 10 ? ['1', '2'].includes(cell)
        : Number.isFinite(Number(cell)) && Number(cell) >= 0
      if (!okay) { valid = false; errors.push({ row: index + 1, issue: `Invalid ${columns[i]}` }) }
    })
    if (cells[1] === '' || cells[10] === '') {
      valid = false; errors.push({ row: index + 1, issue: 'Missing gender or target' })
    }
    if (!valid) continue
    classes[cells[10]]++
    const key = JSON.stringify(cells.map((cell, i) => i === 1 || cell === '' ? cell : Number(cell)))
    if (!unique.has(key)) { unique.add(key); uniqueClasses[cells[10]]++ }
  }
  return { rows: lines.length, validRows: classes['1'] + classes['2'], classes, missing,
    uniqueValidRows: unique.size, duplicateValidRows: classes['1'] + classes['2'] - unique.size,
    uniqueClasses, errors }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..')
  const input = resolve(root, 'data/ilpd/raw/ilpd.csv')
  const bytes = readFileSync(input)
  const result = validate(bytes.toString('utf8'))
  const report = { source: 'UCI ILPD 225', sha256: createHash('sha256').update(bytes).digest('hex'),
    ...result, paperBriefExpected: { rows: 583, classes: { '1': 416, '2': 167 }, uniqueRows: 570, uniqueClasses: { '1': 406, '2': 164 } } }
  const output = resolve(root, 'ml/reports')
  mkdirSync(output, { recursive: true })
  writeFileSync(resolve(output, 'ilpd_validation.json'), JSON.stringify(report, null, 2) + '\n')
  console.log(JSON.stringify(report, null, 2))
  if (result.errors.length || !result.rows) process.exitCode = 1
}

