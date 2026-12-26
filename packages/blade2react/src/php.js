/**
 * Translate a PHP *expression* (as found in Blade) to JavaScript.
 * Anything not understood throws Unsupported, so the caller can leave a TODO
 * instead of emitting code that silently does something else.
 */
export class Unsupported extends Error {}

const TOKEN = /\s+|\/\*[\s\S]*?\*\/|('(?:\\[\s\S]|[^'\\])*'|"(?:\\[\s\S]|[^"\\])*")|(\d+(?:\.\d+)?)|(\$[A-Za-z_]\w*)|(\\?[A-Za-z_]\w*(?:\\\w+)*)|(\?->|->|::|=>|===|!==|==|!=|<>|<=|>=|&&|\|\||\?\?|\?:|\+\+|--|\.=|\+=|-=|[-+*/%<>!?:.,()[\]=&])/y

export function lex(src) {
  const out = []
  TOKEN.lastIndex = 0
  while (TOKEN.lastIndex < src.length) {
    const at = TOKEN.lastIndex
    const m = TOKEN.exec(src)
    if (!m) throw new Unsupported(`cannot read "${src.slice(at, at + 20)}"`)
    const [, str, num, variable, name, op] = m
    if (str) out.push({ t: 'str', v: str })
    else if (num) out.push({ t: 'num', v: num })
    else if (variable) out.push({ t: 'var', v: variable.slice(1) })
    else if (name) out.push({ t: 'name', v: name })
    else if (op) out.push({ t: 'op', v: op })
  }
  return out
}

const BINARY = {
  '??': 2, '||': 3, or: 3, '&&': 4, and: 4,
  '==': 6, '!=': 6, '<>': 6, '===': 6, '!==': 6,
  '<': 7, '>': 7, '<=': 7, '>=': 7,
  '.': 8, '+': 9, '-': 9, '*': 10, '/': 10, '%': 10,
}
const JS_OP = { or: '||', and: '&&', '<>': '!=' }

const RESERVED = new Set(['class', 'default', 'function', 'new', 'delete', 'var', 'let', 'const', 'return', 'switch', 'case', 'package', 'interface', 'private', 'public', 'static', 'export', 'import', 'with', 'in'])
export const ident = (name) => (RESERVED.has(name) ? `${name}_` : name)

