import './project.css'
import { $, $$, chrome, go, reduced, scramble } from './common'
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
  $<HTMLAnchorElement>('#pj-hit').href = p.live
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

show(cur, true)
