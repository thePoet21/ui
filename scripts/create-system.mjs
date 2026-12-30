#!/usr/bin/env node
/**
 * Scaffold a new system from the starter:
 *   npm run new-system -- hr-portal --name "HR Portal" --preset forest --currency MWK
 *
 * Creates systems/<slug>/ (a workspace package that uses @thepoet21/ui), then run `npm install`.
 */
import { cpSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const slug = args.find((a) => !a.startsWith('--'))
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`)
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback
}

if (!slug || !/^[a-z0-9][a-z0-9-]*$/.test(slug)) {
  console.error('Usage: npm run new-system -- <slug> [--name "Display Name"] [--preset default|corporate|forest|midnight|ember] [--currency MWK] [--port 5180]')
  process.exit(1)
}

const presetsAllowed = ['default', 'corporate', 'forest', 'midnight', 'ember']
const preset = flag('preset', 'default')
if (!presetsAllowed.includes(preset)) {
  console.error(`Unknown preset "${preset}". Use one of: ${presetsAllowed.join(', ')}`)
  process.exit(1)
}
const name = flag('name', slug.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' '))
const currency = flag('currency', 'MWK')

const src = join(root, 'apps', 'starter')
const dest = join(root, 'systems', slug)
if (existsSync(dest)) {
  console.error(`systems/${slug} already exists.`)
  process.exit(1)
}

cpSync(src, dest, { recursive: true, filter: (p) => !/[\\/](node_modules|dist)([\\/]|$)/.test(p) })

// package.json
const pkgPath = join(dest, 'package.json')
const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
pkg.name = `@systems/${slug}`
const port = flag('port', '')
if (port) {
  pkg.scripts.dev = `vite --port ${port}`
  pkg.scripts.check = pkg.scripts.check.replace('localhost:5173', `localhost:${port}`)
}
writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n')

// system.config.ts
const cfgPath = join(dest, 'src', 'system.config.ts')
let cfg = readFileSync(cfgPath, 'utf8')
cfg = cfg
  .replace(/name: 'Starter System'/, `name: ${JSON.stringify(name).replace(/"/g, "'")}`)
  .replace(/currency: 'MWK'/, `currency: '${currency}'`)
  .replace(/themeStorageKey: 'starter:theme'/, `themeStorageKey: '${slug}:theme'`)
  .replace(/\.\.\.presets\.default/, `...presets.${preset}`)
writeFileSync(cfgPath, cfg)

// index.html title
const htmlPath = join(dest, 'index.html')
writeFileSync(htmlPath, readFileSync(htmlPath, 'utf8').replace(/<title>.*<\/title>/, `<title>${name}</title>`))

// session keys so systems on the same origin don't share demo logins
const authPath = join(dest, 'src', 'lib', 'auth.tsx')
writeFileSync(authPath, readFileSync(authPath, 'utf8').replace("'starter:user'", `'${slug}:user'`))

console.log(`
✔ Created systems/${slug}  (${name}, preset: ${preset}, currency: ${currency})

Next:
  npm install
  npm run dev -w @systems/${slug}
  npm run check -w @systems/${slug}     (while dev is running)

Then edit systems/${slug}/src/system.config.ts (brand, theme, nav) and replace
src/data/mock.ts with calls to your API.
`)
