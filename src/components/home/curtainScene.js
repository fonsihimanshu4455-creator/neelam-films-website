// Theatre curtain opening for the Home hero. Loaded on demand (dynamic import),
// so three.js never reaches the main bundle. Two planes; folds, gathering,
// the lagging hem and the settle are all in the vertex shader (no physics).
import { Camera, Mesh, PlaneGeometry, Scene, ShaderMaterial, WebGLRenderer } from 'three'

// Timeline in seconds after the curtain starts moving.
const OPEN = 1.1 // top edge travel
const LAG = 0.22 // the hem follows the top this much later
const EXIT_AT = 1.45
const EXIT = 0.5
export const TOTAL = EXIT_AT + EXIT

const vertex = /* glsl */ `
  uniform float uT, uSide, uFolds, uExit;
  varying vec2 vUv;
  varying float vDepth;
  float io(float x) { x = clamp(x, 0.0, 1.0); return x < 0.5 ? 4.0*x*x*x : 1.0 - pow(-2.0*x + 2.0, 3.0) / 2.0; }
  void main() {
    // u: 0 at the outer edge, 1 at the centre seam. v: 0 hem, 1 top.
    float u = uSide < 0.0 ? uv.x : 1.0 - uv.x;
    float v = uv.y;
    float p = io((uT - ${LAG.toFixed(2)} * (1.0 - v)) / ${OPEN.toFixed(2)});
    float w = mix(1.0, 0.17, p);                // gathered width of the cloth
    float x = 1.0 - u * w;                       // distance from the seam side, in NDC
    // Settle: the leading edge swings past and comes back, the hem more than the top.
    float s = max(uT - ${(OPEN + LAG * 0.5).toFixed(2)}, 0.0);
    x -= 0.035 * exp(-5.0 * s) * sin(11.0 * s) * u * (1.0 - 0.6 * v) * step(0.0001, s);
    // A soft ripple runs down the cloth while it travels.
    x += 0.008 * sin(v * 7.0 - uT * 9.0) * u * p * (1.0 - p) * 4.0;
    x += 0.3 * uExit;                            // off screen at the end
    vUv = vec2(u, v);
    vDepth = mix(0.35, 1.0, p);
    gl_Position = vec4(uSide * x, -1.0 + 2.0 * v, 0.0, 1.0);
  }
`

const fragment = /* glsl */ `
  precision highp float;
  uniform float uFolds;
  varying vec2 vUv;
  varying float vDepth;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
  }
  void main() {
    vec3 base = vec3(0.478, 0.055, 0.173);  // #7A0E2C
    vec3 deep = vec3(0.290, 0.027, 0.094);  // #4A0718
    // Folds are uneven, like real cloth: wobble the phase a little.
    float ph = vUv.x * uFolds * 6.2832 + 1.3 * noise(vec2(vUv.x * uFolds * 0.7, vUv.y * 1.5));
    float crest = cos(ph);
    float slope = sin(ph);
    float lit = 0.5 + 0.5 * crest * vDepth;
    vec3 col = mix(deep, base, smoothstep(0.05, 0.95, lit));
    // Velvet: pile catches light on the turning faces, more towards the top.
    float sheen = pow(abs(slope), 4.0) * vDepth * mix(0.06, 0.16, vUv.y);
    col += sheen * vec3(0.85, 0.55, 0.6);
    // Pile texture tied to the cloth (it moves with the folds), plus slow mottling.
    float pile = noise(vec2(vUv.x * uFolds * 55.0, vUv.y * 420.0));
    col *= 0.94 + 0.08 * pile + 0.05 * (noise(vUv * vec2(5.0, 3.0)) - 0.5);
    // Shade under the rod, along the hem and the seam edge.
    col *= mix(0.72, 1.0, smoothstep(1.0, 0.94, vUv.y));
    col *= mix(0.8, 1.0, smoothstep(0.0, 0.03, vUv.y));
    col *= mix(0.7, 1.0, smoothstep(1.0, 0.985, vUv.x));
    gl_FragColor = vec4(col, 1.0);
  }
`

/**
 * Mounts the curtain into `host` and plays it. Resolves the returned
 * promise-like handle's `done` when it has finished and cleaned up.
 * Throws if WebGL is unavailable (the caller falls back to no curtain).
 */
export function playCurtain(host, { phone, onStart, onExit }) {
  const renderer = new WebGLRenderer({ antialias: !phone, alpha: true, powerPreference: 'low-power' })
  const canvas = renderer.domElement
  canvas.setAttribute('aria-hidden', 'true')
  canvas.tabIndex = -1
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, phone ? 1.5 : 2))

  const scene = new Scene()
  const camera = new Camera()
  const geo = new PlaneGeometry(1, 1, phone ? 40 : 96, phone ? 12 : 24)
  const mats = [-1, 1].map((side) => {
    const m = new ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms: { uT: { value: 0 }, uSide: { value: side }, uFolds: { value: 7 }, uExit: { value: 0 } },
    })
    const mesh = new Mesh(geo, m)
    mesh.frustumCulled = false
    scene.add(mesh)
    return m
  })

  const size = () => {
    const w = host.clientWidth
    const h = host.clientHeight
    renderer.setSize(w, h, false)
    // About one fold per 75 px of half-width.
    const folds = Math.max(5, Math.min(10, Math.round(w / 2 / 75)))
    mats.forEach((m) => (m.uniforms.uFolds.value = folds))
  }
  size()
  host.appendChild(canvas)
  window.addEventListener('resize', size)

  let raf = 0
  let t = 0
  let last = 0
  let speed = 1
  let started = false
  let exited = false
  let finish
  const done = new Promise((r) => (finish = r))

  const frame = (now) => {
    if (started) {
      t += Math.min((now - last) / 1000, 0.1) * speed // real time, so a slow GPU never stretches it
      last = now
    }
    const e = Math.min(Math.max((t - EXIT_AT) / EXIT, 0), 1)
    if (e > 0 && !exited) {
      exited = true
      onExit?.()
    }
    mats.forEach((m) => {
      m.uniforms.uT.value = t
      m.uniforms.uExit.value = e * e * (3 - 2 * e)
    })
    renderer.render(scene, camera)
    if (t >= TOTAL) return cleanup()
    raf = requestAnimationFrame(frame)
  }

  let dead = false
  function cleanup() {
    if (dead) return
    dead = true
    cancelAnimationFrame(raf)
    window.removeEventListener('resize', size)
    geo.dispose()
    mats.forEach((m) => m.dispose())
    renderer.dispose()
    renderer.forceContextLoss()
    canvas.remove()
    finish()
  }

  const start = () => {
    if (started) return
    started = true
    last = performance.now()
    onStart?.()
  }
  frame(performance.now()) // draw the closed curtain right away

  return {
    start,
    // A click or key press: open right away, and quicker.
    hurry() {
      start()
      speed = 2.6
    },
    done,
    stop: cleanup,
  }
}
