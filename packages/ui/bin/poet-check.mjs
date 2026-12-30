#!/usr/bin/env node
/**
 * Opens pages in Chrome at desktop and phone size and checks them against DESIGN-RULES.md,
 * and against SEO-RULES.md with --seo.
 *
 *   npx poet-check http://localhost:5173 --routes /,/invoices --flow check.flow.json --shots shots
 *   npx poet-check dist/index.html --style
 *
 * Needs Node 22+ and Chrome or Edge (set CHROME_PATH if it is somewhere unusual). No other packages.
 * Exits with 1 when a page has errors. Warnings do not fail the run.
 */
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const HELP = `Usage: poet-check <url or file.html> [options]

  --routes /,/login   Pages to check, separated by commas. Default: the address given.
                      Hash routes work too: "#/home,#/about"
  --flow file.json    Steps to run first, such as signing in. Also a click-through test.
  --shots folder      Save a full-page screenshot of every page at both sizes
  --style             Also warn about gradients, emoji, em dashes and all-capitals text
  --seo               Also check what search engines need (SEO-RULES.md). Use it on the
                      built site or the live one, not on a development server
  --json              Print the result as JSON
  --help              Show this text

Flow file: a list of steps, for example
  [{ "goto": "/login" }, { "fill": "Email", "with": "a@b.com" }, { "click": "Sign in" }, { "see": "Dashboard" }]`

const args = process.argv.slice(2)
const flag = (name) => args.includes(`--${name}`)
const usage = (message) => {
  console.error(`${message}\n\n${HELP}`)
  process.exit(2)
}
const option = (name) => {
  const i = args.indexOf(`--${name}`)
  if (i < 0) return undefined
  if (!args[i + 1] || args[i + 1].startsWith('--')) usage(`--${name} needs a value.`)
  return args[i + 1]
}
const target = args[0]
if (flag('help')) {
  console.log(HELP)
  process.exit(0)
}
if (!target || target.startsWith('--')) usage('Give the address or HTML file to check first.')
if (typeof WebSocket === 'undefined') usage('poet-check needs Node 22 or newer.')

const isUrl = /^(https?|file):\/\//.test(target)
if (!isUrl && !existsSync(target)) usage(`File not found: ${target}`)
const base = isUrl ? target : pathToFileURL(resolve(target)).href
// Git Bash on Windows turns "/login" into "C:/Program Files/Git/login" on the way in; turn it back.
const routes = option('routes')?.replace(/[A-Za-z]:\/[^,]*?\/Git\//g, '/').split(',').map((r) => r.trim()).filter(Boolean) ?? ['']
const flowFile = option('flow')
const flow = flowFile ? JSON.parse(readFileSync(flowFile, 'utf8')) : []
const shots = option('shots')
const style = flag('style')
const seo = flag('seo')
if (seo && !/^https?:/.test(base)) usage('--seo needs a web address, not a file.')

const SIZES = [
  { name: 'desktop', width: 1440, height: 900, mobile: false },
  { name: 'phone', width: 390, height: 844, mobile: true },
]
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function findChrome() {
  const { PROGRAMFILES: pf, 'PROGRAMFILES(X86)': pf86, LOCALAPPDATA: local } = process.env
  const found = [
    process.env.CHROME_PATH,
    ...[pf, pf86, local].filter(Boolean).map((d) => join(d, 'Google/Chrome/Application/chrome.exe')),
    ...[pf, pf86].filter(Boolean).map((d) => join(d, 'Microsoft/Edge/Application/msedge.exe')),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].find((p) => p && existsSync(p))
  if (!found) throw new Error('Chrome or Edge was not found. Set CHROME_PATH to its full path.')
  return found
}

/** Starts a browser with its own temporary profile and talks to it over the DevTools protocol. */
async function openBrowser() {
  const profile = mkdtempSync(join(tmpdir(), 'poet-check-'))
  const child = spawn(findChrome(), ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' })
  const exited = new Promise((r) => child.once('exit', r))
  const cleanUp = async () => {
    await Promise.race([exited, sleep(3000)])
    child.kill()
    try {
      rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
    } catch {
      /* the browser may hold a file a little longer; it is in the temp folder */
    }
  }
  let page
  for (let i = 0; i < 80 && !page; i++) {
    await sleep(150)
    try {
      const port = readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]
      page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page')
    } catch {
      /* not ready yet */
    }
  }
  if (!page) {
    child.kill()
    await cleanUp()
    throw new Error('The browser did not start.')
  }
  const socket = new WebSocket(page.webSocketDebuggerUrl)
  await new Promise((ok, fail) => {
    socket.onopen = ok
    socket.onerror = () => fail(new Error('Could not connect to the browser.'))
  })
  let id = 0
  const waiting = new Map()
  const errors = []
  socket.onmessage = ({ data }) => {
    const m = JSON.parse(data)
    if (m.id) {
      const [ok, fail] = waiting.get(m.id)
      waiting.delete(m.id)
      m.error ? fail(new Error(m.error.message)) : ok(m.result)
    } else if (m.method === 'Runtime.exceptionThrown') {
      const d = m.params.exceptionDetails
      errors.push((d.exception?.description || d.text).split('\n')[0])
    } else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
      const [first = '', ...rest] = m.params.args.map((a) => String(a.value ?? a.description ?? ''))
      errors.push(first.replace(/%[sdifoOc]/g, () => rest.shift() ?? '').split('\n')[0].slice(0, 200))
    } else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') {
      errors.push([m.params.entry.text, m.params.entry.url].filter(Boolean).join(' '))
    }
  }
  const send = (method, params = {}) =>
    new Promise((ok, fail) => {
      waiting.set(++id, [ok, fail])
      socket.send(JSON.stringify({ id, method, params }))
    })
  await Promise.all(['Runtime', 'Page', 'Log'].map((d) => send(`${d}.enable`)))
  const run = async (fn, ...params) => {
    const r = await send('Runtime.evaluate', { expression: `(${fn})(...${JSON.stringify(params)})`, awaitPromise: true, returnByValue: true })
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text)
    return r.result.value
  }
  const close = async () => {
    await send('Browser.close').catch(() => {})
    socket.close()
    await cleanUp()
  }
  return { send, run, errors, close }
}

