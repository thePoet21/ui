import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { queue, runAgent } from '../src/agents.js'

const page = { view: 'home', file: 'resources/js/Pages/Home.jsx', todos: ['x'] }

function project() {
  const root = mkdtempSync(join(tmpdir(), 'b2r-'))
  mkdirSync(join(root, 'resources/js/Pages'), { recursive: true })
  writeFileSync(join(root, page.file), '// TODO(blade2react): x\n')
  execFileSync('git', ['init', '-q', root])
  return root
}
/** A stand-in agent: runs a line of Node in the project. */
const fake = (script) => ({ fake: () => [process.execPath, ['-e', script]] })
const run = (root, script) => runAgent(root, [page], { agent: 'fake', limit: 5, log: () => {}, commands: fake(script) })

test('layouts are queued first and finished pages are skipped', () => {
  const files = queue([page, { view: 'layouts.app', file: 'resources/js/Layouts/App.jsx', todos: ['x'] }, { ...page, view: 'ok', todos: [] }])
  assert.deepEqual(files.map((f) => f.view), ['layouts.app', 'home'])
})

test('stops when the agent edits files outside its area', () => {
  assert.throws(() => run(project(), "require('fs').writeFileSync('.env', 'x')"), /should not have[\s\S]*\.env/)
})

test('a failed agent run leaves the page marked unfinished', () => {
  const root = project()
  assert.throws(() => run(root, `require('fs').writeFileSync('${page.file}', 'half'); process.exit(1)`), /exited with 1/)
  assert.match(readFileSync(join(root, page.file), 'utf8'), /TODO\(blade2react\)/)
})
