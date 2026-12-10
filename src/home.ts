import './home.css'
import { $, chrome, fine, mouse, pad, reduced, reveal } from './common'
import { base, img, links, projects, stackItems } from './data'

chrome('home', { intro: true })
document.body.dataset.cursor = 'drag'

type Tile = { kind: string; html: string; href?: string; label: string; ext?: boolean }

const nav = (n: number, name: string, href: string): Tile => ({
  kind: 'nav', href, label: name.toLowerCase(),
  html: `<small>[${pad(n)}]</small><b>${name}</b><i>Enter &rarr;</i>`,
})
const out = (name: string, sub: string, href: string): Tile => ({
  kind: 'out', href, label: name.toLowerCase(), ext: !href.startsWith('mailto'),
  html: `<b>${name}</b><small>${sub}</small><i>&#8599;</i>`,
})
const anchors: Record<string, Tile> = {
  me: { kind: 'me', label: 'about', href: `${base}about.html`, html: `<b>Tygo<sup>27</sup><br />van Steenpaal</b><small>Full-stack developer<br />from the Netherlands</small>` },
  work: nav(1, 'Work', `${base}work.html`),
  stack: nav(2, 'Stack', `${base}stack.html`),
  about: nav(3, 'About', `${base}about.html`),
  contact: nav(4, 'Contact', `${base}contact.html`),
  email: out('Email', links.email, `mailto:${links.email}`),
  github: out('GitHub', 'tygovansteenpaal', links.github),
  linkedin: out('LinkedIn', 'Tygo van Steenpaal', links.linkedin),
  latest: { kind: 'shot', label: projects[0].name, href: `${base}project.html?p=${projects[0].slug}`, html: `<img src="${img(projects[0].image)}" alt="" /><b>${projects[0].name}</b>` },
}

const pool: Tile[] = [
  ...projects.map((p) => ({ kind: 'logo', html: `<img src="${img(p.logo)}" alt="${p.name} logo" />`, href: `${base}project.html?p=${p.slug}`, label: p.name })),
  ...projects.map((p) => ({ kind: 'shot', html: `<img src="${img(p.image)}" alt="" /><b>${p.name}</b>`, href: `${base}project.html?p=${p.slug}`, label: p.name })),
  ...stackItems.map((t) => ({ kind: 'tech', html: `<span>${t}</span>`, href: `${base}stack.html?t=${encodeURIComponent(t)}`, label: t })),
]

const COLS = 16
const ROWS = 7
const MID = 3
const layout: Record<string, string> = {
  '0,0': 'me', '1,0': 'work', '-1,0': 'about', '0,-1': 'stack', '0,1': 'contact',
  '1,-1': 'email', '-1,1': 'github', '1,1': 'linkedin', '-1,-1': 'latest',
}

function tileAt(c: number, r: number): Tile {
  for (const c0 of [0, 8]) {
    let dc = c - c0
    if (dc > COLS / 2) dc -= COLS
    const key = layout[`${dc},${r - MID}`]
    if (key) return anchors[key]
  }
  return pool[(c * 5 + r * 11) % pool.length]
}

const wall = $('#bd-wall')
const tiles: HTMLElement[] = []
const seen = new Set<string>()
for (let r = 0; r < ROWS; r++) {
  for (let c = 0; c < COLS; c++) {
    const t = tileAt(c, r)
    const a = document.createElement('a')
    a.className = `tile ${t.kind}`
    if (t.href) a.href = t.href
    if (t.ext) { a.target = '_blank'; a.rel = 'noopener' }
    a.dataset.cursor = t.label
    a.innerHTML = t.html
    a.dataset.c = String(c)
    a.dataset.r = String(r)
    const key = t.kind + t.label
    if (seen.has(key)) { a.tabIndex = -1; a.setAttribute('aria-hidden', 'true') }
    seen.add(key)
    wall.appendChild(a)
    tiles.push(a)
  }
}

