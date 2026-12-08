import './stack.css'
import { $, $$, chrome, pad, scramble } from './common'
import { base, img, projects, stackItems, tools, usedIn } from './data'

chrome('stack')

$('#st-list').innerHTML = stackItems
  .map((t, i) => `<li><button data-i="${i}" data-cursor="select"><span>${t}</span><span>${pad(i + 1)}</span></button></li>`)
  .join('')
const rows = $$<HTMLButtonElement>('#st-list button')
const pic = $<HTMLImageElement>('#st-img')
let cur = -1

function show(i: number) {
  i = (i + stackItems.length) % stackItems.length
  if (i === cur) return
  cur = i
  const t = stackItems[i]
  const used = usedIn(t)
  rows.forEach((r, k) => r.classList.toggle('on', k === i))
  scramble($('#st-title'), t)
  pic.classList.remove('in')
  void pic.offsetWidth
  pic.src = img(used[0]?.image ?? 'road.webp')
  pic.classList.add('in')
  const names = used.map((p) => p.name)
  const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0]
  $('#st-text').textContent = used.length
    ? `Used in ${used.length === 1 ? 'one concept site' : `${used.length} concept sites`}: ${list}.${tools.includes(t) ? ' Also on my GitHub list of languages and tools.' : ''}`
    : `${t} is on my GitHub list of languages and tools. None of the concept sites on this portfolio use it.`
  $('#st-used').innerHTML = used
    .map((p) => `<a class="bk" href="${base}project.html?p=${p.slug}"><span>${p.name}</span></a>`)
    .join('')
  $$('#st-used .bk').forEach((a) => {
    a.insertAdjacentHTML('afterbegin', '<i>[</i>')
    a.insertAdjacentHTML('beforeend', '<i>]</i>')
  })
  history.replaceState(null, '', `?t=${encodeURIComponent(t)}`)
}
rows.forEach((r) => {
  r.addEventListener('mouseenter', () => show(Number(r.dataset.i)))
  r.addEventListener('click', () => show(Number(r.dataset.i)))
  r.addEventListener('focus', () => show(Number(r.dataset.i)))
})
addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); show(cur + 1) }
  if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); show(cur - 1) }
})

const asked = new URLSearchParams(location.search).get('t')
show(Math.max(0, stackItems.indexOf(asked ?? '')))
void projects
