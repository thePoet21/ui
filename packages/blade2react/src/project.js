/** Plan a whole-project conversion. Nothing is written here. */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { convert } from './convert.js'
import { rewritePhp } from './laravel.js'
import { runtime } from './runtime.js'

function walk(dir, suffix) {
  if (!existsSync(dir)) return []
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const path = join(dir, e.name)
    return e.isDirectory() ? walk(path, suffix) : e.name.endsWith(suffix) ? [path] : []
  })
}

/** Views rendered on the server (mail, PDF, errors) must stay Blade. */
function serverViews(root) {
  const found = new Set()
  for (const file of walk(join(root, 'app'), '.php')) {
    const code = readFileSync(file, 'utf8')
    const mail = /[\\/](Mail|Notifications)[\\/]/.test(file)
    const re = mail
      ? /(?:view|markdown|html|text)\s*(?:\(|:)\s*['"]([\w./-]+)['"]/g
      : /(?:loadView|->markdown|Mail::send)\s*\(\s*['"]([\w./-]+)['"]/g
    for (const m of code.matchAll(re)) found.add(m[1].replace(/\//g, '.'))
  }
  return found
}

const SERVER_ONLY = /^(emails?|mail|pdfs?|errors|vendor)\.|(^|[.\-_])pdf($|[.\-_])|^app$/

export function plan(root, { only = null, all: switchAll = false, force = false } = {}) {
  const viewsDir = join(root, 'resources', 'views')
  if (!existsSync(join(root, 'artisan')) || !existsSync(viewsDir)) {
    throw new Error(`${root} does not look like a Laravel project (no artisan or resources/views).`)
  }
  const keep = serverViews(root)
  const all = new Map(
    walk(viewsDir, '.blade.php').map((file) => [relative(viewsDir, file).slice(0, -'.blade.php'.length).split(sep).join('.'), file]),
  )
  const blade = (view) => !keep.has(view) && !SERVER_ONLY.test(view)
  const selected = [...all.keys()].filter((v) => blade(v) && (!only || v === only || v.startsWith(`${only}.`)))

  // Pull in the layouts, includes and components that selected pages depend on.
  const results = new Map()
  const failed = []
  const queue = [...selected]
  while (queue.length) {
    const view = queue.shift()
    if (results.has(view) || !all.has(view)) continue
    const source = readFileSync(all.get(view), 'utf8')
    let result
    try {
      result = convert(source, view)
    } catch (e) {
      failed.push([view, e.message])
      continue
    }
    results.set(view, result)
    const refs = [
      ...source.matchAll(/@(?:extends|include|includeIf)\s*\(\s*['"]([\w./-]+)['"]/g),
    ].map((m) => m[1].replace(/\//g, '.'))
    refs.push(...[...source.matchAll(/<x-([\w.-]+)/g)].map((m) => `components.${m[1]}`))
    queue.push(...refs.filter(blade))
  }

  // Pages already on disk are the user's: judge them by what they contain now.
  const pathFor = (r) => join('resources', 'js', `${r.target}.jsx`)
  for (const r of results.values()) {
    const path = join(root, pathFor(r))
    if (!force && existsSync(path)) r.code = readFileSync(path, 'utf8')
    r.unfinished = r.code.includes('TODO(blade2react)')
  }

  // A page is only ready if everything it imports is ready too.
  const byTarget = new Map([...results.values()].map((r) => [r.target, r]))
  const ready = (target, seen = new Set()) => {
    if (seen.has(target)) return true
    seen.add(target)
    const r = byTarget.get(target)
    if (!r || r.unfinished) return false
    return [...r.code.matchAll(/from '@\/((?:Pages|Layouts|Components)\/[^']+)'/g)].every((m) => ready(m[1], seen))
  }
  const switchable = new Set([...results].filter(([, r]) => switchAll || ready(r.target)).map(([v]) => v))

  const phpChanges = []
  const phpSkipped = []
  for (const dir of ['app/Http', 'app/Livewire', 'routes']) {
    for (const file of walk(join(root, dir), '.php')) {
      const before = readFileSync(file, 'utf8')
      const { code, changed, skipped } = rewritePhp(before, switchable)
      const rel = relative(root, file)
      if (code !== before) phpChanges.push({ file: rel, code, views: changed })
      phpSkipped.push(...skipped.map((s) => `${rel}: ${s}`))
    }
  }

  const files = [...results].map(([view, r]) => ({ view, file: pathFor(r), code: r.code, todos: r.unfinished ? r.todos : [] }))
  if (files.length) files.push({ view: null, file: join('resources', 'js', 'blade.jsx'), code: runtime, todos: [] })

  const read = (f) => (existsSync(join(root, f)) ? readFileSync(join(root, f), 'utf8') : '')
  const setup = []
  if (!read('composer.json').includes('inertiajs/inertia-laravel')) setup.push('composer require inertiajs/inertia-laravel && php artisan inertia:middleware   # then register the middleware in the web group')
  if (!read('composer.json').includes('tightenco/ziggy')) setup.push('composer require tightenco/ziggy   # route() in React; add @routes to resources/views/app.blade.php')
  if (!read('package.json').includes('@inertiajs/react')) setup.push('npm install @inertiajs/react react react-dom ziggy-js && npm install -D @vitejs/plugin-react')
  if (!existsSync(join(root, 'resources/views/app.blade.php'))) setup.push('create resources/views/app.blade.php and resources/js/app.jsx (see https://inertiajs.com/client-side-setup)')

  return { files, phpChanges, phpSkipped, failed, setup, switched: switchable.size, kept: [...all.keys()].filter((v) => !blade(v)) }
}

export function report(p) {
  const withTodos = p.files.filter((f) => f.todos.length)
  const list = (items) => (items.length ? items.map((i) => `- ${i}`).join('\n') : '- none')
  return `# blade2react report

- Views converted: ${p.files.filter((f) => f.view).length} (${withTodos.length} need manual work)
- Pages ready for controllers/routes: ${p.switched}
- PHP files updated: ${p.phpChanges.length}
- Views kept as Blade (mail, PDF, errors, vendor): ${p.kept.length}
- Views that could not be parsed: ${p.failed.length}

Fix a page's \`TODO(blade2react)\` comments, delete them, commit, and run again: your edits are
kept and that page's controller or route is switched.

## Setup still needed
${list(p.setup)}

Share these from \`HandleInertiaRequests::share()\` so @auth, @can, @role and session() keep working:

\`\`\`php
'auth' => [
    'user' => $request->user()?->only('id', 'name', 'email'),
    'roles' => $request->user()?->getRoleNames() ?? [],              // spatie/laravel-permission
    'permissions' => $request->user()?->getAllPermissions()->pluck('name') ?? [],
],
'flash' => fn () => $request->session()->only(['success', 'error', 'warning', 'status']),
\`\`\`

## Check before going live
- Everything passed to a page is visible in the browser. Add \`$hidden\` to models or pass only the fields a page needs.
- Blade could lazy-load relations; React cannot. Eager load (\`->with()\`) every relation a page reads.
- Hiding a button with auth.permissions is not security: keep the server-side checks.

## PHP files updated
${list(p.phpChanges.map((c) => `\`${c.file}\`: ${c.views.join(', ')}`))}

## PHP left for you
${list(p.phpSkipped)}

## Parse failures
${list(p.failed.map(([v, why]) => `${v}: ${why}`))}

## Manual work by page
${withTodos.map((f) => `### ${f.file}\n${list(f.todos)}`).join('\n\n') || 'None.'}
`
}