/* ------------------------------------------------------------------ */
/* Functions below run inside the page                                 */
/* ------------------------------------------------------------------ */

async function settle() {
  const pause = (ms) => new Promise((r) => setTimeout(r, ms))
  const start = Date.now()
  while (document.readyState !== 'complete' && Date.now() - start < 15000) await pause(100)
  // Single-page apps draw after load: wait until the page has stopped changing.
  let last = -1
  for (let same = 0; same < 3 && Date.now() - start < 15000; ) {
    const size = document.body ? document.body.innerHTML.length : 0
    same = size === last ? same + 1 : 0
    last = size
    await pause(120)
  }
  await Promise.race([document.fonts.ready, pause(5000)])
  // Entrance animations would otherwise be measured half way through.
  for (const a of document.getAnimations()) if (a.effect?.getComputedTiming().endTime !== Infinity) a.finish()
}

function step({ click, fill, see, with: value }) {
  const visible = (e) => e.checkVisibility({ visibilityProperty: true })
  const tidy = (s) => (s || '').replace(/\s+/g, ' ').trim()
  if (see !== undefined) return tidy(document.body.innerText).includes(see)
  if (fill !== undefined) {
    const nameOf = (e) => [...(e.labels || [])].map((l) => l.textContent).join(' ') || e.getAttribute('aria-label') || e.placeholder || ''
    const field = [...document.querySelectorAll('input,textarea,select')].filter(visible).find((e) => tidy(nameOf(e)).startsWith(fill))
    if (!field) return false
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), 'value').set.call(field, value)
    field.dispatchEvent(new Event('input', { bubbles: true }))
    field.dispatchEvent(new Event('change', { bubbles: true }))
    return true
  }
  const all = [...document.querySelectorAll('button,a,label,summary,[role=button],[role=tab],[role=menuitem],[role=switch]')].filter((e) => visible(e) && !e.disabled)
  const text = (e) => tidy(e.getAttribute('aria-label') || e.textContent)
  const control = all.find((e) => text(e) === click) || all.find((e) => text(e).startsWith(click))
  if (!control) return false
  control.click()
  return true
}

