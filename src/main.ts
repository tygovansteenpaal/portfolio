import './style.css'
import { img, links, projects, tools } from './data'

const $ = <T extends Element>(sel: string) => document.querySelector(sel) as T
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const pad = (n: number) => String(n).padStart(2, '0')

/* ---------- Content ---------- */
$('#work-list').innerHTML = projects
  .map(
    (p, i) => `
  <li>
    <a href="${p.live}" target="_blank" rel="noopener" data-img="${img(p.image)}">
      <span class="no">[${pad(i + 1)}]</span>
      <span class="name">${p.name}</span>
      <span class="meta">${p.stack.join(' · ')}</span>
    </a>
    <a class="code" href="${p.repo}" target="_blank" rel="noopener" aria-label="${p.name} code">[ Code ]</a>
  </li>`,
  )
  .join('')

$('#tool-list').innerHTML = tools
  .map((t, i) => `<li><span><span class="no">[${pad(i + 1)}]</span><span class="name">${t}</span></span></li>`)
  .join('')

const socialLinks = [
  ['GitHub', links.github],
  ['LinkedIn', links.linkedin],
  ['This site', links.repo],
]
$('#socials').innerHTML = socialLinks
  .map(([l, h]) => `<a class="br" href="${h}" target="_blank" rel="noopener">${l}</a>`)
  .join('')
$('#contact-links').innerHTML = socialLinks
  .map(([l, h]) => `<a href="${h}" target="_blank" rel="noopener"><span>${l}</span><span>↗</span></a>`)
  .join('')

const words = projects.map((p) => p.name).concat(tools)
$('#ribbon').innerHTML = Array(2)
  .fill(words.map((w) => `<span>${w}</span><b>°</b>`).join(''))
  .map((s) => `<div>${s}</div>`)
  .join('')

/* ---------- Split statements into words ---------- */
document.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
  let i = 0
  const wrap = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) {
      return node.textContent!
        .split(/(\s+)/)
        .map((part) => (part.trim() ? `<span class="w"><span style="--d:${i++ * 45}ms">${part}</span></span>` : part))
        .join('')
    }
    const e = node as HTMLElement
    return `<${e.tagName.toLowerCase()}>${[...e.childNodes].map(wrap).join('')}</${e.tagName.toLowerCase()}>`
  }
  el.innerHTML = [...el.childNodes].map(wrap).join('')
})

/* ---------- Loader ---------- */
const loader = $<HTMLElement>('#loader')
const pct = $<HTMLElement>('#pct')
const begin = () => {
  loader.classList.add('gone')
  document.body.classList.add('ready')
}
if (reduced) begin()
else {
  let n = 0
  const tick = () => {
    n = Math.min(100, n + Math.ceil(Math.random() * 9))
    pct.textContent = `${n}%`
    if (n < 100) setTimeout(tick, 40 + Math.random() * 60)
    else setTimeout(begin, 250)
  }
  tick()
}

/* ---------- Menu ---------- */
const menuBtn = $<HTMLButtonElement>('#menu-btn')
const toggleMenu = (open = !document.body.classList.contains('menu-open')) => {
  document.body.classList.toggle('menu-open', open)
  menuBtn.setAttribute('aria-expanded', String(open))
  menuBtn.textContent = open ? 'Close' : 'Menu'
}
menuBtn.addEventListener('click', () => toggleMenu())
document.querySelectorAll('[data-close]').forEach((a) => a.addEventListener('click', () => toggleMenu(false)))
addEventListener('keydown', (e) => e.key === 'Escape' && toggleMenu(false))

/* ---------- Reveal ---------- */
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add('in')),
  { threshold: 0.25 },
)
document.querySelectorAll('.reveal, [data-split], .list li').forEach((el) => io.observe(el))

/* ---------- Hover preview that follows the cursor ---------- */
const preview = $<HTMLElement>('#preview')
const previewImg = preview.querySelector('img')!
let px = 0
let py = 0
let tx = 0
let ty = 0
document.querySelectorAll<HTMLAnchorElement>('#work-list a[data-img]').forEach((a) => {
  a.addEventListener('mouseenter', () => {
    previewImg.src = a.dataset.img!
    preview.classList.add('on')
  })
  a.addEventListener('mouseleave', () => preview.classList.remove('on'))
})
addEventListener('mousemove', (e) => {
  tx = e.clientX
  ty = e.clientY
})

/* ---------- Scroll driven bits ---------- */
const tilt = $<HTMLElement>('#tilt')
const intro = $<HTMLElement>('#about')
const workBg = $<HTMLElement>('.work-bg')
const work = $<HTMLElement>('#work')
const ribbon = $<HTMLElement>('#ribbon')

const progress = (el: HTMLElement) => {
  const r = el.getBoundingClientRect()
  return (innerHeight - r.top) / (innerHeight + r.height)
}

function frame() {
  px += (tx - px) * 0.14
  py += (ty - py) * 0.14
  preview.style.transform = `translate(${px}px, ${py}px) translate(-50%, -50%) rotate(${(tx - px) * 0.05 - 4}deg)`

  if (!reduced) {
    const pi = progress(intro)
    tilt.style.transform = `translate(-50%, ${(0.5 - pi) * 30}vh) rotate(${-8 + pi * 14}deg) scale(${0.85 + pi * 0.2})`
    workBg.style.transform = `translateY(${(progress(work) - 0.5) * -10}%) scale(1.15)`
    ribbon.style.transform = `translateX(${-scrollY * 0.25 % (ribbon.scrollWidth / 2)}px)`
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
