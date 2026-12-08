import './home.css'
import { $, $$, chrome, clamp, fine, go, mouse, pad, reduced, reveal, scramble, wipe } from './common'
import { base, img, projects, tools } from './data'

chrome('home', { intro: true })

const DURATION = 5000
const projectUrl = (i: number) => `${base}project.html?p=${projects[i].slug}`

/* ---------------- Content ---------------- */
$('#plist').innerHTML = projects
  .map((p, i) => `<li><a href="${projectUrl(i)}" data-i="${i}" data-cursor="view"><span class="no">[${pad(i + 1)}]</span><span class="nm">${p.name}<i class="bar"></i></span></a></li>`)
  .join('')
$('#tlist').innerHTML = tools
  .map((t, i) => `<li><a href="${base}stack.html?t=${encodeURIComponent(t)}" data-cursor="stack"><span class="no">[${pad(i + 1)}]</span><span class="nm">${t}<i class="bar"></i></span></a></li>`)
  .join('')
$('#stack-list').innerHTML = [...new Set(projects.flatMap((p) => p.stack))].map((s) => `<li>${s}</li>`).join('')

/* ---------------- Intro ---------------- */
const intro = $('#intro')
const pct = $('#pct')
const begin = () => {
  intro.classList.add('gone')
  document.body.classList.add('ready')
  reveal()
}
/* The percentage follows the images that really load; the counter eases toward it */
const preload = [...new Set([...projects.map((p) => p.image), 'stadium.webp', 'road.webp'])]
let loaded = 0
preload.forEach((f) => {
  const im = new Image()
  im.onload = im.onerror = () => loaded++
  im.src = img(f)
})
if (reduced) begin()
else {
  let n = 0
  const startAt = performance.now()
  const tick = () => {
    // never faster than about 1.4s, so the intro has time to play
    const target = Math.min((loaded / preload.length) * 100, ((performance.now() - startAt) / 1400) * 100)
    n = Math.min(100, n + Math.max(0.6, (target - n) * 0.12))
    if (n > target) n = target
    pct.textContent = `${Math.round(n)}%`
    intro.style.setProperty('--p', String(n / 100))
    if (n < 99.5) requestAnimationFrame(tick)
    else { pct.textContent = '100%'; setTimeout(begin, 300) }
  }
  setTimeout(tick, 200)
  // safety net for a slow network: never hold the intro longer than 8s
  setTimeout(() => { loaded = preload.length }, 8000)
}

/* ---------------- Hero: background slides + current panel ---------------- */
const heroBg = $('#hero-bg')
const slides = projects.map((p) => {
  const d = document.createElement('div')
  d.className = 'slide'
  d.style.backgroundImage = `url(${img(p.image)})`
  heroBg.appendChild(d)
  return d
})
const items = $$<HTMLAnchorElement>('#plist a')
const preview = $<HTMLAnchorElement>('#preview')
const previewImg = $<HTMLImageElement>('#preview-img')
let current = -1
let timer = 0

function show(i: number) {
  i = (i + projects.length) % projects.length
  if (i === current) return
  const prev = current
  current = i
  const p = projects[i]
  slides.forEach((s, k) => {
    s.classList.remove('on', 'off')
    if (k === i) { void s.offsetWidth; s.classList.add('on') }
    if (k === prev) s.classList.add('off')
  })
  items.forEach((b, k) => {
    b.classList.remove('active')
    if (k === i) { void b.offsetWidth; b.classList.add('active') }
  })
  scramble($('#cur-title'), p.name)
  $('#cur-stack').textContent = p.stack.join(', ')
  $('#cur-repo').textContent = p.repo.replace('https://github.com/', '')
  preview.href = projectUrl(i)
  // The preview shows what comes next
  previewImg.src = img(projects[(i + 1) % projects.length].image)
  halftoneFlash()
  restart()
}
function restart() {
  clearTimeout(timer)
  if (!reduced) timer = window.setTimeout(() => show(current + 1), DURATION)
}
document.documentElement.style.setProperty('--dur', `${DURATION}ms`)
items.forEach((b) => {
  b.addEventListener('mouseenter', () => show(Number(b.dataset.i)))
  b.addEventListener('focus', () => show(Number(b.dataset.i)))
})
$('#prev').addEventListener('click', () => show(current - 1))
$('#next').addEventListener('click', () => show(current + 1))