function inspect({ phone, style }) {
  const found = []
  const add = (level, rule, message, element) => found.push({ level, rule, message, at: element && describe(element) })
  const tidy = (s) => (s || '').replace(/\s+/g, ' ').trim()
  const describe = (e) => {
    const text = tidy(e.getAttribute('aria-label') || e.textContent).slice(0, 40)
    return e.tagName.toLowerCase() + (e.id ? `#${e.id}` : '') + (text ? ` "${text}"` : '')
  }
  const all = [...document.body.querySelectorAll('*')].filter((e) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true }))
  // Text kept only for screen readers is clipped to a pixel or so.
  const readerOnly = (e) => {
    const r = e.getBoundingClientRect()
    return r.width <= 1 || r.height <= 1
  }

  // Page basics
  if (!document.title) add('error', 'title', 'The page has no title')
  if (!document.documentElement.lang) add('error', 'language', 'The html element has no lang')
  if (!document.querySelector('meta[name=viewport]')) add('error', 'viewport', 'No viewport tag, so phones show a shrunken desktop page')
  const h1 = all.filter((e) => e.tagName === 'H1')
  if (!h1.length) add('error', 'heading', 'The page has no h1')
  if (h1.length > 1) add('warning', 'heading', `The page has ${h1.length} h1 headings`)

  // Sideways scrolling
  const width = document.documentElement.clientWidth
  if (document.documentElement.scrollWidth > width) {
    const wide = all.filter((e) => e.getBoundingClientRect().right > width + 1).sort((a, b) => b.getBoundingClientRect().right - a.getBoundingClientRect().right)[0]
    add('error', 'overflow', `The page scrolls sideways (${document.documentElement.scrollWidth}px wide on a ${width}px screen)`, wide)
  }

  // Images and fonts
  for (const img of document.images) {
    if (img.complete && !img.naturalWidth && img.currentSrc) add('error', 'image', `Image did not load: ${img.currentSrc.slice(0, 100)}`)
    if (!img.hasAttribute('alt')) add('error', 'image', 'Image has no alt text (use alt="" if it is decoration)', img)
  }
  for (const f of document.fonts) if (f.status === 'error') add('warning', 'font', `Font did not load: ${f.family} ${f.weight}`)

  // Names for screen readers
  const nameOf = (e) => {
    const by = (e.getAttribute('aria-labelledby') || '').split(' ').map((id) => document.getElementById(id)?.textContent || '').join(' ')
    const inside = [...e.querySelectorAll('img[alt],[aria-label],svg title')].map((x) => x.getAttribute('alt') || x.getAttribute('aria-label') || x.textContent).join(' ')
    const labels = [...(e.labels || [])].map((l) => l.textContent).join(' ')
    const own = /^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName) ? (/^(submit|button|reset)$/.test(e.type) ? e.value : '') : e.textContent
    return tidy([by, e.getAttribute('aria-label'), labels, own, inside, e.title].join(' '))
  }
  const controls = all.filter((e) => e.matches('button,a[href],input:not([type=hidden]),select,textarea,[role=button],[role=switch],[role=tab],[role=combobox]') && !e.closest('[aria-hidden=true]'))
  for (const c of controls) if (!nameOf(c)) add('error', 'name', c.placeholder ? 'Field has a placeholder but no label' : 'Control has no name for screen readers', c)

  // Touch targets, measured on the phone size only
  if (phone) {
    const targets = []
    for (const c of controls) {
      const inText = c.tagName === 'A' && getComputedStyle(c).display === 'inline'
      const box = c.closest('label') || c.labels?.[0] || c
      const r = (/^(checkbox|radio)$/.test(c.type) ? box : c).getBoundingClientRect()
      if (!inText && !c.disabled && !readerOnly(c)) targets.push({ c, r, x: r.x + r.width / 2, y: r.y + r.height / 2, small: Math.min(r.width, r.height) < 24 })
    }
    for (const t of targets) {
      const size = Math.round(Math.min(t.r.width, t.r.height))
      // WCAG 2.2 allows less than 24px when a 24px circle on the target touches no other target.
      const crowded = targets.some((o) => {
        if (o === t || o.c.contains(t.c) || t.c.contains(o.c)) return false
        const dx = Math.max(o.r.left - t.x, 0, t.x - o.r.right)
        const dy = Math.max(o.r.top - t.y, 0, t.y - o.r.bottom)
        return Math.hypot(dx, dy) < 12 || (o.small && Math.hypot(o.x - t.x, o.y - t.y) < 24)
      })
      if (t.small && crowded) add('error', 'touch', `Touch target is ${size}px and too close to another, the minimum is 24px`, t.c)
      else if (Math.round(t.r.height) < 44) add('warning', 'touch', 'Touch target is less than 44px tall', t.c)
    }
  }

  // Text contrast and size
  const ctx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })
  const cache = new Map()
  const rgba = (colour) => {
    if (!cache.has(colour)) {
      ctx.clearRect(0, 0, 1, 1)
      ctx.fillStyle = colour
      ctx.fillRect(0, 0, 1, 1)
      const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data
      cache.set(colour, [r, g, b, a / 255])
    }
    return cache.get(colour)
  }
  const over = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])).concat(1)
  const light = (c) => {
    const [r, g, b] = c.slice(0, 3).map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  // Overlays that ignore the mouse still cover what is behind the text, so make them count.
  const reach = Object.assign(document.createElement('style'), { textContent: '*{pointer-events:auto!important}' })
  document.head.append(reach)
  /** The solid colour painted behind an element's text, or null when a picture or gradient makes it unknowable. */
  const behind = (e) => {
    const inView = (r) => r.top >= 0 && r.bottom <= innerHeight
    if (!inView(e.getBoundingClientRect())) e.scrollIntoView({ block: 'center', behavior: 'instant' })
    const range = document.createRange()
    range.selectNodeContents(e)
    const r = [...range.getClientRects()].find((x) => x.width && x.height) || e.getBoundingClientRect()
    const stack = document.elementsFromPoint(r.x + r.width / 2, r.y + r.height / 2)
    const from = stack.indexOf(e)
    if (from < 0) return null
    const layers = []
    for (const x of stack.slice(from)) {
      const s = getComputedStyle(x)
      if (s.backgroundImage !== 'none' || (x !== e && /^(img|video|canvas|svg|picture|iframe)$/i.test(x.tagName))) return null
      const c = rgba(s.backgroundColor)
      if (c[3] > 0) layers.push(c)
      if (c[3] === 1) break
    }
    return layers.reverse().reduce((under, top) => over(top, under), [255, 255, 255, 1])
  }
  const seen = new Set()
  for (const e of all) {
    if (![...e.childNodes].some((n) => n.nodeType === 3 && /[\p{L}\p{N}]/u.test(n.data)) || readerOnly(e)) continue
    const s = getComputedStyle(e)
    const size = parseFloat(s.fontSize)
    if (size < 12) add('warning', 'text-size', `Text is ${size}px, keep it at 12px or more`, e)
    if (e.closest(':disabled,[aria-disabled=true],[aria-hidden=true]')) continue
    const back = behind(e)
    if (!back) continue
    const a = light(over(rgba(s.color), back))
    const b = light(back)
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
    const need = size >= 24 || (size >= 18.66 && +s.fontWeight >= 700) ? 3 : 4.5
    const key = `${s.color}|${back}|${need}`
    // One report for each colour pair, not one for each line of text.
    if (ratio < need && !seen.has(key)) {
      seen.add(key)
      add('error', 'contrast', `Contrast is ${(Math.floor(ratio * 100) / 100).toFixed(2)}:1, it needs ${need}:1`, e)
    }
  }

  reach.remove()
  scrollTo({ top: 0, behavior: 'instant' })

  // House style
  if (style) {
    const text = document.body.innerText
    const gradients = all.filter((e) => getComputedStyle(e).backgroundImage.includes('gradient('))
    if (gradients.length) add('warning', 'style', `${gradients.length} gradient background${gradients.length > 1 ? 's' : ''}`, gradients[0])
    const emoji = text.match(/\p{Emoji_Presentation}/gu)
    if (emoji) add('warning', 'style', `Emoji in the text: ${[...new Set(emoji)].slice(0, 5).join(' ')}. Use the icon set`)
    const dashes = text.match(/[^.\n]{0,24}\u2014[^.\n]{0,24}/g)
    if (dashes) add('warning', 'style', `${dashes.length} em dash${dashes.length > 1 ? 'es' : ''}, first: "${tidy(dashes[0])}"`)
    const capitals = all.filter((e) => getComputedStyle(e).textTransform === 'uppercase' && [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim().length > 3))
    if (capitals.length) add('warning', 'style', `${capitals.length} label${capitals.length > 1 ? 's' : ''} set in all capitals`, capitals[0])
  }
  return found
}

