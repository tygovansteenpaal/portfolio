import './project.css'
import { $, $$, chrome, go, pad, reduced, scramble } from './common'
import { base, img, projects } from './data'

chrome('project')

const DURATION = 8000
const slug = new URLSearchParams(location.search).get('p')
let cur = Math.max(0, projects.findIndex((p) => p.slug === slug))

const slides = projects.map((p) => {
  const d = document.createElement('div')
  d.className = 'pj-slide'
  d.style.backgroundImage = `url(${img(p.image)})`
  $('#pj-slides').appendChild(d)
  return d
})
$('#pj-thumbs').innerHTML = projects
  .map((p, i) => `<button data-i="${i}" data-cursor="${p.name}"><img src="${img(p.image)}" alt="" /></button>`)
  .join('')
const thumbs = $$<HTMLButtonElement>('#pj-thumbs button')
const bar = $('#pj-bar')
let timer = 0

function show(i: number, first = false) {
  i = (i + projects.length) % projects.length
  const prev = cur
  cur = i
  const p = projects[i]
  slides.forEach((s, k) => {
    s.classList.remove('on', 'off')
    if (k === i) { void s.offsetWidth; s.classList.add('on') }
    if (k === prev && !first) s.classList.add('off')
  })
  thumbs.forEach((t, k) => t.classList.toggle('on', k === i))
  scramble($('#pj-title'), p.name)
  $('#pj-what').textContent = p.what
  $('#pj-stack').textContent = p.stack.join(', ')
  const repo = $<HTMLAnchorElement>('#pj-repo')
  repo.href = p.repo
  repo.textContent = p.repo.replace('https://github.com/', '')
  $<HTMLAnchorElement>('#pj-live').href = p.live
  const hit = $<HTMLAnchorElement>('#pj-hit')
  hit.href = p.live
  // the cursor shows where you are in the set, like a timecode
  hit.dataset.cursor = `${pad(i + 1)}/${pad(projects.length)} visit site`
  if (hit.matches(':hover')) hit.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))
  // load the neighbours so the next switch is instant
  for (const k of [i + 1, i - 1]) new Image().src = img(projects[(k + projects.length) % projects.length].image)
  document.title = `${p.name} | Tygo van Steenpaal`
  history.replaceState(null, '', `?p=${p.slug}`)
  bar.classList.remove('run')
  void bar.offsetWidth
  bar.classList.add('run')
  clearTimeout(timer)
  if (!reduced) timer = window.setTimeout(() => show(cur + 1), DURATION)
}
document.documentElement.style.setProperty('--dur', `${DURATION}ms`)
thumbs.forEach((t) => t.addEventListener('click', () => show(Number(t.dataset.i))))

addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') show(cur + 1)
  if (e.key === 'ArrowLeft') show(cur - 1)
  if (e.key === 'Escape') go(`${base}work.html`)
})

/* Swipe on touch screens */
let tx = 0
let ty = 0
const pj = $('#pj')
pj.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY }, { passive: true })
pj.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - tx
  const dy = e.changedTouches[0].clientY - ty
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(cur + (dx < 0 ? 1 : -1))
})

show(cur, true)
