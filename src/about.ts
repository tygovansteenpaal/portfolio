import './about.css'
import { $, $$, chrome, clamp } from './common'

chrome('about')

const lines = $$('#ab-lines li')
lines.forEach((l, i) => l.style.setProperty('--i', String(i)))
setTimeout(() => document.body.classList.add('in'), 500)

const heroImg = $('#ab-hero-img')
const band = $('#ab-band')
const head = $('#ab-h')
const split = $('#ab-split')
const pics = $$('#ab-pics img')
const steps = $$('#ab-steps li')

function frame() {
  const H = innerHeight
  const y = scrollY
  // hero image drifts slower than the page
  heroImg.style.transform = `translateY(${y * 0.35}px) scale(${1 + y / H * 0.08})`
  // the band above the statement moves through the frame
  const br = band.getBoundingClientRect()
  band.firstElementChild!.setAttribute('style', `transform: translateY(${(br.top / H) * -18}%) scale(1.2)`)
  // the statement's letters show the image moving behind them
  const hr = head.getBoundingClientRect()
  head.style.backgroundPosition = `50% ${clamp(1 - hr.top / H, 0, 2) * 40}%`

  // split: the left image changes in three steps while the text stays put
  const sr = split.getBoundingClientRect()
  const p = clamp(-sr.top / (sr.height - H))
  const k = Math.min(pics.length - 1, Math.floor(p * pics.length))
  pics.forEach((im, i) => im.classList.toggle('on', i <= k))
  steps.forEach((s, i) => s.classList.toggle('on', i === k))
  requestAnimationFrame(frame)
}
frame()
