/** Rewrite view(...) calls in controllers and route files to Inertia::render(...). */
import { matching, splitArgs } from './parse.js'
import { pageName } from './convert.js'

/** Blank out comments and string contents (same length) so searches only hit real code. */
export function mask(src) {
  return src.replace(/'(?:\\[\s\S]|[^'\\])*'|"(?:\\[\s\S]|[^"\\])*"|\/\*[\s\S]*?\*\/|(?:\/\/|#(?!\[)).*/g, (m) =>
    m[0] === "'" || m[0] === '"' ? m[0] + '_'.repeat(m.length - 2) + m[0] : m.replace(/[^\n]/g, ' '),
  )
}

const literal = (s) => /^(['"])([\w./-]+)\1$/.exec(s ?? '')?.[2]
const dotted = (s) => s?.replace(/\//g, '.')

/**
 * @param views  Set of dotted view names that now have a React page.
 * @returns { code, changed: string[], skipped: string[] }
 */
export function rewritePhp(source, views) {
  const masked = mask(source)
  const edits = []
  const changed = []
  const skipped = []
  // Plain view() helper only: not ->view(), ::view() (handled below) or function view().
  const re = /(?<![\w$>:\\])(?<!function )view\s*\(|\bView::make\s*\(|\bRoute::view\s*\(/g
  for (const m of masked.matchAll(re)) {
    const open = m.index + m[0].length - 1
    let end = matching(source, open)
    if (end < 0) continue
    const isRoute = m[0].startsWith('Route')
    const args = splitArgs(source.slice(open + 1, end - 1))
    const uri = isRoute ? args.shift() : null
    const view = dotted(literal(args[0]))
    if (!view) {
      if (args[0]) skipped.push(`dynamic view name: ${args[0]}`)
      continue
    }
    if (!views.has(view)) continue
    if (args.length > 2) { skipped.push(`${view}: view() has merge data or extra arguments`); continue }
    const page = `'${pageName(view)}'`

    if (isRoute) {
      edits.push([m.index, end, `Route::inertia(${[uri, page, ...args.slice(1)].join(', ')})`])
      changed.push(view)
      continue
    }

    // Fold chained ->with(...) into the props array.
    const data = args[1] ? [`...${args[1]}`] : []
    let unsupported = null
    for (;;) {
      const chain = /^\s*->\s*(\w+)\s*\(/.exec(masked.slice(end))
      if (!chain) break
      const o = end + chain[0].length - 1
      const close = matching(source, o)
      const inner = splitArgs(source.slice(o + 1, close - 1))
      if (chain[1] !== 'with') { unsupported = `->${chain[1]}()`; break }
      if (inner.length === 2) data.push(`${inner[0]} => ${inner[1]}`)
      else data.push(`...${inner[0]}`)
      end = close
    }
    if (unsupported) { skipped.push(`${view}: chained ${unsupported}`); continue }
    const props = data.length === 0 ? '' : data.length === 1 && data[0].startsWith('...') ? data[0].slice(3) : `[${data.join(', ')}]`
    edits.push([m.index, end, `Inertia::render(${page}${props ? `, ${props}` : ''})`])
    changed.push(view)
  }

  if (!edits.length) return { code: source, changed, skipped }
  let code = source
  for (const [from, to, text] of edits.reverse()) code = code.slice(0, from) + text + code.slice(to)
  if (/Inertia::render\(/.test(code)) code = addImport(code, 'Inertia\\Inertia')
  const returns = fixReturnTypes(code)
  skipped.push(...returns.skipped)
  return { code: returns.code, changed, skipped }
}

function addImport(code, fqcn) {
  if (new RegExp(`^use\\s+${fqcn.replace(/\\/g, '\\\\')}\\s*;`, 'm').test(code)) return code
  const line = `use ${fqcn};\n`
  const uses = [...code.matchAll(/^use\s+[^;(]+;[ \t]*\n/gm)]
  if (uses.length) {
    const last = uses[uses.length - 1]
    return code.slice(0, last.index + last[0].length) + line + code.slice(last.index + last[0].length)
  }
  const anchor = /^namespace\s+[^;]+;[ \t]*\n/m.exec(code) ?? /^<\?php[^\n]*\n/.exec(code)
  const at = anchor ? anchor.index + anchor[0].length : 0
  return code.slice(0, at) + '\n' + line + code.slice(at)
}

/** A method that now returns an Inertia response must not still declare a View return type. */
function fixReturnTypes(code) {
  const masked = mask(code)
  const edits = []
  const skipped = []
  for (const m of masked.matchAll(/function\s+(\w*)\s*\(/g)) {
    const close = matching(code, m.index + m[0].length - 1)
    const type = /^(\s*(?:use\s*\([^)]*\)\s*)?:\s*)([^{;=]+?)(\s*)\{/.exec(masked.slice(close))
    if (!type || !/(^|[\\|])(View|Factory|Renderable)\b/.test(type[2])) continue
    const bodyStart = close + type[0].length - 1
    const bodyEnd = matching(code, bodyStart)
    const body = code.slice(bodyStart, bodyEnd)
    if (!body.includes('Inertia::render(')) continue
    const from = close + type[1].length
    const stillViews = /(?<![\w$>:\\])view\s*\(/.test(mask(body))
    if (stillViews) skipped.push(`${m[1] || 'closure'}(): mixes view() and Inertia::render()`)
    const others = type[2].split('|').filter((t) => !/(^|\\)\??(View|Factory|Renderable)$/.test(t.trim()))
    const union = stillViews ? [...type[2].split('|'), '\\Inertia\\Response'] : [...others, '\\Inertia\\Response']
    edits.push([from, from + type[2].length, union.map((t) => t.trim().replace(/^\?/, '')).join('|')])
  }
  for (const [from, to, text] of edits.reverse()) code = code.slice(0, from) + text + code.slice(to)
  return { code, skipped }
}
