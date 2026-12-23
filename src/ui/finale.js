import { ico } from './icons.js'
import { $ } from './dom.js'
import { reduced } from './motion.js'

export function createFinale(game, board) {
  let opening, finish
  // Capture before the WebGL drawing buffer is released. A single downsampled
  // frame per room avoids allocating another scene or bloating saved games.
  function capture() {
    opening = null
    if (reduced()) return
    const canvas = $('room')
    const ratio = Math.min(1, 1280 / Math.max(canvas.width, canvas.height))
    opening = document.createElement('canvas')
    opening.width = Math.round(canvas.width * ratio)
    opening.height = Math.round(canvas.height * ratio)
    opening.getContext('2d').drawImage(canvas, 0, 0, opening.width, opening.height)
  }
  function play(show) {
    if (reduced() || document.hidden) {
      show()
      return
    }
    game.modal = 'finish'
    const stage = $('game'),
      world = $('world')
    const controls = stage.querySelectorAll('header,footer,#space,#theme,#sweep')
    for (const node of controls) node.inert = true
    const skip = document.createElement('button')
    skip.className = 'skip-finale'
    skip.innerHTML = 'Skip ' + ico('chevron')
    stage.append(skip)
    const timers = []
    const later = (ms, fn) => timers.push(setTimeout(fn, ms))
    finish = () => {
      timers.forEach(clearTimeout)
      finish = null
      for (const node of controls) node.inert = false
      stage.classList.remove('admiring')
      opening?.remove()
      skip.remove()
      board.reset()
      show()
    }
    skip.onclick = finish
    later(440, () => {
      stage.classList.add('admiring')
      board.reset()
      skip.focus({ preventScroll: true })
    })
    later(980, () => {
      // The room can change width as the tray tools hide. Match the
      // current canvas so the wipe never disappears on short displays.
      if (opening) {
        opening.className = 'opening'
        world.append(opening)
      }
    })
    later(2420, finish)
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) finish?.()
  })
  return { capture, play, skip: () => finish?.() }
}
