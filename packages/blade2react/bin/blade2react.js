#!/usr/bin/env node
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { plan, report } from '../src/project.js'
import { AGENTS, brief, queue, runAgent } from '../src/agents.js'

const usage = `Usage: blade2react <laravel-project> [options]

Converts Blade views to Inertia + React pages and points controllers/routes at them.
Without --write it only shows what would happen. Blade files are never deleted.

  --write           write the pages, PHP changes and blade2react-report.md
  --only <view>     one view or folder, e.g. --only admin.users
  --all             switch controllers/routes even for pages that still have TODOs
  --force           regenerate existing React files (loses edits), allow uncommitted changes
  --agent <name>    with --write: have claude, copilot, codex or grok finish the TODOs
  --limit <n>       most pages to give the agent in one run (default 5)
  --tasks           with --write: save one brief per unfinished page, for any other agent`

let options
try {
  options = parseArgs({
    allowPositionals: true,
    options: {
      write: { type: 'boolean' }, force: { type: 'boolean' }, help: { type: 'boolean' },
      only: { type: 'string' }, all: { type: 'boolean' },
      agent: { type: 'string' }, limit: { type: 'string' }, tasks: { type: 'boolean' },
    },
  })
} catch (e) {
  console.error(`${e.message}\n\n${usage}`)
  process.exit(1)
}
const { values, positionals } = options
if (values.help || positionals.length !== 1) {
  console.log(usage)
  process.exit(values.help ? 0 : 1)
}
const limit = Number(values.limit ?? 5)
const wrong =
  (values.agent && !Object.hasOwn(AGENTS, values.agent) && `Unknown agent. Use one of: ${Object.keys(AGENTS).join(', ')}`) ||
  ((values.agent || values.tasks) && !values.write && '--agent and --tasks need --write.') ||
  (values.agent && values.all && '--agent cannot be combined with --all: pages switch only once finished.') ||
  (!(Number.isInteger(limit) && limit > 0) && '--limit must be a positive number.')
if (wrong) {
  console.error(wrong)
  process.exit(1)
}
// npm runs workspace scripts from the repo root; resolve paths from where the user typed the command.
const root = resolve(process.env.INIT_CWD ?? process.cwd(), positionals[0])

try {
  let p = plan(root, { only: values.only, all: values.all, force: values.force })
  const pages = p.files.filter((f) => f.view)
  console.log(`${pages.length} views -> React (${pages.filter((f) => f.todos.length).length} need manual work)`)
  console.log(`${p.switched} pages ready, ${p.phpChanges.length} PHP files to update, ${p.phpSkipped.length} places left for you, ${p.failed.length} parse failures`)

  if (!values.write) {
    for (const f of pages.slice(0, 30)) console.log(`  ${f.view} -> ${f.file}${f.todos.length ? `  [${f.todos.length} TODO]` : ''}`)
    if (pages.length > 30) console.log(`  ... and ${pages.length - 30} more`)
    console.log('\nDry run: nothing was written. Add --write to apply.')
    process.exit(0)
  }

  if (!values.force) {
    let dirty
    try {
      dirty = execFileSync('git', ['-C', root, 'status', '--porcelain'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
    } catch {
      throw new Error('The project is not a git repository, so changes could not be undone. Use --force to write anyway.')
    }
    if (dirty.trim()) throw new Error('The project has uncommitted changes. Commit or stash them first, or use --force.')
  }

  const apply = () => {
    for (const f of p.files) {
      const path = join(root, f.file)
      if (!values.force && existsSync(path)) continue
      mkdirSync(dirname(path), { recursive: true })
      writeFileSync(path, f.code)
    }
    for (const c of p.phpChanges) writeFileSync(join(root, c.file), c.code)
    writeFileSync(join(root, 'blade2react-report.md'), report(p))
  }
  apply()

  if (values.tasks) {
    for (const page of queue(p.files)) {
      const path = join(root, 'blade2react-tasks', `${page.view}.md`)
      mkdirSync(dirname(path), { recursive: true })
      writeFileSync(path, brief(page))
    }
  }

  if (values.agent) {
    const switched = p.phpChanges
    const ran = runAgent(root, p.files, { agent: values.agent, limit })
    // Plan again from what is on disk now, keeping the agent's edits.
    p = plan(root, { only: values.only })
    values.force = false
    apply()
    // The report should list every PHP file switched in this run.
    p.phpChanges = [...switched, ...p.phpChanges]
    writeFileSync(join(root, 'blade2react-report.md'), report(p))
    console.log(`\n${ran} pages given to ${values.agent}. ${p.switched} pages ready, ${queue(p.files).length} still unfinished.`)
    console.log('Review the diff and click through the switched pages before committing.')
  }
  console.log('Written. Read blade2react-report.md for setup steps and manual work.')
} catch (e) {
  console.error(e.message)
  process.exit(1)
}
