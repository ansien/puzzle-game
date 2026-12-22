import { ico } from './icons.js'
import { art, renderPreviews } from '../render/previews.js'
import { material } from './materials.js'
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export function sparkle(node) {
  if (reduced()) return
  for (const [x, y, size] of [
    [-0.36, -0.28, 12],
    [0.36, -0.22, 15],
    [0.28, 0.27, 9],
  ]) {
    const star = document.createElement('i')
    star.className = 'twinkle'
    star.innerHTML = ico('twinkle')
    star.style.cssText = 'left:' + (50 + x * 100) + '%;top:' + (50 + y * 100) + '%;width:' + size + 'px'
    node.append(star)
    star.animate(
      [
        { transform: 'scale(0) rotate(-35deg)' },
        { transform: 'translateY(-5px) scale(1)', offset: 0.34 },
        { transform: 'translateY(-14px) scale(0) rotate(30deg)' },
      ],
      { duration: 380, delay: size * 4 },
    ).onfinish = () => star.remove()
  }
}

export function bounce(node, complete = false) {
  if (reduced()) return
  node.animate(
    [
      { transform: 'scale(1)' },
      { transform: 'scale(1.05,.94)', offset: 0.18 },
      { transform: complete ? 'scale(1.075)' : 'scale(.99,1.04)', offset: 0.5 },
      { transform: 'scale(1)' },
    ],
    { duration: complete ? 245 : 175, easing: 'ease-out' },
  )
  if (complete) sparkle(node)
}

// Sample a short curved path. Keep the actual piece variant in flight and
// match the destination's size even when collecting from a zoomed-in board.
export function flight(piece, from, to, ms, returning = false) {
  if (reduced() || !from.width || !to.width) return
  const { lift, turn, squish } = material(piece)
  const dx = to.left + to.width / 2 - from.left - from.width / 2
  const dy = to.top + to.height / 2 - from.top - from.height / 2
  const bend = (dx < 0 ? -1 : 1) * Math.min(40, Math.abs(dy) * 0.15)
  const scale = Math.min(1.5, to.width / from.width) * (returning ? 0.92 : 0.78)
  const f = document.createElement('div')
  f.className = 'fly'
  f.setAttribute('aria-hidden', 'true')
  f.style.cssText = 'width:' + from.width + 'px;left:' + from.left + 'px;top:' + from.top + 'px'
  f.innerHTML = art(piece)
  renderPreviews(f)
  document.body.append(f)
  const frames = []
  for (let i = 0; i <= 12; i++) {
    const t = i / 12
    const a = t * t * (2 - t),
      arc = 4 * t * (1 - t),
      pop = Math.sin(Math.min(1, 3 * t) * Math.PI)
    const x = dx * a + bend * arc,
      y = dy * a - lift * (arc + pop * 0.7)
    const s = 1 + (scale - 1) * a + 0.13 * pop
    const angle = turn * arc
    frames.push({
      transform:
        'translate(' +
        x +
        'px,' +
        y +
        'px) rotate(' +
        angle +
        'deg) scale(' +
        s * (1 - squish * pop) +
        ',' +
        s * (1 + squish * pop) +
        ')',
    })
  }
  const motion = f.animate(frames, { duration: ms })
  motion.onfinish = motion.oncancel = () => f.remove()
  return f
}
