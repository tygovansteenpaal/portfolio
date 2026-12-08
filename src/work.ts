import './work.css'
import { $, $$, chrome, clamp, go, pad, reduced } from './common'
import { base, img, projects } from './data'

chrome('work')

const url = (i: number) => `${base}project.html?p=${projects[i].slug}`

/* ---------------- Gallery: one featured, then two columns that swing in ---------------- */
$('#gallery').innerHTML = projects
  .map(
    (p, i) => `
    <a class="card${i === 0 ? ' feat' : ''}" href="${url(i)}" data-cursor="view">
      <div class="card-img"><img src="${img(p.image)}" alt="${p.name}" loading="${i < 3 ? 'eager' : 'lazy'}" /></div>
      <h3 class="card-title">${p.name}</h3>
      <span class="card-meta">[${pad(i + 1)}] ${p.stack.join(', ')}</span>
    </a>`,
  )
  .join('')

const cards = $$('.card:not(.feat)')
function tilt() {
  const H = innerHeight
  cards.forEach((c, k) => {
    const r = c.getBoundingClientRect()
    // 0 while the card enters at the bottom, 1 once it reaches the upper half
    const p = reduced ? 1 : clamp((H - r.top) / (H * 0.75))
    const e = 1 - Math.pow(1 - p, 3)
    const side = k % 2 === 0 ? 1 : -1
    c.style.transform = `perspective(1400px) translateY(${(1 - e) * 120}px) rotateY(${side * (1 - e) * 28}deg) rotateZ(${-side * (1 - e) * 6}deg)`
  })
  requestAnimationFrame(tilt)
}
tilt()

/* ---------------- Full-screen viewer ---------------- */
const fv = $('#fullview')
const title = $<HTMLAnchorElement>('#fv-title')
const track = $('#fv-track')
const count = $('#fv-count')
const fvSlides = projects.map((p) => {
  const d = document.createElement('div')
  d.className = 'fv-slide'
  d.style.backgroundImage = `url(${img(p.image)})`
  $('#fv-slides').appendChild(d)
  return d
})
track.innerHTML = projects.map((p, i) => `<button data-i="${i}" data-cursor="select">${p.name}</button>`).join('')
const ticks = $$<HTMLButtonElement>('button', track)
let cur = -1

function show(i: number) {
  i = (i + projects.length) % projects.length
  if (i === cur) return
  const prev = cur
  cur = i
  const p = projects[i]
  fvSlides.forEach((s, k) => {
    s.classList.toggle('on', k === i)
    s.classList.toggle('off', k === prev)
  })
  title.textContent = p.name
  title.href = url(i)
  title.style.setProperty('--img', `url(${img(p.image)})`)
  title.classList.remove('in')
  void title.offsetWidth
  title.classList.add('in')
  count.textContent = `${pad(i + 1)}/${pad(projects.length)}`
  ticks.forEach((t, k) => t.classList.toggle('on', k === i))
  const t = ticks[i]
  track.style.transform = `translateX(${innerWidth / 2 - (t.offsetLeft + t.offsetWidth / 2)}px)`
}
ticks.forEach((t) => t.addEventListener('click', () => show(Number(t.dataset.i))))
fv.addEventListener('click', (e) => {
  if ((e.target as HTMLElement).closest('button, a')) return
  go(url(cur))
})

let lock = 0
fv.addEventListener('wheel', (e) => {
  e.preventDefault()
  const now = performance.now()
  if (now < lock || Math.abs(e.deltaY) < 8) return
  lock = now + 900
  show(cur + (e.deltaY > 0 ? 1 : -1))
}, { passive: false })
let tx = 0
fv.addEventListener('touchstart', (e) => (tx = e.touches[0].clientX), { passive: true })
fv.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - tx
  if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1))
})
addEventListener('keydown', (e) => {
  if (!document.body.classList.contains('full')) return
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') show(cur + 1)
  if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') show(cur - 1)
  if (e.key === 'Enter') go(url(cur))
  if (e.key === 'Escape') setView('gallery')
})

/* ---------------- View switch ---------------- */
function setView(v: string) {
  const full = v === 'full'
  document.body.classList.toggle('full', full)
  $$('.view-btn').forEach((b) => b.classList.toggle('on', b.dataset.view === v))
  history.replaceState(null, '', full ? '?view=full' : location.pathname)
  if (full) { cur = -1; show(0) }
}
$$('.view-btn').forEach((b) => b.addEventListener('click', () => setView(b.dataset.view!)))
setView(new URLSearchParams(location.search).get('view') === 'full' ? 'full' : 'gallery')
addEventListener('resize', () => { if (cur >= 0) { const c = cur; cur = -1; show(c) } })
