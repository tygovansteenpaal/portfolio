import './contact.css'
import { $, chrome, reduced, wipe } from './common'

chrome('contact')

/* The heading wipes in line by line once the page has opened */
const h = $('#ct-h')
const start = performance.now() + 700
function frame(now: number) {
  const p = reduced ? 1 : Math.min(1, Math.max(0, (now - start) / 1400))
  wipe(h, p)
  if (p < 1) requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
