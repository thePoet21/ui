/** Parse a Blade template into a small tree of HTML elements and directives. */

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'])

/** Index just past the bracket that closes the one at `open`, skipping strings and comments. */
export function matching(src, open) {
  let depth = 0
  for (let i = open; i < src.length; i++) {
    const c = src[i]
    if (c === "'" || c === '"') {
      for (i++; i < src.length && src[i] !== c; i++) if (src[i] === '\\') i++
    } else if (c === '/' && src[i + 1] === '*') {
      i = src.indexOf('*/', i + 2) + 1
      if (i === 0) break
    } else if (c === '(' || c === '[' || c === '{') depth++
    else if (c === ')' || c === ']' || c === '}') {
      if (--depth === 0) return i + 1
    }
  }
  return -1
}

const BLOCKS = {
  if: ['endif'], unless: ['endunless'], isset: ['endisset'], empty: ['endempty'],
  auth: ['endauth'], guest: ['endguest'], can: ['endcan'], cannot: ['endcannot'],
  role: ['endrole'], hasrole: ['endhasrole'], hasanyrole: ['endhasanyrole'], unlessrole: ['endunlessrole'],
  foreach: ['endforeach'], forelse: ['endforelse'], for: ['endfor'], switch: ['endswitch'],
  error: ['enderror'], section: ['endsection', 'stop', 'show'], push: ['endpush'], once: ['endonce'],
  env: ['endenv'], production: ['endproduction'], while: ['endwhile'],
}
const BRANCHES = new Set(['else', 'elseif', 'elsecan', 'elseauth', 'elseguest', 'case', 'default'])
const INLINE = new Set([
  'csrf', 'method', 'include', 'includeIf', 'includeWhen', 'extends', 'yield', 'stack', 'json', 'lang', 'vite',
  'viteReactRefresh', 'checked', 'selected', 'disabled', 'readonly', 'required', 'class', 'style', 'break',
  'continue', 'parent', 'props', 'each', 'php', 'inject', 'use', 'livewire', 'livewireStyles',
  'livewireScripts', 'dd', 'dump', 'js', 'choice', 'aware',
])
const KNOWN = new Set([...Object.keys(BLOCKS), ...Object.values(BLOCKS).flat(), ...BRANCHES, ...INLINE])