/* ------------------------------------------------------------------ */

const addressOf = (route) => new URL(route, base).href
const fileName = (route) => route.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'home'

async function checkAt(size) {
  const browser = await openBrowser()
  const results = []
  const resize = (height) => browser.send('Emulation.setDeviceMetricsOverride', { width: size.width, height, deviceScaleFactor: 1, mobile: size.mobile })
  const goto = async (route) => {
    const { errorText } = await browser.send('Page.navigate', { url: addressOf(route) })
    if (errorText) throw new Error(`Could not open ${addressOf(route)} (${errorText})`)
    await sleep(100)
    await browser.run(settle)
  }
  const takeErrors = () => [...new Set(browser.errors.splice(0))].map((message) => ({ level: 'error', rule: 'script', message }))
  try {
    await resize(size.height)
    if (flow.length) {
      const findings = []
      if (!('goto' in flow[0])) await goto(routes[0])
      for (const [i, s] of flow.entries()) {
        if ('goto' in s) {
          await goto(s.goto)
          continue
        }
        let ok = false
        for (let tries = 0; tries < 25 && !ok; tries++) {
          ok = await browser.run(step, s)
          if (!ok) await sleep(200)
        }
        if (!ok) {
          const [verb] = Object.keys(s)
          findings.push({ level: 'error', rule: 'flow', message: `Step ${i + 1} failed: ${verb} "${s[verb]}"` })
          break
        }
        await browser.run(settle)
      }
      results.push({ page: 'flow', size: size.name, findings: [...findings, ...takeErrors()] })
    }
    for (const route of routes) {
      await resize(size.height)
      await goto(route)
      const findings = await browser.run(inspect, { phone: size.mobile, style })
      const landed = await browser.run(() => location.href)
      if (landed.replace(/\/$/, '') !== addressOf(route).replace(/\/$/, '')) findings.push({ level: 'warning', rule: 'redirect', message: `Went to ${landed} instead, so that page was checked` })
      if (shots) {
        const folder = join(shots, size.name)
        mkdirSync(folder, { recursive: true })
        await resize(Math.max(size.height, await browser.run(() => document.documentElement.scrollHeight)))
        await sleep(150)
        const { data } = await browser.send('Page.captureScreenshot', { format: 'png' })
        writeFileSync(join(folder, `${fileName(route)}.png`), Buffer.from(data, 'base64'))
      }
      results.push({ page: route || target, size: size.name, findings: [...findings, ...takeErrors()] })
    }
  } finally {
    await browser.close()
  }
  return results
}