/* Intro: count up while the images load, then open the wall */
const pct = $('#bd-pct')
const files = [...new Set([...projects.map((p) => p.image), ...projects.map((p) => p.logo)])]
let loaded = 0
files.forEach((f) => { const im = new Image(); im.onload = im.onerror = () => loaded++; im.src = img(f) })
const begin = () => { reveal(); document.body.classList.add('open') }
if (reduced) begin()
else {
  let n = 0
  const t0 = performance.now()
  const tick = () => {
    const target = Math.min((loaded / files.length) * 100, ((performance.now() - t0) / 1100) * 100)
    n = Math.min(target, n + Math.max(0.8, (target - n) * 0.15))
    pct.textContent = `${Math.round(n)}%`
    if (n < 99.5) requestAnimationFrame(tick)
    else { pct.textContent = '100%'; setTimeout(begin, 250) }
  }
  requestAnimationFrame(tick)
  setTimeout(() => (loaded = files.length), 7000)
}

/* Motion: drag, wheel, keys */
const drift = reduced ? 0 : -0.3
let ox = 0
let oy = 0
let vx = drift
let vy = 0
let dragging = false
let lastX = 0
let lastY = 0
let moved = 0
const stage = $('#bd-stage')
stage.addEventListener('pointerdown', (e) => {
  dragging = true; moved = 0; lastX = e.clientX; lastY = e.clientY
})
addEventListener('pointermove', (e) => {
  if (!dragging) return
  const dx = e.clientX - lastX
  const dy = e.clientY - lastY
  moved += Math.abs(dx) + Math.abs(dy)
  if (moved > 6 && !stage.hasPointerCapture(e.pointerId)) stage.setPointerCapture(e.pointerId)
  vx = dx
  vy = dy * 0.7
  lastX = e.clientX
  lastY = e.clientY
})
const stop = () => { dragging = false }
addEventListener('pointerup', stop)
addEventListener('pointercancel', stop)
wall.addEventListener('click', (e) => { if (moved > 6) { e.preventDefault(); e.stopImmediatePropagation() } }, true)
addEventListener('wheel', (e) => { vx -= (e.deltaY + e.deltaX) * 0.08 }, { passive: true })
addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') vx -= 14
  if (e.key === 'ArrowLeft') vx += 14
  if (e.key === 'ArrowDown') vy -= 10
  if (e.key === 'ArrowUp') vy += 10
})

/* Keep a focused tile in view */
let focusTarget: HTMLElement | null = null
wall.addEventListener('focusin', (e) => {
  const t = (e.target as HTMLElement).closest<HTMLElement>('.tile')
  if (!t) return
  focusTarget = t
})

function frame() {
  const W = innerWidth
  const H = innerHeight
  const size = W < 700 ? Math.max(104, (W - 28) / 3) : Math.max(150, Math.min(250, W / 5.6))
  const step = size + 8
  const wallW = COLS * step
  const maxY = (ROWS - 1) / 2 * step
  if (focusTarget) {
    const c = Number(focusTarget.dataset.c)
    const r = Number(focusTarget.dataset.r)
    let x = c * step + ox
    x = ((((x + wallW / 2) % wallW) + wallW) % wallW) - wallW / 2
    vx = -x * 0.12
    vy = (-(r - MID) * step - oy) * 0.12
    if (Math.abs(x) < 2) focusTarget = null
  }
  ox += vx
  oy = Math.max(-maxY, Math.min(maxY, oy + vy))
  if (!dragging && !focusTarget) {
    vx += (drift - vx) * 0.05
    vy *= 0.9
  }
  const px = fine ? (mouse.x / W - 0.5) * -30 : 0
  const py = fine ? (mouse.y / H - 0.5) * -20 : 0
  const R = W * 1.35
  const Ry = H * 3.2
  for (const t of tiles) {
    const c = Number(t.dataset.c)
    const r = Number(t.dataset.r)
    let x = c * step + ox + px
    x = ((((x + wallW / 2) % wallW) + wallW) % wallW) - wallW / 2
    const y = (r - MID) * step + oy + py
    const ax = x / R
    const ay = y / Ry
    const X = R * Math.sin(ax)
    const Y = Ry * Math.sin(ay)
    const Z = R * (Math.cos(ax) - 1) + Ry * (Math.cos(ay) - 1) * 0.6
    t.style.width = t.style.height = `${size}px`
    t.style.transform = `translate3d(${X - size / 2}px, ${Y - size / 2}px, ${Z}px) rotateY(${ax}rad) rotateX(${-ay * 0.6}rad)`
    t.style.visibility = Math.abs(ax) > 1.45 ? 'hidden' : ''
  }
  requestAnimationFrame(frame)
}
frame()