/** Read "@name(args)" at i. Returns null for e-mail addresses, CSS at-rules and Alpine "@click". */
function directive(src, i) {
  const m = /^@([A-Za-z]+)/.exec(src.slice(i, i + 40))
  if (!m || /\w/.test(src[i - 1] ?? '') || !KNOWN.has(m[1])) return null
  const name = m[1]
  let end = i + m[0].length
  let args = null
  const paren = /^[ \t]*\(/.exec(src.slice(end, end + 20))
  if (paren) {
    const open = end + paren[0].length - 1
    const close = matching(src, open)
    if (close > 0) {
      args = src.slice(open + 1, close - 1)
      end = close
    }
  }
  return { name, args, end }
}

/** Tokenise text that may contain {{ }}, {!! !!}, comments, @php and directives. */
function special(src, i) {
  const rest = (s) => src.startsWith(s, i)
  const until = (open, close, type) => {
    const at = src.indexOf(close, i + open.length)
    if (at < 0) return null
    return { type, code: src.slice(i + open.length, at).trim(), end: at + close.length }
  }
  if (rest('{{--')) return until('{{--', '--}}', 'comment')
  if (rest('{!!')) return until('{!!', '!!}', 'raw')
  if (rest('@{{')) {
    const at = src.indexOf('}}', i)
    return at < 0 ? null : { type: 'text', value: src.slice(i + 1, at + 2), end: at + 2 }
  }
  if (rest('{{')) return until('{{', '}}', 'echo')
  if (rest('<?php')) return until('<?php', '?>', 'php')
  if (rest('@@')) return { type: 'text', value: '@', end: i + 2 }
  if (rest('@verbatim')) return until('@verbatim', '@endverbatim', 'verbatim')
  if (rest('@php') && !/^@php\s*\(/.test(src.slice(i, i + 10))) return until('@php', '@endphp', 'php')
  if (src[i] === '@') {
    const d = directive(src, i)
    if (d) return { type: 'directive', ...d }
  }
  return null
}

function parseAttrs(src, i) {
  const attrs = []
  while (i < src.length) {
    const ws = /^\s+/.exec(src.slice(i))
    if (ws) { i += ws[0].length; continue }
    if (src[i] === '>') return { attrs, end: i + 1, selfClosing: false }
    if (src.startsWith('/>', i)) return { attrs, end: i + 2, selfClosing: true }
    const s = special(src, i)
    // "@click=..." is Alpine, not a directive, because it is followed by "=".
    if (s && !(s.type === 'directive' && src[s.end] === '=')) {
      attrs.push({ blade: s })
      i = s.end
      continue
    }
    const m = /^[^\s=/>]+/.exec(src.slice(i))
    if (!m) { i++; continue }
    const name = m[0]
    i += name.length
    const eq = /^\s*=\s*/.exec(src.slice(i))
    if (!eq) { attrs.push({ name, value: null }); continue }
    i += eq[0].length
    const quote = src[i] === '"' || src[i] === "'" ? src[i] : ''
    if (quote) i++
    const parts = []
    let text = ''
    const flush = () => { if (text) parts.push({ type: 'text', value: text }); text = '' }
    while (i < src.length) {
      if (quote ? src[i] === quote : /[\s>]/.test(src[i])) break
      const inner = special(src, i)
      if (inner) {
        flush()
        parts.push(inner)
        i = inner.end
      } else text += src[i++]
    }
    flush()
    if (quote) i++
    attrs.push({ name, value: parts })
  }
  return { attrs, end: i, selfClosing: false }
}

function tokenize(src) {
  const out = []
  let text = ''
  const flush = () => { if (text) out.push({ type: 'text', value: text }); text = '' }
  let i = 0
  while (i < src.length) {
    const s = special(src, i)
    if (s) { flush(); out.push(s); i = s.end; continue }
    if (src[i] === '<') {
      if (src.startsWith('<!--', i)) {
        const at = src.indexOf('-->', i)
        i = at < 0 ? src.length : at + 3
        continue
      }
      const doctype = /^<![^>]*>/.exec(src.slice(i))
      if (doctype) { i += doctype[0].length; continue }
      const close = /^<\/([A-Za-z][\w.:-]*)\s*>/.exec(src.slice(i))
      if (close) { flush(); out.push({ type: 'close', tag: close[1] }); i += close[0].length; continue }
      const open = /^<([A-Za-z][\w.:-]*)/.exec(src.slice(i))
      if (open) {
        flush()
        const tag = open[1]
        const parsed = parseAttrs(src, i + open[0].length)
        out.push({ type: 'open', tag, attrs: parsed.attrs, selfClosing: parsed.selfClosing })
        i = parsed.end
        // Raw-text elements: their content is not markup.
        if (/^(script|style|textarea)$/i.test(tag) && !parsed.selfClosing) {
          const end = new RegExp(`</${tag}\\s*>`, 'i').exec(src.slice(i))
          const body = src.slice(i, end ? i + end.index : src.length)
          if (/^textarea$/i.test(tag)) out.push(...tokenize(body))
          else out.push({ type: 'rawtext', value: body })
          i += body.length
        }
        continue
      }
    }
    text += src[i++]
  }
  flush()
  return out
}

export function parse(source) {
  const root = { type: 'root', children: [] }
  const problems = []
  const stack = [{ node: root, list: root.children }]
  const top = () => stack[stack.length - 1]

  const closeTo = (index) => {
    while (stack.length > index) {
      const frame = stack.pop()
      if (stack.length > index) problems.push(`unclosed ${frame.node.tag ? `<${frame.node.tag}>` : `@${frame.node.name}`}`)
    }
  }

  for (const t of tokenize(source)) {
    if (t.type === 'open') {
      const node = { type: 'element', tag: t.tag, attrs: t.attrs, children: [] }
      top().list.push(node)
      if (!t.selfClosing && !VOID.has(t.tag.toLowerCase())) stack.push({ node, list: node.children })
    } else if (t.type === 'close') {
      let i = stack.length - 1
      while (i > 0 && stack[i].node.tag !== t.tag) i--
      if (i > 0) closeTo(i)
      else if (!VOID.has(t.tag.toLowerCase())) problems.push(`stray </${t.tag}> (a tag split across Blade conditions needs a manual fix)`)
    } else if (t.type === 'directive') {
      const { name } = t
      const openIf = stack.findLastIndex((f) => f.node.type === 'block' && BLOCKS[f.node.name].includes(name))
      const frame = top()
      const branchOwner = frame.node.type === 'block' ? frame.node : null
      if (openIf > 0) closeTo(openIf)
      else if (branchOwner && (BRANCHES.has(name) || (name === 'empty' && branchOwner.name === 'forelse' && t.args === null))) {
        const branch = { name, args: t.args, children: [] }
        branchOwner.branches.push(branch)
        frame.list = branch.children
      } else if (BLOCKS[name] && !(name === 'section' && splitsTwo(t.args)) && !(name === 'empty' && t.args === null)) {
        const node = { type: 'block', name, args: t.args, branches: [{ name, args: t.args, children: [] }] }
        top().list.push(node)
        stack.push({ node, list: node.branches[0].children })
      } else top().list.push(t)
    } else top().list.push(t)
  }
  closeTo(1)
  return { nodes: root.children, problems }
}

/** Split "a, b" at top-level commas. */
export function splitArgs(args) {
  const out = []
  let last = 0
  for (let i = 0; i < (args ?? '').length; i++) {
    const c = args[i]
    if (c === '(' || c === '[' || c === '{') {
      const end = matching(args, i)
      if (end > 0) i = end - 1
    } else if (c === "'" || c === '"') {
      for (i++; i < args.length && args[i] !== c; i++) if (args[i] === '\\') i++
    } else if (c === ',') {
      out.push(args.slice(last, i).trim())
      last = i + 1
    }
  }
  const tail = (args ?? '').slice(last).trim()
  if (tail) out.push(tail)
  return out
}
const splitsTwo = (args) => splitArgs(args).length > 1
