import './builds.css'
import { $, $$, chrome, fine, mouse, reduced } from './common'
import { base, img, projects, stackItems } from './data'

chrome('builds')
document.body.dataset.cursor = 'drag'

/* Tiles: every build logo, then the tech it was built with, repeated to fill the wall */
type Tile = { html: string; href?: string; label: string }
const unique: Tile[] = [
  ...projects.map((p) => ({ html: `<img src="${img(p.logo)}" alt="${p.name} logo" />`, href: `${base}project.html?p=${p.slug}`, label: p.name })),
  ...stackItems.map((t) => ({ html: `<span>${t}</span>`, href: `${base}stack.html?t=${encodeURIComponent(t)}`, label: t })),
]
const COLS = 16
const ROWS = 7
const wall = $('#bd-wall')
const tiles: HTMLElement[] = []
for (let r = 0; r < ROWS; r++) {
  for (let c = 0; c < COLS; c++) {
    // offset each row so the same logo never sits right below itself
    const t = unique[(c + r * 5) % unique.length]
    const a = document.createElement('a')
    a.className = 'tile'
    a.href = t.href ?? '#'
    a.dataset.cursor = t.label
    a.innerHTML = t.html
    a.dataset.c = String(c)
    a.dataset.r = String(r)
    wall.appendChild(a)
    tiles.push(a)
  }
}

/* Intro: thin pink strips open up, then the wall appears */
setTimeout(() => document.body.classList.add('open'), reduced ? 0 : 500)

/* Drag or scroll the wall sideways; it sits on a curved surface */
let ox = 0
let oy = 0
let vx = reduced ? 0 : -0.35
let dragging = false
let lastX = 0
let lastY = 0
const stage = $('#bd-stage')
stage.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; lastY = e.clientY; stage.setPointerCapture(e.pointerId) })
stage.addEventListener('pointermove', (e) => {
  if (!dragging) return
  vx = e.clientX - lastX
  oy += (e.clientY - lastY) * 0.6
  lastX = e.clientX
  lastY = e.clientY
})
const stop = () => { dragging = false }
stage.addEventListener('pointerup', stop)
stage.addEventListener('pointercancel', stop)
addEventListener('wheel', (e) => { vx -= (e.deltaY + e.deltaX) * 0.08 }, { passive: true })
addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') vx -= 12
  if (e.key === 'ArrowLeft') vx += 12
})
// a click that ended a drag should not open a tile
let moved = 0
stage.addEventListener('pointerdown', () => (moved = 0))
stage.addEventListener('pointermove', (e) => { if (dragging) moved += Math.abs(e.movementX) + Math.abs(e.movementY) })
wall.addEventListener('click', (e) => { if (moved > 6) e.preventDefault() }, true)

function frame() {
  const W = innerWidth
  const H = innerHeight
  const size = Math.max(150, Math.min(250, W / 5.6))
  const gap = 8
  const step = size + gap
  const wallW = COLS * step
  const wallH = ROWS * step
  ox += vx
  if (!dragging) vx += ((reduced ? 0 : -0.35) - vx) * 0.04
  oy *= 0.94
  const px = fine ? (mouse.x / W - 0.5) * -30 : 0
  const py = fine ? (mouse.y / H - 0.5) * -20 : 0
  const R = W * 1.35 // radius of the curve
  const Ry = H * 3.2
  for (const t of tiles) {
    const c = Number(t.dataset.c)
    const r = Number(t.dataset.r)
    let x = c * step + ox + px
    x = ((((x + wallW / 2) % wallW) + wallW) % wallW) - wallW / 2 // wrap around
    const y = (r - (ROWS - 1) / 2) * step + oy + py
    const ax = x / R
    const ay = y / Ry
    const X = R * Math.sin(ax)
    const Y = Ry * Math.sin(ay)
    const Z = R * (Math.cos(ax) - 1) + Ry * (Math.cos(ay) - 1) * 0.6
    t.style.width = t.style.height = `${size}px`
    t.style.transform = `translate3d(${X - size / 2}px, ${Y - size / 2}px, ${Z}px) rotateY(${ax}rad) rotateX(${-ay * 0.6}rad)`
    t.style.visibility = Math.abs(ax) > 1.45 ? 'hidden' : ''
  }
  void wallH
  requestAnimationFrame(frame)
}
frame()
void $$