function jsString(raw) {
  const quote = raw[0]
  const body = raw.slice(1, -1)
  if (quote === "'") return JSON.stringify(body.replace(/\\(['\\])/g, '$1'))
  // Double quoted: support "{$a->b}" and "$a" interpolation.
  const parts = body.split(/(\{\$[^}]+\}|\$[A-Za-z_]\w*(?:->\w+)*)/)
  const unescape = (s) => s.replace(/\\(.)/g, (_, c) => ({ n: '\n', t: '\t' })[c] ?? c)
  if (parts.length === 1) return JSON.stringify(unescape(body))
  return null // handled by caller (needs a context)
}

/**
 * @param ctx  { use(name), locals:Set, paginated:Set }  records what the page needs
 */
export function translate(src, ctx) {
  const tokens = lex(src)
  let pos = 0
  const peek = (o = 0) => tokens[pos + o]
  const is = (v, o = 0) => peek(o)?.v === v && (peek(o).t === 'op' || peek(o).t === 'name')
  const eat = (v) => {
    if (!is(v)) throw new Unsupported(`expected ${v}`)
    pos++
  }

  function expr(min = 0) {
    let left = unary()
    for (;;) {
      const tk = peek()
      if (!tk) break
      if ((tk.v === '?' || tk.v === '?:') && min <= 1) {
        pos++
        if (tk.v === '?:') left = `${left} || ${expr(1)}`
        else {
          const yes = expr(1)
          eat(':')
          left = `${left} ? ${yes} : ${expr(1)}`
        }
        continue
      }
      const prec = (tk.t === 'op' || tk.t === 'name') ? BINARY[tk.v] : undefined
      if (prec === undefined || prec < min) break
      pos++
      const right = expr(prec + 1)
      if (tk.v === '.') left = `\`\${${left} ?? ''}\${${right} ?? ''}\``
      else {
        const op = JS_OP[tk.v] ?? tk.v
        // JS forbids mixing ?? with || / && without parentheses.
        left = op === '??' ? `(${left}) ?? (${right})` : `${left} ${op} ${right}`
      }
    }
    return left
  }

  function unary() {
    if (is('!')) { pos++; const v = unary(); return `!${v}` }
    if (is('-')) { pos++; return `-${unary()}` }
    return postfix(primary())
  }

  function args() {
    eat('(')
    const list = []
    while (!is(')')) {
      list.push(expr())
      if (!is(')')) eat(',')
    }
    eat(')')
    return list
  }

  function array() {
    const close = is('[') ? ']' : ')'
    pos++
    const items = []
    let keyed = false
    while (!is(close)) {
      const first = expr()
      if (is('=>')) {
        pos++
        keyed = true
        items.push([first, expr()])
      } else items.push([null, first])
      if (!is(close)) eat(',')
    }
    pos++
    if (!keyed) return `[${items.map((i) => i[1]).join(', ')}]`
    if (items.some((i) => i[0] === null)) throw new Unsupported('mixed array')
    return `{ ${items.map(([k, v]) => `[${k}]: ${v}`.replace(/^\["([A-Za-z_]\w*)"\]/, '$1')).join(', ')} }`
  }

  function primary() {
    const tk = peek()
    if (!tk) throw new Unsupported('unexpected end')
    if (tk.v === '(' && tk.t === 'op') {
      pos++
      const inner = expr()
      eat(')')
      return `(${inner})`
    }
    if (tk.v === '[' && tk.t === 'op') return array()
    pos++
    if (tk.t === 'num') return tk.v
    if (tk.t === 'str') {
      const plain = jsString(tk.v)
      if (plain !== null) return plain
      const parts = tk.v.slice(1, -1).split(/(\{\$[^}]+\}|\$[A-Za-z_]\w*(?:->\w+)*)/)
      return '`' + parts.map((p, i) => (i % 2 ? `\${${translate(p.replace(/^\{|\}$/g, ''), ctx)}}` : p.replace(/`|\$\{/g, '\\$&'))).join('') + '`'
    }
    if (tk.t === 'var') {
      if (tk.v === 'this') throw new Unsupported('$this')
      if (tk.v === 'loop') { ctx.loop(); return 'loop' }
      if (tk.v === 'errors') { ctx.use('errors'); return 'errors' }
      return ctx.variable(ident(tk.v))
    }
    const lower = tk.v.toLowerCase()
    if (lower === 'true' || lower === 'false' || lower === 'null') return lower
    if (lower === 'array' && is('(')) return array()
    if (is('::')) return staticCall(tk.v)
    if (is('(')) return call(tk.v)
    throw new Unsupported(`constant ${tk.v}`)
  }

  function staticCall(cls) {
    eat('::')
    const method = peek()?.v
    pos++
    if (cls.replace(/^.*\\/, '') === 'Str') {
      const a = args()
      if (method === 'limit') { ctx.use('limit'); return `limit(${a.join(', ')})` }
      if (method === 'upper') return `String(${a[0]}).toUpperCase()`
      if (method === 'lower') return `String(${a[0]}).toLowerCase()`
    }
    if (cls.replace(/^.*\\/, '') === 'Carbon') {
      const a = args()
      if (method === 'parse' && a.length === 1) return a[0]
      if (method === 'now' && !a.length) return 'new Date()'
    }
    throw new Unsupported(`${cls}::${method}`)
  }

  function call(name) {
    // auth()->user() / auth()->id() / auth()->check()
    if (name === 'auth') {
      if (args().length) throw new Unsupported('auth guard')
      eat('->')
      const method = peek()?.v
      pos++
      args()
      ctx.use('auth')
      if (method === 'user') return 'auth.user'
      if (method === 'id') return 'auth.user?.id'
      if (method === 'check') return '!!auth.user'
      if (method === 'guest') return '!auth.user'
      throw new Unsupported(`auth()->${method}()`)
    }
    const a = args()
    const [x, y] = a
    const need = (helper, expression) => { ctx.use(helper); return expression }
    switch (name) {
      case 'route': return need('route', `route(${a.join(', ')})`)
      case 'optional': if (a.length === 1) return x; break
      case 'is_array': return `Array.isArray(${x})`
      case 'url': if (a.length === 1) return x; break
      case 'asset': return `\`/\${${x}}\``
      case '__': case 'trans': if (a.length === 1) return x; break
      case 'old': return a.length > 1 ? y : "''"
      case 'count': return need('size', `size(${x})`)
      case 'isset': return a.map((v) => `${v} != null`).join(' && ')
      case 'empty': return need('isEmpty', `isEmpty(${x})`)
      case 'collect': return x ?? '[]'
      case 'in_array': return `(${y}).includes(${x})`
      case 'implode': return `(${y}).join(${x})`
      case 'number_format': return need('numberFormat', `numberFormat(${a.join(', ')})`)
      case 'ucfirst': return need('ucfirst', `ucfirst(${x})`)
      case 'ucwords': return need('ucwords', `ucwords(${x})`)
      case 'strtoupper': return `String(${x} ?? '').toUpperCase()`
      case 'strtolower': return `String(${x} ?? '').toLowerCase()`
      case 'str_replace': return `String(${a[2]} ?? '').replaceAll(${x}, ${y})`
      case 'abs': case 'round': case 'floor': case 'ceil':
        if (a.length === 1) return `Math.${name}(${x})`
        break
      case 'min': case 'max': if (a.length > 1) return `Math.${name}(${a.join(', ')})`; break
      case 'session': if (a.length === 1) return need('flash', `flash?.[${x}]`); break
      case 'csrf_token': return need('csrf', "csrfToken()")
      case 'now': if (!a.length) return 'new Date()'; break
    }
    throw new Unsupported(`${name}()`)
  }

  function postfix(value) {
    for (;;) {
      if (is('[')) {
        pos++
        const key = expr()
        eat(']')
        value = `${value}?.[${key}]`
      } else if (is('->') || is('?->')) {
        pos++
        const member = peek()
        if (member?.t !== 'name') throw new Unsupported('dynamic property')
        pos++
        value = is('(') ? method(value, member.v, args()) : `${value}?.${member.v}`
      } else return value
    }
  }

  function method(target, name, a) {
    const need = (helper) => ctx.use(helper)
    switch (name) {
      case 'format': need('formatDate'); return `formatDate(${target}, ${a[0]})`
      case 'toDateString': need('formatDate'); return `formatDate(${target}, 'Y-m-d')`
      case 'count': need('size'); return `size(${target})`
      case 'isEmpty': need('isEmpty'); return `isEmpty(${target})`
      case 'isNotEmpty': need('isEmpty'); return `!isEmpty(${target})`
      case 'first': if (!a.length) return `${target}?.[0]`; break
      case 'sum': need('sum'); return `sum(${target}${a.length ? `, ${a[0]}` : ''})`
      case 'implode': return `(${target}).join(${a[0]})`
    }
    // errors bag
    if (target === 'errors') {
      if (name === 'any') return 'Object.keys(errors).length > 0'
      if (name === 'has') return `!!errors[${a[0]}]`
      if (name === 'first') return `errors[${a[0]}]`
      if (name === 'all') return 'Object.values(errors)'
    }
    throw new Unsupported(`->${name}()`)
  }

  const result = expr()
  if (pos < tokens.length) throw new Unsupported(`unexpected "${peek().v}"`)
  return result
}
