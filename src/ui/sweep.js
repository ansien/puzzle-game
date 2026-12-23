import { charge, ready, match } from '../game/sweep.js'
import { art, renderPreviews } from '../render/previews.js'
import { $, say } from './dom.js'
import { ico } from './icons.js'
import { sparkle, reduced } from './motion.js'

export function sweepMeter(run) {
  const button = $('sweep')
  const charged = ready(run)
  const active = charged && match(run)
  button.hidden = !run.pieces.length || (run.ending != null && run.goals.includes(run.ending))
  button.classList.toggle('charged', !!active)
  button.style.setProperty('--charge', (charged ? 100 : (100 * (run.streak || 0)) / charge) + '%')
  button.title = active
    ? 'Sweep exposed matches'
    : charged
      ? 'Sweep charged. Uncover a match first.'
      : 'Match seven in a row to charge a sweep'
  button.setAttribute('aria-label', button.title)
  button.innerHTML = ico('vacuum') + (active ? '<b>Sweep</b>' : charged ? '<b>Blocked</b>' : '')
}
export function celebrateMove(labels, cues) {
  if (!labels.length) return
  say(labels.join(' '), 2100)
  sparkle($('message'))
  cues.star(2)
}
export function spiral(items) {
  if (reduced()) return
  const target = $('sweep').getBoundingClientRect()
  const bounds = $('game').getBoundingClientRect()
  for (const [i, p] of items.entries()) {
    const rect = $('p' + p.id).getBoundingClientRect()
    const node = document.createElement('div')
    node.className = 'fly whirl'
    node.setAttribute('aria-hidden', 'true')
    node.innerHTML = art(p)
    renderPreviews(node)
    document.body.append(node)
    const x = Math.max(bounds.left + 18, Math.min(bounds.right - 18, rect.left + rect.width / 2))
    const y = Math.max(bounds.top + 18, Math.min(bounds.bottom - 18, rect.top + rect.height / 2))
    const frames = Array.from({ length: 25 }, (_, j) => {
      const t = j / 24
      const angle = Math.PI * 3 * t + i * 2
      const radius = 58 * Math.sin(Math.PI * t)
      const u = x + (target.left + 20 - x) * t + radius * Math.cos(angle)
      const v = y + (target.top + 20 - y) * t + radius * Math.sin(angle)
      return {
        transform:
          'translate(' +
          (u - 21) +
          'px,' +
          (v - 21) +
          'px) rotate(' +
          t * 480 +
          'deg) scale(' +
          (1 - t * t) +
          ')',
      }
    })
    node.animate(frames, { duration: 520, delay: i * 32, fill: 'backwards' }).onfinish = () =>
      node.remove()
  }
}