/* Arrow keys switch project while the hero is in view, Enter opens it */
addEventListener('keydown', (e) => {
  if (scrollY > innerHeight * 0.5) return
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); show(current + 1) }
  if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); show(current - 1) }
  if (e.key === 'Enter' && document.activeElement === document.body) go(projectUrl(current))
})

/* Halftone flash over the preview when it changes */
const ht = $<HTMLCanvasElement>('#halftone')
const hctx = ht.getContext('2d')!
function halftoneFlash() {
  if (reduced) return
  const w = (ht.width = ht.clientWidth || 260)
  const h = (ht.height = ht.clientHeight || 146)
  let t = 0
  const step = () => {
    hctx.clearRect(0, 0, w, h)
    const a = 1 - t / 18
    hctx.fillStyle = `rgba(255,0,128,${a})`
    for (let y = 4; y < h; y += 8) {
      for (let x = 4; x < w; x += 8) {
        const r = Math.max(0, 3.6 * a * (0.6 + 0.4 * Math.sin(x * 0.08 + y * 0.05 + t)))
        hctx.beginPath()
        hctx.arc(x, y, r, 0, Math.PI * 2)
        hctx.fill()
      }
    }
    if (t++ < 18) requestAnimationFrame(step)
    else hctx.clearRect(0, 0, w, h)
  }
  step()
}

/* ---------------- Pinned stage ---------------- */
const pin = $('#pin')
const hero = $('#hero')
const about = $('#about')
const stack = $('#stack')
const aboutH = $('#about-h')
const stackH = $('#stack-h')
const aboutLinks = $('#about-links')
const follow = $('#about-follow')
const desktop = matchMedia('(min-width: 900px)')
let fx = 0
let fy = 0

function layout() {
  pin.style.height = desktop.matches ? `${innerHeight * 7}px` : ''
  if (!desktop.matches) [hero, about, stack].forEach((s) => (s.style.transform = ''))
}
layout()
addEventListener('resize', layout)

function frame() {
  const H = innerHeight
  if (desktop.matches) {
    const y = -pin.getBoundingClientRect().top / H
    const aboutIn = clamp((y - 0.4) / 1)
    const aboutRead = clamp((y - 1.4) / 2)
    const stackIn = clamp((y - 3.4) / 1.2)
    const stackRead = clamp((y - 4.4) / 1.2)
    hero.style.transform = `translateY(${-aboutIn * 30}%)`
    about.style.transform = `translate(${-stackIn * 100}%, ${(1 - aboutIn) * 100}%)`
    stack.style.transform = `translateX(${(1 - stackIn) * 100}%)`
    wipe(aboutH, aboutRead)
    aboutLinks.style.setProperty('--fill', String(clamp(aboutRead * 1.6)))
    about.classList.toggle('done', aboutRead > 0.95)
    wipe(stackH, stackRead)
    stack.classList.toggle('done', stackRead > 0.9)
  } else {
    for (const [el, h] of [[about, aboutH], [stack, stackH]] as const) {
      wipe(h, clamp((H - el.getBoundingClientRect().top) / (H * 0.9)))
    }
    aboutLinks.style.setProperty('--fill', '1')
  }
  wipe($('#footer-h'), clamp((H - $('#contact').getBoundingClientRect().top) / (H * 0.7)))

  // image following the cursor inside the about section
  const ar = about.getBoundingClientRect()
  const inside = fine && mouse.x > ar.left && mouse.x < ar.right && mouse.y > ar.top && mouse.y < ar.bottom
  fx += (mouse.x - ar.left - fx) * 0.1
  fy += (mouse.y - ar.top - fy) * 0.1
  follow.style.transform = `translate(${fx}px, ${fy}px) translate(-50%, -50%)`
  follow.classList.toggle('on', inside)

  requestAnimationFrame(frame)
}

show(0)
requestAnimationFrame(frame)
