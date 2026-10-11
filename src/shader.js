import FRAG from './frag.glsl?raw'

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'
const noop = () => {}

// Starts the sunset shader on a canvas. Returns a cleanup fn.
export function startShader(canvas, speed = 1) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' })
  if (!gl) { canvas.style.display = 'none'; return noop }

  const compile = (type, src) => {
    const s = gl.createShader(type)
    gl.shaderSource(s, src)
    gl.compileShader(s)
    return s
  }
  const prog = gl.createProgram()
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT))
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.style.display = 'none'; return noop }
  gl.useProgram(prog)

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, 'p')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

  const uRes = gl.getUniformLocation(prog, 'u_res')
  const uTime = gl.getUniformLocation(prog, 'u_time')
  const uMouse = gl.getUniformLocation(prog, 'u_mouse')

  const coarse = matchMedia('(pointer: coarse)').matches // phones and tablets: fewer pixels, 30fps
  const scale = Math.min(window.devicePixelRatio || 1, 1.5) * (coarse ? 0.4 : 0.6) // soft gradient, cheap
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const host = canvas.parentElement
  const t0 = performance.now() + Math.random() * 20000
  let mx = 0.5, my = 0.5, tx = 0.5, ty = 0.5, visible = true, raf = 0, last = 0

  function frame(now) {
    if (!visible) return
    if (coarse && now - last < 33) { raf = requestAnimationFrame(frame); return }
    last = now
    mx += (tx - mx) * 0.05
    my += (ty - my) * 0.05
    gl.uniform2f(uRes, canvas.width, canvas.height)
    gl.uniform1f(uTime, reduce ? 30 : ((now - t0) / 1000) * speed)
    gl.uniform2f(uMouse, mx, my)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    if (!reduce) raf = requestAnimationFrame(frame)
  }
  const resize = () => {
    canvas.width = Math.max(2, Math.round(canvas.clientWidth * scale))
    canvas.height = Math.max(2, Math.round(canvas.clientHeight * scale))
    gl.viewport(0, 0, canvas.width, canvas.height)
    if (reduce) frame(performance.now())
  }
  const onMove = (e) => {
    const b = host.getBoundingClientRect()
    tx = (e.clientX - b.left) / b.width
    ty = 1 - (e.clientY - b.top) / b.height
  }

  // On context loss, hide the canvas so the CSS gradient behind it shows instead of a frozen or black frame.
  const onLost = (e) => { e.preventDefault(); cancelAnimationFrame(raf); canvas.style.display = 'none' }
  canvas.addEventListener('webglcontextlost', onLost)

  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    if (visible && !reduce) { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame) }
  })
  io.observe(host)
  host.addEventListener('pointermove', onMove)
  // ResizeObserver, not just window resize: layout shifts (fonts, mobile toolbar) change the canvas box without a window resize
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  resize()
  raf = requestAnimationFrame(frame)

  return () => {
    cancelAnimationFrame(raf)
    io.disconnect()
    ro.disconnect()
    host.removeEventListener('pointermove', onMove)
    canvas.removeEventListener('webglcontextlost', onLost)
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}
