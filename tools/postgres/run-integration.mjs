import EmbeddedPostgres from 'embedded-postgres'
import { randomBytes } from 'node:crypto'
import { mkdtemp, mkdir } from 'node:fs/promises'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = fileURLToPath(new URL('../..', import.meta.url))
const runs = path.join(root, 'tools', 'postgres', '.runs')
await mkdir(runs, { recursive: true })
const directory = await mkdtemp(path.join(runs, 'cluster-'))
const password = randomBytes(24).toString('hex')
const port = Number(process.env.TEST_POSTGRES_PORT || 55439)
const pg = new EmbeddedPostgres({ databaseDir: directory, user: 'postgres',
  password, port, persistent: true, onLog: () => {}, onError: console.error })
let started = false
try {
  await pg.initialise()
  await pg.start()
  started = true
  const python = path.join(root, '.venv', process.platform === 'win32' ? 'Scripts/python.exe' : 'bin/python')
  const url = `postgresql+psycopg://postgres:${password}@127.0.0.1:${port}/postgres`
  const code = await new Promise((resolve, reject) => {
    const child = spawn(python, ['-m', 'pytest', 'backend/tests/test_postgresql_live.py', '-q'],
      { cwd: root, stdio: 'inherit', env: { ...process.env, TEST_POSTGRES_URL: url } })
    child.on('error', reject)
    child.on('exit', resolve)
  })
  process.exitCode = code ?? 1
} finally {
  if (started) await pg.stop()
  console.log('Local PostgreSQL test cluster stopped. Files retained at', directory)
}

