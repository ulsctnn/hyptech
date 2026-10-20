// Dev tool: drives headless Chrome over CDP to screenshot the running site at real time, so motion and
// scroll-driven scenes can be checked frame by frame. Not part of the build.
//
// Usage:
//   node scripts/shoot.mjs <outDir> <url> <width>x<height> [flags] [steps...]
//
// Flags:
//   --no-webgl         disable WebGL (fast; the 3D hero falls back to its no-WebGL path)
//   --reduced-motion   emulate prefers-reduced-motion: reduce (set before load, so the intro gate sees it)
//   --dpr=<n>          device pixel ratio (default 1)
//
// Steps (run in order):
//   w:<ms>                       wait
//   k:<name>                     screenshot to <outDir>/<name>.png
//   e:<js>                       evaluate JS in the page (promises are awaited), prints the result
//   go:<selector>,<f>[,<px>]     scroll so <selector> is at fraction f of its own scroll range
//                                (0 = its top at the viewport top, 1 = its bottom at the viewport bottom), plus px.
//                                Uses the site's Lenis instance when present (dev server only), else window.scrollTo
//   y:<px>                       scroll to an absolute position (Lenis aware)
//   p:<f>                        scroll to fraction f (0..1) of the page's scroll range (Lenis aware)
//   m:<x>,<y>                    move the mouse (note: synthetic moves do not fire pointerenter on React handlers)
//   rate:<n>                     slow down / speed up CSS and Web Animations (0.2 = five times slower)
//   key:<name>[,<n>]             press a key n times (Tab, Escape, Enter, ArrowDown, shift+Tab ...), then print the focus
//
// Example:
//   node scripts/shoot.mjs shots http://localhost:3000/ 390x844 --no-webgl w:8000 k:hero go:.pp,0.5 w:2500 k:process
//
// Widths under 820 are emulated as a touch phone (mobile viewport, touch events, coarse pointer).
// Needs Node 22+ (global WebSocket) and Google Chrome or Microsoft Edge installed.
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const [, , out, url, size, ...rest] = process.argv
if (!out || !url || !/^\d+x\d+$/.test(size || '')) {
  console.error('usage: node scripts/shoot.mjs <outDir> <url> <width>x<height> [flags] [steps...]')
  process.exit(1)
}
const [w, h] = size.split('x').map(Number)
const flags = rest.filter((a) => a.startsWith('--'))
const steps = rest.filter((a) => !a.startsWith('--'))
const dpr = Number((flags.find((f) => f.startsWith('--dpr=')) || '--dpr=1').split('=')[1])
const mobile = w < 820

const chrome = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find(existsSync)
if (!chrome) { console.error('Chrome / Edge not found'); process.exit(1) }

mkdirSync(out, { recursive: true })
const port = 9400 + Math.floor(Math.random() * 500)
const profile = join(tmpdir(), `shoot-${port}-${Date.now()}`)
const args = [
  '--headless=new', '--hide-scrollbars', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
  `--window-size=${w},${h}`, '--enable-unsafe-swiftshader', '--use-angle=swiftshader',
  ...(flags.includes('--no-webgl') ? ['--disable-webgl', '--disable-3d-apis'] : []),
  'about:blank',
]
const browser = spawn(chrome, args, { stdio: 'ignore' })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

let targets
for (let i = 0; i < 80; i++) {
  try {
    targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json()
    if (targets.find((t) => t.type === 'page')) break
  } catch {}
  await sleep(250)
}
const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl)
await new Promise((r) => (ws.onopen = r))
let id = 0
const pending = {}
ws.onmessage = (m) => {
  const d = JSON.parse(m.data)
  if (d.id && pending[d.id]) pending[d.id](d.result ?? { error: d.error })
  if (d.method === 'Runtime.exceptionThrown') {
    const x = d.params.exceptionDetails
    console.log('EXCEPTION', (x.exception?.description || x.text || '').slice(0, 500))
  }
  if (d.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(d.params.type)) {
    console.log('CONSOLE', d.params.type, d.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 500))
  }
}
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending[i] = r; ws.send(JSON.stringify({ id: i, method, params })) })
const evaluate = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
  return r.exceptionDetails ? 'ERROR ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text) : r.result?.value
}
// Lenis-aware scroll helper, defined in the page on demand
const SCROLL = `(async (y) => {
  let lenis
  try { lenis = (await import('/src/motion/scroll.js')).getLenis() } catch {}
  if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y)
  return Math.round(y)
})`

await send('Runtime.enable')
await send('Page.enable')
await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr, mobile })
// a headless page never has window focus, so focus / blur events would not fire without this
await send('Emulation.setFocusEmulationEnabled', { enabled: true })
if (mobile) await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 })
if (flags.includes('--reduced-motion')) await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
await send('Page.navigate', { url })

for (const step of steps) {
  const at = step.indexOf(':')
  const k = step.slice(0, at)
  const v = step.slice(at + 1)
  if (k === 'w') await sleep(Number(v))
  else if (k === 'k') {
    const r = await send('Page.captureScreenshot', { format: 'png' })
    writeFileSync(join(out, `${v}.png`), Buffer.from(r.data, 'base64'))
    console.log('SHOT', join(out, `${v}.png`))
  } else if (k === 'e') console.log('EVAL', JSON.stringify(await evaluate(v)))
  else if (k === 'go') {
    const [sel, f = '0', px = '0'] = v.split(',')
    const res = await evaluate(`(() => {
      const el = document.querySelector(${JSON.stringify(sel)})
      if (!el) return 'missing ${sel.replace(/'/g, '')}'
      const top = el.getBoundingClientRect().top + window.scrollY
      return ${SCROLL}(top + (el.offsetHeight - innerHeight) * ${Number(f)} + ${Number(px)})
    })()`)
    console.log('GO', sel, f, '->', res)
  } else if (k === 'y') console.log('Y', await evaluate(`${SCROLL}(${Number(v)})`))
  else if (k === 'p') console.log('P', await evaluate(`${SCROLL}((document.documentElement.scrollHeight - innerHeight) * ${Number(v)})`))
  else if (k === 'm') {
    const [x, y] = v.split(',').map(Number)
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y })
  } else if (k === 'rate') {
    await send('Animation.enable')
    await send('Animation.setPlaybackRate', { playbackRate: Number(v) })
  } else if (k === 'key') {
    const [name, times = '1'] = v.split(',')
    const shift = name.startsWith('shift+')
    const key = shift ? name.slice(6) : name
    const codes = { Tab: 9, Enter: 13, Escape: 27, ArrowDown: 40, ArrowUp: 38, ' ': 32 }
    for (let i = 0; i < Number(times); i++) {
      for (const type of ['rawKeyDown', 'keyUp']) {
        await send('Input.dispatchKeyEvent', { type, key, code: key, windowsVirtualKeyCode: codes[key], modifiers: shift ? 8 : 0 })
      }
      await sleep(60)
    }
    console.log('FOCUS', await evaluate(`(() => { const a = document.activeElement; return a ? a.tagName + ' ' + (a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 40) : '' })()`))
  } else console.log('unknown step', step)
}

ws.close()
browser.kill()
await sleep(400)
try { rmSync(profile, { recursive: true, force: true }) } catch {}
process.exit(0)