/* ------------------------------------------------------------------ */
/* Search engines (--seo), see SEO-RULES.md                            */
/* ------------------------------------------------------------------ */

/** Runs inside the page: compares the HTML the server sent with what the browser drew. */
async function inspectSeo({ html, url, home }) {
  const found = []
  const add = (level, message) => found.push({ level, rule: 'seo', message })
  const tidy = (s) => (s || '').replace(/\s+/g, ' ').trim()
  const sent = new DOMParser().parseFromString(html, 'text/html')
  const words = (doc) => {
    const body = doc.body.cloneNode(true)
    for (const e of body.querySelectorAll('script,style,noscript,template')) e.remove()
    return (body.innerHTML.replace(/<[^>]+>/g, ' ').match(/[\p{L}\p{N}]+/gu) || []).length
  }
  const meta = (name) => tidy(sent.querySelector(`meta[name="${name}"],meta[property="${name}"]`)?.content)

  // Text before scripts
  const before = words(sent)
  const after = words(document)
  if (before < after / 2) add('error', `The server sends ${before} words, the finished page has ${after}. Prerender the page`)
  if (!tidy(sent.querySelector('h1')?.textContent)) add('error', 'The HTML from the server has no h1')

  // The page describes itself
  const title = tidy(sent.querySelector('title')?.textContent)
  const description = meta('description')
  if (!title) add('error', 'The HTML from the server has no title')
  if (!description) add('error', 'No meta description')
  else if (description.length < 50 || description.length > 200) add('warning', `The meta description is ${description.length} characters, aim for about 150`)
  const canonicals = [...sent.querySelectorAll('link[rel=canonical]')].map((l) => l.getAttribute('href') || '')
  const path = (u) => new URL(u, url).pathname.replace(/\/$/, '')
  if (canonicals.length !== 1) add('error', canonicals.length ? `${canonicals.length} canonical links, there must be one` : 'No canonical link')
  else if (!/^https?:\/\//.test(canonicals[0])) add('error', `The canonical link is not a full address: ${canonicals[0]}`)
  else if (path(canonicals[0]) !== path(url)) add('error', `The canonical link points to another page: ${canonicals[0]}`)
  const drawn = document.querySelector('meta[name=robots]')?.content || ''
  if ([meta('robots'), meta('googlebot'), drawn].join().split(',').some((d) => /^\s*(noindex|none)\s*$/i.test(d))) add('error', 'The page is set to noindex, so it will not be listed')
  const missing = ['og:title', 'og:description', 'og:url', 'og:image', 'twitter:card'].filter((n) => !meta(n))
  if (missing.length) add('warning', `Missing for shared links: ${missing.join(', ')}`)
  if (meta('og:image') && !/^https?:\/\//.test(meta('og:image'))) add('warning', 'og:image is not a full address')

  // Structured data
  const things = []
  for (const s of sent.querySelectorAll('script[type="application/ld+json"]')) {
    try {
      const data = JSON.parse(s.textContent)
      for (const d of [data].flat()) things.push(...(d['@graph'] || [d]))
    } catch {
      add('error', 'Structured data is not valid JSON')
    }
  }
  if (home) {
    const site = things.find((t) => [t['@type']].flat().includes('WebSite'))
    const name = tidy(site?.name)
    if (!name || !site.url) add('error', 'The homepage has no WebSite structured data with a name and url')
    else {
      if (path(site.url)) add('error', `The WebSite url is not the root of the site: ${site.url}`)
      if (meta('og:site_name') !== name) add('error', `og:site_name is "${meta('og:site_name')}", the WebSite name is "${name}"`)
      if (!title.includes(name)) add('error', `The homepage title does not contain the site name "${name}"`)
    }
    if (!things.some((t) => /Organization|LocalBusiness|School|NGO|Corporation/.test([t['@type']].flat().join()))) add('warning', 'The homepage has no Organization structured data')

    const icons = [...sent.querySelectorAll('link[rel~=icon]')].map((l) => new URL(l.getAttribute('href') || '', url).href)
    const sizes = await Promise.all(icons.map((src) => new Promise((done) => {
      const img = new Image()
      img.onload = () => done({ width: img.naturalWidth, height: img.naturalHeight, vector: /\.svg(\?|$)/.test(src) })
      img.onerror = () => done(null)
      img.src = src
    })))
    const loaded = sizes.filter(Boolean)
    if (!icons.length) add('error', 'The homepage has no <link rel="icon">')
    else if (!loaded.some((i) => i.width === i.height && (i.vector || i.width >= 48))) add('error', `No square icon of 48px or more (found ${loaded.map((i) => `${i.width}x${i.height}`).join(', ') || 'none that load'})`)
  }
  const files = performance.getEntriesByType('resource').map((r) => r.name).filter((n) => new URL(n).origin === location.origin && /\.(js|css|png|jpe?g|webp|avif|svg)(\?|$)/i.test(n))
  return { found, title, description, files }
}

/** Reads the rules robots.txt gives to every crawler and to Google, and returns a test for an address path. */
function readRobots(text) {
  const groups = []
  let open = false
  for (const line of text.split(/\r?\n/)) {
    const [, key, value] = line.replace(/#.*/, '').match(/^\s*([\w-]+)\s*:\s*(.*?)\s*$/) || []
    if (!key) continue
    const k = key.toLowerCase()
    if (k === 'user-agent') {
      if (!open) groups.push({ agents: [], rules: [] })
      groups.at(-1).agents.push(value.toLowerCase())
      open = true
    } else if (k === 'allow' || k === 'disallow') {
      open = false
      if (value && groups.length) groups.at(-1).rules.push({ allow: k === 'allow', value })
    }
  }
  const pick = (agent) => groups.filter((g) => g.agents.includes(agent)).flatMap((g) => g.rules)
  const rules = groups.some((g) => g.agents.includes('googlebot')) ? pick('googlebot') : pick('*')
  const match = (value) => new RegExp('^' + value.replace(/[.+?^{}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*'))
  return (path) => {
    // The longest matching rule wins, and allow wins a tie.
    const best = rules.filter((r) => match(r.value).test(path)).sort((a, b) => b.value.length - a.value.length || b.allow - a.allow)[0]
    return !best || best.allow
  }
}

async function checkSeo() {
  const root = new URL('/', base)
  const local = /^(localhost|127\.|\[::1\]|.*\.(localhost|test)$)/.test(root.hostname)
  const get = async (url, redirect = 'manual') => {
    try {
      const r = await fetch(url, { redirect, signal: AbortSignal.timeout(15000) })
      return { status: r.status, to: r.headers.get('location'), robots: r.headers.get('x-robots-tag') || '', text: await r.text() }
    } catch (error) {
      return { status: 0, text: '', robots: '', why: error.cause?.code || error.name }
    }
  }
  /** The same path on the site being checked: a local copy names the public address in its tags. */
  const here = (url) => {
    const u = new URL(url, root)
    return new URL(u.pathname + u.search, root).href
  }
  const plain = (url) => new URL(url, root).pathname.replace(/\/$/, '') || '/'
  const site = []
  const add = (level, message) => site.push({ level, rule: 'seo', message })

  // robots.txt and sitemaps
  const robots = await get(new URL('/robots.txt', root))
  const isRobots = robots.status === 200 && !/<html/i.test(robots.text)
  if (!isRobots) add('error', 'There is no robots.txt')
  const allowed = readRobots(isRobots ? robots.text : '')
  const named = isRobots ? [...robots.text.matchAll(/^\s*sitemap\s*:\s*(\S+)/gim)].map((m) => m[1]) : []
  if (isRobots && !named.length) add('error', 'robots.txt does not name a sitemap')
  const listed = []
  const queue = named.length ? [...named] : ['/sitemap.xml']
  for (let i = 0; i < queue.length && i < 20; i++) {
    const map = await get(here(queue[i]), 'follow')
    const places = [...map.text.matchAll(/<loc>\s*(.*?)\s*<\/loc>/gs)].map((m) => m[1].replace(/&amp;/g, '&'))
    if (map.status !== 200 || !/<(urlset|sitemapindex)/.test(map.text)) add('error', `Sitemap could not be read: ${queue[i]}`)
    else if (/<sitemapindex/.test(map.text)) queue.push(...places)
    else listed.push(...places)
  }
  // Large sitemaps are sampled evenly, so the run stays short.
  const LIMIT = 60
  const sample = listed.length > LIMIT ? Array.from({ length: LIMIT }, (_, i) => listed[Math.floor((i * listed.length) / LIMIT)]) : listed
  const bad = []
  for (let i = 0; i < sample.length; i += 6) {
    bad.push(...(await Promise.all(sample.slice(i, i + 6).map(async (url) => ({ url, ...(await get(here(url))) })))).filter((r) => r.status !== 200))
  }
  for (const b of bad.slice(0, 5)) add('error', `The sitemap lists an address that returns ${b.status || b.why}: ${b.url}`)
  if (bad.length > 5) add('error', `The sitemap lists ${bad.length - 5} more addresses that do not return 200`)
  const blocked = listed.filter((u) => !allowed(new URL(u, root).pathname))
  if (blocked.length) add('error', `The sitemap lists ${blocked.length} address${blocked.length > 1 ? 'es' : ''} that robots.txt blocks, first: ${blocked[0]}`)

  // Addresses
  const lost = await get(new URL('/poet-check-no-such-page', root))
  if (lost.status !== 404 && lost.status !== 410) add('error', `A page that does not exist returns ${lost.status || lost.why}, it must return 404`)
  if ((await get(new URL('/favicon.ico', root), 'follow')).status !== 200) add('error', 'There is no /favicon.ico')
  if (!local && root.protocol === 'https:') {
    const twin = root.hostname.startsWith('www.') ? root.hostname.slice(4) : `www.${root.hostname}`
    for (const url of [`http://${root.host}/`, `https://${twin}/`]) {
      const r = await get(url)
      if (!r.status) continue // that address does not exist, or cannot be reached
      if (![301, 308].includes(r.status) || new URL(r.to, url).href !== root.href) add('error', `${url} must go straight to ${root.href} with a 301, it returns ${r.status}${r.to ? ` to ${r.to}` : ''}`)
    }
  }

  // Pages
  const results = [{ page: 'site', size: 'seo', findings: site }]
  const seen = []
  const browser = await openBrowser()
  try {
    for (const route of routes) {
      const url = addressOf(route)
      const findings = []
      const note = (message, level = 'error') => findings.push({ level, rule: 'seo', message })
      results.push({ page: route || target, size: 'seo', findings })
      if (new URL(url).hash) note('Search engines ignore the part after #, so this page cannot be listed')
      const page = await get(url)
      if (page.status !== 200) {
        note(`Returns ${page.status || page.why}${page.to ? ` and goes to ${page.to}` : ''}, a public page returns 200`)
        continue
      }
      if (page.robots.split(',').some((d) => /^\s*([\w-]+:\s*)?(noindex|none)\s*$/i.test(d) && !/^\s*max-/i.test(d))) note('The X-Robots-Tag header is set to noindex')
      const { pathname } = new URL(url)
      if (!allowed(pathname)) note('robots.txt blocks this page')
      if (listed.length && !listed.some((u) => plain(u) === plain(url))) note('The page is not in the sitemap')
      if (pathname !== '/') {
        const other = new URL(url)
        other.pathname = pathname.endsWith('/') ? pathname.slice(0, -1) : `${pathname}/`
        if ((await get(other)).status === 200) note(`Also answers at ${other.pathname}. Redirect one form to the other`, 'warning')
      }
      const { errorText } = await browser.send('Page.navigate', { url })
      if (errorText) throw new Error(`Could not open ${url} (${errorText})`)
      await sleep(100)
      await browser.run(settle)
      const { found, title, description, files } = await browser.run(inspectSeo, { html: page.text, url, home: pathname === '/' })
      findings.push(...found)
      const hidden = files.filter((f) => !allowed(new URL(f).pathname))
      if (hidden.length) note(`robots.txt blocks ${hidden.length} file${hidden.length > 1 ? 's' : ''} the page needs, first: ${hidden[0]}`)
      for (const s of seen) {
        if (title && s.title === title) note(`Has the same title as ${s.route}`)
        if (description && s.description === description) note(`Has the same description as ${s.route}`)
      }
      seen.push({ route: route || target, title, description })
    }
  } finally {
    await browser.close()
  }
  return results
}

try {
  const results = (await Promise.all([...SIZES.map(checkAt), ...(seo ? [checkSeo()] : [])])).flat()
  const count = (level) => results.reduce((n, r) => n + r.findings.filter((f) => f.level === level).length, 0)
  const errors = count('error')
  const warnings = count('warning')
  if (flag('json')) console.log(JSON.stringify({ errors, warnings, results }, null, 2))
  else {
    for (const { page, size, findings } of results) {
      console.log(`\n${page} (${size}): ${findings.length ? '' : 'ok'}`)
      const groups = Map.groupBy(findings, (f) => `${f.level}|${f.rule}|${f.message}`)
      for (const [, same] of [...groups].sort(([a], [b]) => a.localeCompare(b))) {
        const { level, rule, message, at } = same[0]
        console.log(`  ${level.padEnd(7)}  ${rule.padEnd(9)}  ${message}${at ? `, at ${at}` : ''}${same.length > 1 ? ` and ${same.length - 1} more` : ''}`)
      }
    }
    console.log(`\n${errors} errors, ${warnings} warnings on ${routes.length} page${routes.length > 1 ? 's' : ''} at ${SIZES.length} sizes${seo ? ', with SEO' : ''}`)
  }
  process.exitCode = errors ? 1 : 0
} catch (error) {
  console.error(`poet-check could not finish: ${error.message}`)
  process.exitCode = 2
}
