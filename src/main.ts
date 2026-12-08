import './style.css'
import { img, links, projects, tools } from './data'

const $ = <T extends Element>(sel: string) => document.querySelector(sel) as T
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches

/* ---------- Content ---------- */
$('#tools').innerHTML = tools.map((t) => `<li>${t}</li>`).join('')

$('#track').innerHTML = projects
  .map(
    (p, i) => `
  <article class="round">
    <div class="round-img"><img src="${img(p.image)}" alt="${p.name}" loading="lazy" /></div>
    <div class="round-body">
      <p class="round-no">Round ${String(i + 1).padStart(2, '0')}</p>
      <h3>${p.name}</h3>
      <p>${p.what}</p>
      <ul>${p.stack.map((s) => `<li>${s}</li>`).join('')}</ul>
      <div class="round-links">
        <a href="${p.live}" target="_blank" rel="noopener">Live ↗</a>
        <a href="${p.repo}" target="_blank" rel="noopener">Code ↗</a>
      </div>
    </div>
  </article>`,
  )
  .join('')

$('#pit-links').innerHTML = `
  <a href="${links.github}" target="_blank" rel="noopener">GitHub ↗</a>
  <a href="${links.linkedin}" target="_blank" rel="noopener">LinkedIn ↗</a>
  <a href="${links.repo}" target="_blank" rel="noopener">This site's code ↗</a>`

/* ---------- Split headings into words ---------- */
document.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
  el.innerHTML = el.textContent!
    .split(' ')
    .map((w, i) => `<span class="w"><span style="transition-delay:${i * 70}ms">${w}</span></span>`)
    .join(' ')
})

/* ---------- Start lights ---------- */
const loader = $<HTMLElement>('#loader')
const lights = loader.querySelectorAll('span')
const loaderText = $<HTMLElement>('#loader-text')
document.body.classList.add('locked')
const startRace = () => {
  loader.classList.add('gone')
  document.body.classList.remove('locked')
  document.body.classList.add('started')
}
if (reduced) startRace()
else {
  lights.forEach((l, i) => setTimeout(() => l.classList.add('on'), 350 + i * 380))
  setTimeout(() => {
    loader.classList.add('green')
    loaderText.textContent = 'Go'
  }, 350 + 5 * 380 + 300)
  setTimeout(startRace, 350 + 5 * 380 + 900)
}

/* ---------- Reveal on scroll ---------- */
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add('in')),
  { threshold: 0.2 },
)
document.querySelectorAll('.reveal, [data-split], .round').forEach((el) => io.observe(el))

/* ---------- Speed lines + speedometer ---------- */
const canvas = $<HTMLCanvasElement>('#speedlines')
const ctx = canvas.getContext('2d')!
let w = 0
let h = 0
const resize = () => {
  w = canvas.width = innerWidth * devicePixelRatio
  h = canvas.height = innerHeight * devicePixelRatio
}
resize()
addEventListener('resize', resize)

interface Line { x: number; y: number; len: number; speed: number }
const lines: Line[] = Array.from({ length: 70 }, () => ({
  x: Math.random(),
  y: Math.random(),
  len: 0.05 + Math.random() * 0.2,
  speed: 0.4 + Math.random(),
}))

const needle = $<SVGLineElement>('#needle')
const arc = $<SVGPathElement>('#arc')
const arcLen = arc.getTotalLength()
arc.style.strokeDasharray = `${arcLen}`
const kmh = $<HTMLElement>('#kmh')
const lap = $<HTMLElement>('#lap')
const sections = ['.hero', '.road', '.garage', '.season', '.pitstop']

let lastY = scrollY
let velocity = 0
let shown = 0

function frame() {
  const y = scrollY
  const raw = Math.abs(y - lastY)
  lastY = y
  velocity += (Math.min(raw, 120) - velocity) * 0.12
  const speed = Math.min(1, velocity / 70)
  shown += (speed * 320 - shown) * 0.15

  kmh.textContent = String(Math.round(shown))
  needle.style.transform = `rotate(${-90 + (shown / 320) * 180}deg)`
  arc.style.strokeDashoffset = `${arcLen * (1 - shown / 320)}`

  ctx.clearRect(0, 0, w, h)
  if (!reduced && speed > 0.04) {
    ctx.lineCap = 'round'
    for (const l of lines) {
      l.x -= l.speed * speed * 0.04
      if (l.x < -l.len) {
        l.x = 1 + Math.random() * 0.2
        l.y = Math.random()
      }
      ctx.strokeStyle = `rgba(255,${200 + Math.round(l.speed * 40)},170,${0.08 + speed * 0.35})`
      ctx.lineWidth = devicePixelRatio * (1 + l.speed)
      ctx.beginPath()
      ctx.moveTo(l.x * w, l.y * h)
      ctx.lineTo((l.x + l.len * (0.4 + speed)) * w, l.y * h)
      ctx.stroke()
    }
  }

  // Lap counter follows the section in view
  let current = 1
  sections.forEach((s, i) => {
    const el = document.querySelector(s) as HTMLElement
    if (el && el.getBoundingClientRect().top < innerHeight * 0.5) current = i + 1
  })
  lap.textContent = `LAP ${current}/${sections.length}`

  parallax()
  requestAnimationFrame(frame)
}

/* ---------- Parallax + horizontal season ---------- */
const heroBg = $<HTMLElement>('.hero-bg')
const roadBg = $<HTMLElement>('.road-bg')
const pitBg = $<HTMLElement>('.pit-bg')
const finishBg = $<HTMLElement>('.finish-bg')
const season = $<HTMLElement>('#season')
const track = $<HTMLElement>('#track')
const wide = matchMedia('(min-width: 900px)')

const sizeSeason = () => {
  season.style.height = wide.matches ? `${track.scrollWidth - innerWidth + innerHeight * 1.2}px` : ''
}
sizeSeason()
addEventListener('resize', sizeSeason)
addEventListener('load', sizeSeason)

const progress = (el: HTMLElement) => {
  const r = el.getBoundingClientRect()
  return (innerHeight - r.top) / (innerHeight + r.height)
}

function parallax() {
  if (reduced) return
  const y = scrollY
  heroBg.style.transform = `scale(${1.08 + y * 0.0002}) translateY(${y * 0.25}px)`
  roadBg.style.transform = `translateX(${(progress(roadBg.parentElement!) - 0.5) * -8}%) scale(1.15)`
  pitBg.style.transform = `translateY(${(progress(pitBg.parentElement!) - 0.5) * 12}%) scale(1.2)`
  finishBg.style.transform = `translateY(${(progress(finishBg.parentElement!) - 0.5) * 10}%) scale(1.2)`

  if (wide.matches) {
    const r = season.getBoundingClientRect()
    const total = season.offsetHeight - innerHeight
    const p = Math.min(1, Math.max(0, -r.top / total))
    track.style.transform = `translateX(${-p * (track.scrollWidth - innerWidth + 80)}px)`
  } else track.style.transform = ''
}

requestAnimationFrame(frame)
