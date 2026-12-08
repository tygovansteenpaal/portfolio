import './base.css'
import { base, links } from './data'

export const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector(sel) as T
export const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll<T>(sel)]
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
export const fine = matchMedia('(pointer: fine)').matches
export const pad = (n: number) => String(n).padStart(2, '0')
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t

export type Page = 'home' | 'work' | 'project' | 'stack' | 'builds' | 'about' | 'contact'

/* Mouse position, shared by every page */
export const mouse = { x: innerWidth / 2, y: innerHeight / 2 }
addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY })

/** Header, cursor and page transition, the same on every page */
export function chrome(page: Page, opts: { intro?: boolean } = {}) {
  const on = (p: Page | Page[]) => ([] as Page[]).concat(p).includes(page) ? ' on' : ''
  document.body.insertAdjacentHTML(
    'afterbegin',
    `
    <div class="steps cover instant" id="steps" aria-hidden="true">${'<i></i>'.repeat(8)}</div>
    <div class="cursor" id="cursor" aria-hidden="true">
      <div class="frame"><i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i><i class="h l"></i><i class="h r"></i></div>
      <span class="cursor-text" id="cursor-text"></span>
    </div>
    <header class="header">
      <a class="logo" href="${base}"><span>TYGO<sup>27</sup></span><span>VAN STEENPAAL</span></a>
      <nav class="nav" aria-label="Main">
        <div class="nav-group">
          <div class="dd">
            <a class="bk${on(['work', 'project'])}" href="${base}work.html"><span>Work</span></a>
            <div class="dd-menu">
              <a class="bk" href="${base}work.html"><span>Gallery</span></a>
              <a class="bk" href="${base}work.html?view=full"><span>Full-screen</span></a>
            </div>
          </div>
          <a class="bk${on('stack')}" href="${base}stack.html"><span>Stack</span></a>
          <a class="bk${on('builds')}" href="${base}builds.html"><span>Builds</span></a>
          <a class="bk${on('about')}" href="${base}about.html"><span>About</span></a>
        </div>
        <div class="nav-group">
          <button class="bk menu-btn" id="menu-btn" aria-expanded="false" aria-controls="mnav"><span>Menu</span></button>
          <a class="bk" href="${links.github}" target="_blank" rel="noopener"><span>GitHub</span></a>
          <a class="bk" href="${links.linkedin}" target="_blank" rel="noopener"><span>LinkedIn</span></a>
          <a class="bk${on('contact')}" href="${base}contact.html"><span>Contact</span></a>
        </div>
      </nav>
    </header>
    <nav class="mnav" id="mnav" aria-label="Mobile">
      <a href="${base}">Home</a>
      <a href="${base}work.html">Work</a>
      <a href="${base}stack.html">Stack</a>
      <a href="${base}builds.html">Builds</a>
      <a href="${base}about.html">About</a>
      <a href="${base}contact.html">Contact</a>
      <a href="mailto:${links.email}">Email</a>
      <a href="${links.github}" target="_blank" rel="noopener">GitHub</a>
      <a href="${links.linkedin}" target="_blank" rel="noopener">LinkedIn</a>
    </nav>`,
  )
  const btn = $('#menu-btn')
  btn.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open')
    btn.setAttribute('aria-expanded', String(open))
  })
  brackets()
  copyButtons()
  cursor()
  transitions(!!opts.intro)
}

/** [ LABEL ] wrappers around every .bk link */
export function brackets(root: ParentNode = document) {
  $$('.bk:not(.bk-done)', root).forEach((a) => {
    a.classList.add('bk-done')
    a.insertAdjacentHTML('afterbegin', '<i>[</i>')
    a.insertAdjacentHTML('beforeend', '<i>]</i>')
  })
}

