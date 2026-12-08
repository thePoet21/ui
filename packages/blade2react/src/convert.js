/** Turn one Blade view into one React (Inertia) component. */
import { parse, splitArgs } from './parse.js'
import { translate, Unsupported, ident } from './php.js'

const pascal = (s) => s.split(/[-_.\s]+/).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join('')

/** "admin.leave-settings.index" -> "Admin/LeaveSettings/Index" */
export const pageName = (view) => view.split(/[./]/).map(pascal).join('/')

/** Where a view's component lives, relative to resources/js. */
export function targetFor(view) {
  const [head, ...rest] = view.split('.')
  if (head === 'layouts' && rest.length) return `Layouts/${pageName(rest.join('.'))}`
  if (head === 'components' && rest.length) return `Components/${pageName(rest.join('.'))}`
  return `Pages/${pageName(view)}`
}

const ATTRS = {
  class: 'className', for: 'htmlFor', tabindex: 'tabIndex', readonly: 'readOnly', maxlength: 'maxLength',
  minlength: 'minLength', autocomplete: 'autoComplete', autofocus: 'autoFocus', colspan: 'colSpan',
  rowspan: 'rowSpan', enctype: 'encType', novalidate: 'noValidate', crossorigin: 'crossOrigin',
  datetime: 'dateTime', accesskey: 'accessKey', contenteditable: 'contentEditable', spellcheck: 'spellCheck',
  inputmode: 'inputMode', cellpadding: 'cellPadding', cellspacing: 'cellSpacing', usemap: 'useMap',
  frameborder: 'frameBorder', allowfullscreen: 'allowFullScreen', formnovalidate: 'formNoValidate',
  viewbox: 'viewBox', srcset: 'srcSet',
}
const LINKS = /->(?:appends\([^)]*\)->|withQueryString\(\)->)?links\(/
const BOOLEAN = ['checked', 'selected', 'disabled', 'readonly', 'required']

const HELPERS = ['css', 'size', 'isEmpty', 'sum', 'limit', 'ucfirst', 'ucwords', 'numberFormat', 'formatDate', 'csrfToken', 'Pagination', 'loopInfo']

const jsxText = (s) => s.replace(/\s+/g, ' ').replace(/[{}]/g, (c) => `{'${c}'}`).replace(/>/g, '&gt;').replace(/</g, '&lt;')
const note = (s) => s.replace(/\*\//g, '* /').replace(/\s+/g, ' ').slice(0, 200)

export function convert(source, view) {
  const target = targetFor(view)
  const { nodes, problems } = parse(source)
  const todos = [...problems]
  const used = new Set()
  const props = new Set()
  const imports = new Map()
  const paginated = new Set([...source.matchAll(/\$(\w+)->(?:appends\([^)]*\)->|withQueryString\(\)->)?links\(/g)].map((m) => ident(m[1])))
  const locals = []
  let loopUsed = false

  const ctx = {
    use: (n) => used.add(n),
    loop: () => { loopUsed = true },
    variable(name) {
      if (!locals.some((s) => s.has(name))) props.add(name)
      return name
    },
  }

  const todo = (what) => {
    todos.push(note(what))
    return `{/* TODO(blade2react): ${note(what)} */}`
  }
  const js = (php) => translate(php, ctx)
  /** Translate, or null after recording why. */
  const tryJs = (php) => {
    try {
      return js(php)
    } catch (e) {
      if (!(e instanceof Unsupported)) throw e
      return null
    }
  }

  const fragment = (children) => {
    const out = render(children).trim()
    return out ? `<>\n${out}\n</>` : 'null'
  }

  function render(list) {
    return list.map((node) => renderNode(node)).join('')
  }

  function renderNode(n) {
    switch (n.type) {
      case 'text': {
        if (!n.value.trim()) return n.value ? '\n' : ''
        return jsxText(n.value)
      }
      case 'verbatim': return jsxText(n.code)
      case 'comment': return `{/* ${note(n.code)} */}`
      case 'echo': {
        if (LINKS.test(n.code)) return pagination(n.code)
        const v = tryJs(n.code)
        return v === null ? todo(`translate {{ ${n.code} }}`) : `{${v}}`
      }
      case 'raw': {
        if (LINKS.test(n.code)) return pagination(n.code)
        const v = tryJs(n.code)
        if (v === null) return todo(`translate {!! ${n.code} !!}`)
        todos.push(note(`check that {!! ${n.code} !!} is trusted HTML`))
        return `<span dangerouslySetInnerHTML={{ __html: ${v} ?? '' }} />`
      }
      case 'php': return todo(`move this PHP to the controller: ${n.code}`)
      case 'rawtext': return ''
      case 'element': return element(n)
      case 'block': return block(n)
      case 'directive': return inline(n)
      default: return ''
    }
  }

  function pagination(code) {
    const name = /\$(\w+)/.exec(code)?.[1]
    if (!name) return todo(`pagination: ${code}`)
    ctx.use('Pagination')
    return `<Pagination links={${ctx.variable(ident(name))}?.links} />`
  }

  function inline(d) {
    const a = splitArgs(d.args)
    switch (d.name) {
      case 'csrf': case 'method': case 'vite': case 'viteReactRefresh': case 'extends': return ''
      case 'lang': return d.args && tryJs(a[0]) !== null ? `{${js(a[0])}}` : todo(`@lang(${d.args})`)
      case 'json': {
        const v = tryJs(a[0])
        return v === null ? todo(`@json(${d.args})`) : `{JSON.stringify(${v})}`
      }
      case 'yield': {
        const name = /^['"]([\w.-]+)['"]$/.exec(a[0] ?? '')?.[1]
        if (!name) return todo(`@yield(${d.args})`)
        if (name === 'content') { props.add('children'); return '{children}' }
        const prop = ident(pascal(name).replace(/^./, (c) => c.toLowerCase()))
        props.add(prop)
        const fallback = a[1] ? tryJs(a[1]) : null
        return fallback ? `{${prop} ?? ${fallback}}` : `{${prop}}`
      }
      case 'include': case 'includeIf': case 'includeWhen': {
        const when = d.name === 'includeWhen' ? tryJs(a.shift()) : null
        const name = /^['"]([\w./-]+)['"]$/.exec(a[0] ?? '')?.[1]
        if (!name || (d.name === 'includeWhen' && when === null)) return todo(`@${d.name}(${d.args})`)
        const component = pascal(name.replace(/\./g, '-'))
        imports.set(component, targetFor(name))
        const data = a[1] ? tryJs(a[1]) : null
        if (a[1] && data === null) todos.push(note(`pass data to <${component}>: ${a[1]}`))
        // Blade includes inherit the parent's variables, so pass the page props and loop locals down.
        const scope = locals.flatMap((s) => [...s]).map((l) => ` ${l}={${l}}`).join('')
        const el = `<${component} {...props}${scope}${data ? ` {...${data}}` : ''} />`
        used.add('props')
        return when ? `{${when} && ${el}}` : el
      }
      case 'section': {
        return todo(`@section(${d.args}) outside a layout`)
      }
      case 'break': case 'continue': return todo(`@${d.name} inside a loop (filter the array instead)`)
      default: return todo(`@${d.name}${d.args === null ? '' : `(${d.args})`}`)
    }
  }

  function condition(name, args) {
    const a = splitArgs(args)
    switch (name) {
      case 'if': case 'elseif': return js(args)
      case 'unless': return `!(${js(args)})`
      case 'isset': return `${js(args)} != null`
      case 'empty': ctx.use('isEmpty'); return `isEmpty(${js(args)})`
      case 'auth': case 'elseauth': ctx.use('auth'); return 'auth.user'
      case 'guest': case 'elseguest': ctx.use('auth'); return '!auth.user'
      case 'can': case 'elsecan': case 'cannot': {
        if (a.length > 1) throw new Unsupported('model policy: pass the result from the controller')
        ctx.use('auth')
        return `${name === 'cannot' ? '!' : ''}auth.permissions?.includes(${js(a[0])})`
      }
      case 'role': case 'hasrole': case 'hasanyrole': case 'unlessrole': {
        ctx.use('auth')
        const roles = js(a[0])
        const list = a[0].includes('[') ? roles : `${roles}.split('|')`
        return `${name === 'unlessrole' ? '!' : ''}${list}.some((r) => auth.roles?.includes(r))`
      }
      default: throw new Unsupported(`@${name}`)
    }
  }

  function conditional(n) {
    const parts = []
    let otherwise = null
    for (const b of n.branches) {
      if (b.name === 'else') otherwise = fragment(b.children)
      else parts.push([condition(b.name, b.args), fragment(b.children)])
    }
    if (parts.length === 1 && otherwise === null) return `{(${parts[0][0]}) && (${parts[0][1]})}`
    return `{${parts.map(([c, body]) => `(${c}) ? (${body}) : `).join('')}(${otherwise ?? 'null'})}`
  }

  function loop(n) {
    const m = /^([\s\S]+?)\s+as\s+(?:\$(\w+)\s*=>\s*)?\$(\w+)\s*$/.exec(n.args ?? '')
    if (!m) throw new Unsupported(`@${n.name}(${n.args})`)
    const [, list, key, item] = m
    let source = js(list)
    if (paginated.has(source)) source = `${source}?.data`
    const scope = new Set([ident(item), ...(key ? [ident(key)] : [])])
    locals.push(scope)
    const outerLoop = loopUsed
    loopUsed = false
    const body = render(n.branches[0].children).trim()
    const needsLoop = loopUsed
    loopUsed = outerLoop
    locals.pop()
    ctx.use('entries')
    let head = ''
    if (needsLoop) { ctx.use('loopInfo'); head = 'const loop = loopInfo(@POS@, all.length)\n' }
    const taken = [...scope, ...locals.flatMap((s) => [...s])]
    const position = taken.includes('index') ? `index${locals.length + 1}` : 'index'
    head = head.replace('@POS@', position)
    const params = `[${key ? ident(key) : '_key'}, ${ident(item)}], ${position}${needsLoop ? ', all' : ''}`
    const wrapped = `<Fragment key={${ident(item)}?.id ?? ${position}}>\n${body}\n</Fragment>`
    const map = `entries(${source}).map((${params}) => ${head ? `{\n${head}return (${wrapped})\n}` : `(${wrapped})`})`
    const empty = n.branches.find((b) => b.name === 'empty')
    if (!empty) return `{${map}}`
    return `{entries(${source}).length ? ${map} : (${fragment(empty.children)})}`
  }

  function block(n) {
    try {
      switch (n.name) {
        case 'if': case 'unless': case 'isset': case 'empty': case 'auth': case 'guest':
        case 'can': case 'cannot': case 'role': case 'hasrole': case 'hasanyrole': case 'unlessrole':
          return conditional(n)
        case 'foreach': case 'forelse': return loop(n)
        case 'error': {
          const field = js(splitArgs(n.args)[0])
          ctx.use('errors')
          locals.push(new Set(['message']))
          const body = fragment(n.branches[0].children)
          locals.pop()
          const other = n.branches[1] ? fragment(n.branches[1].children) : null
          const inner = `((message) => (${body}))(errors[${field}])`
          return other ? `{errors[${field}] ? ${inner} : (${other})}` : `{errors[${field}] && ${inner}}`
        }
        case 'once': return render(n.branches[0].children)
        case 'switch': {
          const subject = js(n.args)
          const cases = n.branches.slice(1)
          const strip = (list) => list.filter((c) => !(c.type === 'directive' && c.name === 'break'))
          const fallback = cases.find((c) => c.name === 'default')
          const chain = cases.filter((c) => c.name === 'case')
            .map((c) => `${subject} == ${js(c.args)} ? (${fragment(strip(c.children))}) : `).join('')
          return `{${chain}(${fallback ? fragment(strip(fallback.children)) : 'null'})}`
        }
        default: return todo(`@${n.name}(${n.args ?? ''}) block was removed`)
      }
    } catch (e) {
      if (!(e instanceof Unsupported)) throw e
      // Keep the body out of the page: showing guarded content unguarded would be worse.
      return todo(`@${n.name}(${n.args ?? ''}) not converted (${e.message}); its content was left out`)
    }
  }

  /** Attribute value -> JSX attribute value, or null if it cannot be translated. */
  function attrValue(parts) {
    if (parts.every((p) => p.type === 'text')) return { literal: parts.map((p) => p.value).join('') }
    const grouped = groupConditions(parts)
    if (!grouped) return null
    const out = []
    for (const p of grouped) {
      if (p.type === 'ready') out.push({ code: p.code })
      else if (p.type === 'text') out.push({ text: p.value })
      else return null
    }
    if (out.length === 1) return { code: out[0].code }
    return { code: '`' + out.map((o) => (o.code ? `\${${o.code} ?? ''}` : o.text.replace(/`|\\|\$\{/g, '\\$&'))).join('') + '`' }
  }

  /** Translate echoes and fold "@if(..) a @else b @endif" inside an attribute into a ternary. */
  function groupConditions(parts) {
    let i = 0
    const quote = (list) => '`' + list.map((p) => (p.type === 'ready' ? `\${${p.code} ?? ''}` : p.value.replace(/`|\\|\$\{/g, '\\$&'))).join('') + '`'
    const read = (stop) => {
      const list = []
      while (i < parts.length) {
        const p = parts[i]
        if (p.type === 'directive' && stop.includes(p.name)) return list
        i++
        if (p.type === 'text') list.push(p)
        else if (p.type === 'echo' || p.type === 'raw') {
          const v = tryJs(p.code)
          if (v === null) return null
          list.push({ type: 'ready', code: v })
        } else if (p.type === 'directive' && p.name === 'if') {
          let branches = ''
          let cond = tryJs(p.args)
          let otherwise = '``'
          for (;;) {
            const body = read(['elseif', 'else', 'endif'])
            const next = parts[i++]
            if (cond === null || !body || !next) return null
            branches += `(${cond}) ? ${quote(body)} : `
            if (next.name === 'elseif') { cond = tryJs(next.args); continue }
            if (next.name === 'else') {
              const last = read(['endif'])
              if (!last || !parts[i++]) return null
              otherwise = quote(last)
            }
            break
          }
          list.push({ type: 'ready', code: branches + otherwise })
        } else return null
      }
      return list
    }
    return read([])
  }

  const style = (css) => `{{ ${css.split(';').map((rule) => {
    const at = rule.indexOf(':')
    if (at < 0) return ''
    const key = rule.slice(0, at).trim()
    const name = key.startsWith('--') ? JSON.stringify(key) : key.toLowerCase().replace(/^-ms-/, 'ms-').replace(/-(\w)/g, (_, c) => c.toUpperCase())
    return `${name}: ${JSON.stringify(rule.slice(at + 1).trim())}`
  }).filter(Boolean).join(', ')} }}`

  /** Find the value a <select> should start with, from @selected / {{ ... ? 'selected' : '' }}. */
  function selectDefault(children) {
    let result = null
    const walk = (list) => {
      for (const c of list) {
        if (c.type === 'element' && c.tag === 'option') {
          for (const a of c.attrs) {
            const code = a.blade?.name === 'selected' ? a.blade.args : /^([\s\S]+)\?\s*['"]selected['"]/.exec(a.blade?.code ?? '')?.[1]
            const old = /old\(\s*['"][\w.]+['"]\s*,\s*([^()]+?)\s*\)\s*===?/.exec(code ?? '')
            if (old) { result ??= tryJs(old[1]); a.handled = result !== null }
          }
        }
        if (c.children) walk(c.children)
        c.branches?.forEach((b) => walk(b.children))
      }
    }
    walk(children)
    return result
  }

  function element(n) {
    let tag = n.tag
    if (tag === 'script') {
      const src = n.attrs.find((a) => a.name === 'src')
      return todo(`<script${src ? ` src="${src.value?.map((p) => p.value ?? p.code).join('')}"` : ''}> removed: rewrite its behaviour in React`)
    }
    if (tag === 'style') {
      const css = n.children.map((c) => c.value).join('')
      if (/\{\{|\{!!|@(if|foreach|php)\b/.test(css)) return todo('<style> with Blade inside was removed')
      return `<style>{${JSON.stringify(css)}}</style>`
    }
    if (tag === 'html' || tag === 'body') tag = 'div'
    if (tag === 'head') return todo('<head> removed: keep it in app.blade.php, use <Head> for titles')

    let isBlade = false
    if (tag.startsWith('x-')) {
      if (tag.startsWith('x-slot')) return todo(`<${tag}> slot: pass it as a prop`)
      isBlade = true
      const name = tag.slice(2).replace(/::.*$/, '')
      tag = pascal(name.replace(/\./g, '-'))
      imports.set(tag, targetFor(`components.${name}`))
    }

    const out = []
    const inside = []
    const attr = (name) => n.attrs.find((a) => a.name === name)
    const type = attr('type')?.value?.[0]?.value

    if (tag === 'form') {
      tag = 'Form'
      ctx.use('Form')
      const spoof = findMethod(n.children)
      const method = (spoof ?? attr('method')?.value?.[0]?.value ?? 'get').toLowerCase()
      out.push(`method="${method}"`)
    }
    if (tag === 'select') {
      const initial = selectDefault(n.children)
      if (initial) out.push(`defaultValue={${initial} ?? ''}`)
    }

    for (const a of n.attrs) {
      if (a.blade) {
        if (a.handled) continue
        const d = a.blade
        if (d.type === 'directive' && BOOLEAN.includes(d.name)) {
          const v = tryJs(d.args)
          const prop = { checked: 'defaultChecked', readonly: 'readOnly' }[d.name] ?? d.name
          if (v === null || d.name === 'selected') inside.push(todo(`@${d.name}(${d.args})`))
          else out.push(`${prop}={!!(${v})}`)
        } else {
          const m = d.type === 'echo' && /^([\s\S]+?)\?\s*['"](checked|disabled|readonly|required)['"]\s*:\s*['"]['"]$/.exec(d.code)
          const v = m ? tryJs(m[1]) : null
          if (v) out.push(`${{ checked: 'defaultChecked', readonly: 'readOnly' }[m[2]] ?? m[2]}={!!(${v})}`)
          else inside.push(todo(`attribute logic on <${n.tag}>: ${d.code ?? `@${d.name}(${d.args ?? ''})`}`))
        }
        continue
      }
      let name = a.name
      if (!/^[@:]?[A-Za-z_][\w.:-]*$/.test(name)) { inside.push(todo(`broken HTML on <${n.tag}> near ${name}`)); continue }
      if (tag === 'Form' && name.toLowerCase() === 'method') continue
      if (/^(@|x-|:|v-)/.test(name) && !isBlade) { inside.push(todo(`Alpine "${name}" on <${n.tag}> removed: use React state`)); continue }
      if (/^on[a-z]+$/.test(name)) { inside.push(todo(`inline "${name}" handler on <${n.tag}> removed`)); continue }
      if (isBlade && name.startsWith(':')) {
        const v = tryJs(a.value?.map((p) => p.value ?? '').join(''))
        if (v === null) inside.push(todo(`bound attribute ${name} on <${n.tag}>`))
        else out.push(`${name.slice(1).replace(/-(\w)/g, (_, c) => c.toUpperCase())}={${v}}`)
        continue
      }
      const lower = name.toLowerCase()
      if (ATTRS[lower]) name = ATTRS[lower]
      else if (name.includes('-') && !/^(data|aria)-/.test(name)) name = name.replace(/[-:](\w)/g, (_, c) => c.toUpperCase())
      else if (name.includes(':')) name = name.replace(/:(\w)/g, (_, c) => c.toUpperCase())
      if (tag === 'input' && lower === 'value' && !['hidden', 'submit', 'button', 'checkbox', 'radio'].includes(type)) name = 'defaultValue'
      if (tag === 'input' && lower === 'checked') name = 'defaultChecked'
      if (tag === 'option' && lower === 'selected') { inside.push(todo('static "selected" option: set defaultValue on the <select>')); continue }
      if (a.value === null) { out.push(name); continue }
      const v = attrValue(a.value)
      if (v?.literal?.includes('<')) {
        inside.push(todo(`broken HTML (unclosed quote?) in ${a.name} on <${n.tag}>`))
      } else if (v === null) {
        inside.push(todo(`attribute ${a.name} on <${n.tag}>: ${a.value.map((p) => p.value ?? p.code ?? `@${p.name}(${p.args ?? ''})`).join('')}`))
      } else if (lower === 'style') {
        if (v.code) ctx.use('css')
        out.push(v.code ? `style={css(${v.code})}` : `style=${style(v.literal)}`)
      } else if (v.code) out.push(`${name}={${v.code}}`)
      else out.push(v.literal.includes('"') || v.literal.includes('\\') ? `${name}={${JSON.stringify(v.literal)}}` : `${name}="${v.literal}"`)
    }

    let children = n.children
    if (n.tag === 'textarea') {
      const v = attrValue(children)
      if (v?.code) out.push(`defaultValue={${v.code} ?? ''}`)
      else if (v?.literal) out.push(`defaultValue={${JSON.stringify(v.literal)}}`)
      children = []
    }
    // Comments cannot live inside the tag itself, so notes go just before it.
    const before = inside.join('')
    const open = [tag, ...out.filter(Boolean)].join(' ')
    const body = render(children)
    return `${before}${body.trim() ? `<${open}>${body}</${tag}>` : `<${open} />`}`
  }

  function findMethod(list) {
    for (const c of list) {
      if (c.type === 'directive' && c.name === 'method') return /\w+/.exec(c.args ?? '')?.[0]
    }
    return null
  }

  // ---- page assembly ----------------------------------------------------
  const extend = nodes.find((n) => n.type === 'directive' && n.name === 'extends')
  const layout = extend ? /^['"]([\w./-]+)['"]/.exec(extend.args ?? '')?.[1] : null
  if (extend && !layout) todos.push(`dynamic @extends(${extend.args})`)

  let body = ''
  let title = null
  const sections = []
  if (layout) {
    const component = `${pascal(layout.split('.').pop())}Layout`
    imports.set(component, targetFor(layout))
    for (const n of nodes) {
      const isSection = n.name === 'section' && (n.type === 'block' || n.type === 'directive')
      if (isSection) {
        const [rawName, value] = splitArgs(n.args)
        const name = rawName.replace(/['"]/g, '')
        if (name === 'content' && n.type === 'block') body += render(n.branches[0].children)
        else if (name === 'title') {
          title = value ? tryJs(value) : JSON.stringify(n.branches[0].children.map((c) => c.value ?? '').join('').trim())
        } else {
          const prop = ident(pascal(name).replace(/^./, (c) => c.toLowerCase()))
          const content = n.type === 'block' ? fragment(n.branches[0].children) : tryJs(value) ?? 'null'
          sections.push(` ${prop}={${content}}`)
        }
      } else if (n.type === 'block' && n.name === 'push') {
        todos.push(note(`@push(${n.args}) block removed: scripts/styles belong in React or app.blade.php`))
      } else if (!(n.type === 'text' && !n.value.trim()) && n !== extend) body += renderNode(n)
    }
    const head = title ? `<Head title={${title}} />\n` : ''
    if (title) used.add('Head')
    body = `<${component}${sections.join('')}${title ? ` title={${title}}` : ''}>\n${head}${body.trim()}\n</${component}>`
  } else {
    body = `<>\n${render(nodes).trim()}\n</>`
  }

  // ---- script -----------------------------------------------------------
  const inertia = ['Form', 'Head'].filter((n) => used.has(n))
  const pageData = ['auth', 'errors', 'flash'].filter((n) => used.has(n))
  if (pageData.length) inertia.push('usePage')
  const lines = []
  if (used.has('entries')) lines.push("import { Fragment } from 'react'")
  if (inertia.length) lines.push(`import { ${inertia.join(', ')} } from '@inertiajs/react'`)
  if (used.has('route')) lines.push("import { route } from 'ziggy-js'")
  const helpers = [...HELPERS, 'entries'].filter((h) => used.has(h))
  if (helpers.length) lines.push(`import { ${helpers.join(', ')} } from '@/blade'`)
  for (const [component, path] of imports) lines.push(`import ${component} from '@/${path}'`)

  const params = [...props].filter((p) => !pageData.includes(p)).sort()
  const name = pascal(target.split('/').slice(1).join('-')) || 'Page'
  const safe = /^\d/.test(name) ? `Page${name}` : name
  const component = imports.has(safe) ? `${safe}Page` : safe
  const signature = used.has('props') ? 'props' : params.length ? `{ ${params.join(', ')} }` : ''
  const pre = []
  if (used.has('props') && params.length) pre.push(`const { ${params.join(', ')} } = props`)
  if (pageData.length) {
    const defaults = { auth: 'auth = {}', errors: 'errors = {}', flash: 'flash' }
    pre.push(`const { ${pageData.map((p) => defaults[p]).join(', ')} } = usePage().props`)
  }

  // Every TODO needs a marker in the file, so a rerun knows the page is unfinished.
  const unmarked = [...new Set(todos)].filter((t) => !body.includes(t))
  const header = unmarked.map((t) => `// TODO(blade2react): ${note(t)}\n`).join('')
  const code = `// Converted from resources/views/${view.replace(/\./g, '/')}.blade.php by blade2react
${header}${lines.join('\n')}${lines.length ? '\n\n' : ''}export default function ${component}(${signature}) {
${pre.map((l) => `  ${l}\n`).join('')}  return (
${body.replace(/\n{2,}/g, '\n')}
  )
}
`
  return { code, target, todos: [...new Set(todos)], layout, props: params }
}
