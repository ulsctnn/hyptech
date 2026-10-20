// Hero 3D scene: a glossy sunset "idea" (a liquid noise blob) that resolves into a "product" (a rounded,
// precise solid) as the hero is scrolled. setProgress(0..1) drives the morph; the pointer tilts it.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { lights } from './glow.js'

// Ashima 3D simplex noise (MIT)
const NOISE = `
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);
  vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
  float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);
  vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;
  return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`

// surface point for a unit direction: blob at uMorph 0, rounded cube (superellipsoid) at uMorph 1
const SHAPE = `
vec3 shape(vec3 d){
  float n=snoise(d*.85+vec3(0.,uTime*.14,uTime*.1));
  float n2=snoise(d*1.9-vec3(uTime*.17))*.22;
  vec3 blob=d*(1.+(n+n2)*.2);
  vec3 a=abs(d);
  float k=7.;
  float r=pow(pow(a.x,k)+pow(a.y,k)+pow(a.z,k),1./k);
  vec3 box=d/r*.86;
  float m=smoothstep(0.,1.,uMorph);
  return mix(blob,box*(1.+n*.012),m);
}`

const noop = { setProgress() {}, setActive() {}, dispose() {} }

// probe on a throwaway canvas first: three logs console errors when it cannot get a context
const hasWebGL = () => {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

export function createHeroScene(canvas, { reduce = false } = {}) {
  const coarse = matchMedia('(pointer: coarse)').matches
  // no WebGL: the CSS sunset sphere (.hero3d-orb) takes the form's place
  const fallback = () => { document.documentElement.classList.add('no-webgl'); return noop }
  if (!hasWebGL()) return fallback()
  let renderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  } catch {
    return fallback()
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.25 : 2))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04)
  scene.environment = envRT.texture

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50)
  camera.position.set(0, 0, 6)

  // warm key, purple fill, amber top: the sunset lives in the reflections
  const key = new THREE.DirectionalLight(0xff6b3a, 2.4); key.position.set(4, 2, 3)
  const fill = new THREE.DirectionalLight(0x8e3586, 2.6); fill.position.set(-4, -1, 2)
  const top = new THREE.DirectionalLight(0xffb05a, 1.3); top.position.set(0, 4, -2)
  scene.add(key, fill, top)

  const uniforms = { uTime: { value: 0 }, uMorph: { value: 0 } }
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, roughness: 0.2, metalness: 0.12,
    clearcoat: 1, clearcoatRoughness: 0.07, iridescence: 0.55, iridescenceIOR: 1.35,
  })
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms)
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\nuniform float uTime;\nuniform float uMorph;\nvarying vec3 vDir;\n${NOISE}\n${SHAPE}`)
      // displaced surface: normals from two nearby samples on the same shape function
      .replace('#include <beginnormal_vertex>', `
        vec3 d0=normalize(position);
        vec3 tA=normalize(cross(d0,abs(d0.y)>.99?vec3(1.,0.,0.):vec3(0.,1.,0.)));
        vec3 tB=cross(d0,tA);
        vec3 p0=shape(d0);
        vec3 pA=shape(normalize(d0+tA*.012));
        vec3 pB=shape(normalize(d0+tB*.012));
        vec3 objectNormal=normalize(cross(pA-p0,pB-p0));
        vDir=d0;`)
      .replace('#include <begin_vertex>', 'vec3 transformed=p0;')
    // sunset ramp across the body (linear-space versions of the brand stops)
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vDir;')
      .replace('vec4 diffuseColor = vec4( diffuse, opacity );', `
        float g=clamp(dot(vDir,normalize(vec3(.55,-.75,.25)))*.5+.5,0.,1.);
        vec3 sc=mix(vec3(.27,.035,.22),vec3(.71,.004,.045),smoothstep(.0,.38,g));
        sc=mix(sc,vec3(1.,.07,.037),smoothstep(.34,.68,g));
        sc=mix(sc,vec3(1.,.43,.1),smoothstep(.66,1.,g));
        vec4 diffuseColor=vec4(diffuse*sc,opacity);`)
  }
  const geo = new THREE.IcosahedronGeometry(1, coarse ? 40 : 56)
  const hero = new THREE.Mesh(geo, mat)
  scene.add(hero)

  let target = 0, prog = 0, px = 0, py = 0, tx = 0, ty = 0
  let viewW = 1, viewH = 1, aspect = 1

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    aspect = w / h
    camera.aspect = aspect
    camera.updateProjectionMatrix()
    viewH = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z
    viewW = viewH * aspect
    if (reduce) render(0)
  }
  const ease = (x) => x * x * (3 - 2 * x)
  const clamp = (x) => Math.min(1, Math.max(0, x))

  function render(now) {
    const t = reduce ? 12 : now / 1000
    prog += (target - prog) * 0.08
    px += (tx - px) * 0.05
    py += (ty - py) * 0.05
    uniforms.uTime.value = t
    uniforms.uMorph.value = ease(clamp((prog - 0.06) / 0.5))

    // wide screens: form sits right of the headline, then glides to centre; narrow: above the copy
    const wide = aspect >= 1
    const e = ease(clamp(prog / 0.8))
    // narrow: the copy owns the lower ~55% of the screen, so the form lives in the band between the nav
    // and the headline (centre ~29% from the top) and is sized to fit both that band and the width
    const x0 = wide ? viewW * 0.25 : 0
    const y0 = wide ? -viewH * 0.02 : viewH * 0.21
    const s0 = wide ? 0.86 : Math.min(viewH * 0.105, viewW * 0.3) * 1.1
    // end: the product floats a little above centre so the word "product" stays readable beneath it
    const y1 = viewH * (wide ? 0.13 : 0.14)
    hero.position.set(x0 * (1 - e), y0 + (y1 - y0) * e, 0)
    hero.scale.setScalar(s0 * (1 - 0.12 * e))
    hero.rotation.set(0.35 + py * 0.35 + e * 0.45, t * 0.12 + px * 0.5 + e * Math.PI * 0.75, e * 0.2)

    renderer.render(scene, camera)
  }
  // where the form is on screen, for the comet to keep clear of (read on demand, a few times a second)
  const light = () => {
    if (document.documentElement.classList.contains('hz-live')) return null
    const r = canvas.getBoundingClientRect()
    if (r.bottom <= 0 || r.top >= window.innerHeight) return null
    return { x: r.left + (hero.position.x / viewW + 0.5) * r.width, y: r.top + (0.5 - hero.position.y / viewH) * r.height, r: ((hero.scale.x * 1.5) / viewH) * r.height }
  }
  lights.add(light)

  // `active` is false while something opaque covers the canvas (the home horizon): one frame is drawn so the form
  // is already there when the cover lifts, then nothing until it is wanted again
  let raf = 0, visible = true, active = true, last = 0
  const loop = (now) => {
    // phones: 30fps is plenty for a slow liquid form and leaves room for the page to scroll smoothly
    if (coarse && now - last < 32) { raf = requestAnimationFrame(loop); return }
    last = now
    render(now)
    if (visible && active && !reduce) raf = requestAnimationFrame(loop)
  }
  const onMove = (e) => {
    tx = (e.clientX / window.innerWidth) * 2 - 1
    ty = (e.clientY / window.innerHeight) * 2 - 1
  }
  const io = new IntersectionObserver(([en]) => {
    visible = en.isIntersecting
    cancelAnimationFrame(raf)
    if (visible && active && !reduce) raf = requestAnimationFrame(loop)
  })
  io.observe(canvas)
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  resize()
  addEventListener('pointermove', onMove, { passive: true })
  raf = requestAnimationFrame(loop)

  return {
    setProgress(p) {
      target = p
      if (reduce) render(0)
    },
    setActive(on) {
      if (on === active) return
      active = on
      cancelAnimationFrame(raf)
      if (on) { if (visible && !reduce) raf = requestAnimationFrame(loop) } else if (!reduce) render(performance.now())
    },
    dispose() {
      lights.delete(light)
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      removeEventListener('pointermove', onMove)
      scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose() })
      envRT.dispose()
      pmrem.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