/** Buttons with data-copy put their text on the clipboard */
function copyButtons() {
  document.addEventListener('click', async (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-copy]')
    if (!b) return
    const label = b.textContent
    try {
      await navigator.clipboard.writeText(b.dataset.copy!)
      b.textContent = 'Copied'
    } catch {
      b.textContent = 'Press ctrl+c'
    }
    b.classList.add('done')
    setTimeout(() => { b.textContent = label; b.classList.remove('done') }, 1600)
  })
}

/* ---------------- Cursor: bracket frame and a rolling label ---------------- */
function cursor() {
  if (!fine) return
  const el = $('#cursor')
  const text = $('#cursor-text')
  document.body.classList.add('has-cursor')
  let cx = mouse.x
  let cy = mouse.y
  const tick = () => {
    cx += (mouse.x - cx) * 0.25
    cy += (mouse.y - cy) * 0.25
    el.style.transform = `translate(${cx}px, ${cy}px)`
    requestAnimationFrame(tick)
  }
  tick()
  document.addEventListener('mouseover', (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-cursor], a, button')
    const label = t ? (t.dataset.cursor ?? 'open') : (document.body.dataset.cursor ?? '')
    if (label !== text.dataset.label) setLabel(label)
    el.classList.toggle('hover', !!t)
  })
  function setLabel(label: string) {
    text.dataset.label = label
    text.innerHTML = label
      .split('')
      .map((ch, i) => `<span style="--i:${i}"><span>${ch === ' ' ? '&nbsp;' : ch}</span></span>`)
      .join('')
  }
}

/* ---------------- Page transition: pink staircase ---------------- */
const steps = () => $('#steps')

function transitions(intro: boolean) {
  const s = steps()
  // Pages open behind the staircase; it lifts away step by step.
  if (!intro) reveal()
  addEventListener('pageshow', (e) => { if (e.persisted) { s.classList.remove('cover'); s.classList.add('leave') } })

  const fetched = new Set<string>()
  document.addEventListener('pointerover', (e) => {
    const a = (e.target as HTMLElement).closest('a')
    if (!a || a.target === '_blank') return
    const url = new URL(a.href, location.href)
    if (url.origin !== location.origin || fetched.has(url.pathname)) return
    fetched.add(url.pathname)
    const l = document.createElement('link')
    l.rel = 'prefetch'
    l.href = url.pathname
    document.head.appendChild(l)
  })

  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest('a')
    if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey) return
    const url = new URL(a.href, location.href)
    if (url.origin !== location.origin) return
    if (url.pathname === location.pathname && url.search === location.search && url.hash) return
    e.preventDefault()
    go(url.href)
  })
}

export function reveal() {
  const s = steps()
  s.classList.remove('instant')
  void s.offsetWidth // commit the covered state so the lift animates
  s.classList.remove('cover')
  s.classList.add('leave')
}

export function go(href: string) {
  if (reduced) { location.href = href; return }
  const s = steps()
  s.classList.add('instant')
  s.classList.remove('leave', 'cover')
  void s.offsetWidth
  s.classList.remove('instant')
  void s.offsetWidth
  s.classList.add('cover')
  setTimeout(() => (location.href = href), 750)
}

/* ---------------- Helpers shared by pages ---------------- */

/** Per-line wipe: --wp runs 0..1 on each line in turn */
export function wipe(el: HTMLElement | null, p: number) {
  if (!el) return
  const lines = $$('.wipe', el)
  lines.forEach((l, i) => l.style.setProperty('--wp', String(clamp(p * (lines.length + 1) - i))))
}

/** Letter scramble for big titles */
const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
export function scramble(el: HTMLElement, text: string) {
  if (reduced) { el.textContent = text; return }
  let frame = 0
  const total = 14
  const run = () => {
    el.textContent = text
      .split('')
      .map((ch, k) => (ch === ' ' || frame / total > k / text.length ? ch : glyphs[(Math.random() * glyphs.length) | 0]))
      .join('')
    if (frame++ < total) requestAnimationFrame(run)
    else el.textContent = text
  }
  run()
}

export const lava = () => `<div class="lava" aria-hidden="true">${'<i></i>'.repeat(5)}</div>`
