import { checkFeedback } from './feedback.js'
import { createGame } from '../src/app.js'
import { $ } from '../src/ui/dom.js'
import { storeKey } from '../src/game/progress.js'
import { names } from '../src/game/collectibles.js'
import { gameRenderer, gpu } from '../src/render/world.js'
import { roomRenderer } from '../src/render/software.js'
async function exercise() {
  const check = (ok, label) => {
    if (!ok) throw Error(label)
  }
  const wait = () => new Promise((resolve) => setTimeout(resolve, 400))
  const app = createGame(
    location.search.includes('software')
      ? (canvas, camera, spec, pieces, density) => roomRenderer(canvas, camera, spec, pieces, density)
      : gameRenderer,
  )
  const { game, board, gestures, start, draw, back } = app
  const space = $('space')
  const frame = space.getBoundingClientRect()
  check(Math.abs(frame.left + frame.right - innerWidth) < 1, 'centered game')
  if (innerHeight > 550 && innerWidth >= innerHeight) {
    check(frame.width < frame.height, 'portrait on wide screens')
  }
  if (innerWidth <= 430 && innerHeight > 550) check(frame.width === innerWidth, 'full phone width')
  for (const id of ['pause', 'goals', 'sound', 'slots', 'hint', 'undo']) {
    const rect = $(id).getBoundingClientRect()
    if (rect.width) check(rect.left >= frame.left && rect.right <= frame.right, id + ' inside frame')
  }
  game.data.sound = game.data.music = false
  start(1)
  $('pause').click()
  document.querySelector('[data-cmd="settings"]').click()
  check($('songName'), 'settings')
  const song = $('songName').textContent
  document.querySelector('[data-cmd="track"]').click()
  check($('songName').textContent !== song, 'skip track')
  check(JSON.parse(localStorage.getItem(storeKey)).track === game.data.track, 'save track')
  document.querySelector('[data-cmd="pause"]').click()
  document.querySelector('[data-cmd="levels"]').click()
  document.querySelector('[data-cmd="more"]').click()
  check(document.querySelector('[data-cmd="go13"]'), 'chapter navigation')
  $('panel').querySelector('.close').click()
  $('hint').click()
  check(document.querySelector('.glow'), 'hint')
  start(1)
  const s = game.run
  const camera = s.pieces.find((o) => names[o.k] === 'Cameras')
  const key = s.pieces.find((o) => names[o.k] === 'Keys')
  const floor = (y) => ({ u: y, v: y, z: 0, kind: 'floor', support: 'floor' })
  camera.position = floor(1100)
  camera.a = -45
  camera.size = 1
  key.position = floor(1055)
  key.a = -45
  s.pieces = [key, camera]
  draw()
  const rect = $('p' + camera.id).getBoundingClientRect()
  const x = rect.x + rect.width / 2,
    y = rect.y + rect.height / 2
  space.setPointerCapture = () => {}
  const event = (type, dx = 0, dy = 0, id = 1) =>
    space.dispatchEvent(
      new PointerEvent('pointer' + type, { clientX: x + dx, clientY: y + dy, pointerId: id }),
    )
  check(board.renderer.pick(x, y) === camera.id, 'camera hit')
  board.zoom(2, x, y)
  board.pan(innerWidth, 0)
  check(Math.abs(board.view.panX - 0.5) < 0.001, 'pan clamped to half the game width')
  check(Math.abs($('world').getBoundingClientRect().left - frame.left) < 1, 'zoom stops at frame edge')
  board.zoom(1, x, y)
  event('down')
  await new Promise((resolve) => setTimeout(resolve, 180))
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    check(!gestures.held && gestures.pendingLift?.image.className === 'prelift', 'wiggle before lift')
  }
  event('move', 20)
  await wait()
  check(!gestures.pendingLift && board.renderer.pick(x, y) === camera.id, 'cancel wiggle')
  check(!gestures.held, 'pan')
  event('up', 20)
  event('down')
  await wait()
  check(gestures.held?.p === camera, 'lift')
  const lifted = gestures.held.image.getBoundingClientRect()
  check(Math.abs(lifted.left + lifted.width / 2 - x) < 1, 'pickup aligned with pointer')
  check(!gestures.pendingLift && gestures.held.image.className === 'lifted', 'steady after pickup')
  event('down', 55, 0, 2)
  check(!gestures.held && board.renderer.pick(x, y) === camera.id, 'pinch restores')
  event('cancel')
  event('down')
  await wait()
  event('up', 0, -innerHeight)
  check(!app.undo.length && board.renderer.pick(x, y) === camera.id, 'invalid drop')
  event('down')
  await wait()
  // Use the outer strip that was unreachable on short phone screens.
  const d = Math.round(gestures.held.unit * (s.area.width / 2 - 88))
  event('move', d)
  check(gestures.held.target, 'clear drop')
  const ring = gestures.held.ring.getBoundingClientRect()
  check(Math.abs(ring.left + ring.width / 2 - x - d) < 10, 'drop ring aligned with pointer')
  event('up', d)
  check(camera.position.u - camera.position.v > s.area.width / 2 - 110, 'near-edge drop')
  check(camera.position.u !== 1100 && !s.tray.length && !s.counts.some(Boolean), 'move only')
  check(
    JSON.parse(localStorage.getItem(storeKey)).run.pieces[1].position.u === camera.position.u,
    'save',
  )
  const at = $('p' + camera.id).getBoundingClientRect()
  check(board.renderer.pick(at.x + at.width / 2, at.y + at.height / 2) === camera.id, 'new hit')
  const kr = $('p' + key.id).getBoundingClientRect()
  let exposed = false
  for (let i = kr.x; i < kr.right && !exposed; i += 3)
    for (let j = kr.y; j < kr.bottom; j += 3) {
      if (board.renderer.pick(i, j) === key.id) {
        exposed = true
        break
      }
    }
  check(exposed, 'expose key')
  back()
  check(board.renderer.pick(x, y) === camera.id, 'undo')
  event('down')
  event('up')
  check(game.run.tray.length === 1, 'quick tap')
  start(6)
  const pair = game.run.pieces.find((p) => p.position.support === 'hero')
  check(names[pair.k] === 'Socks', 'Lilac Loft cabinet pair')
  for (const offset of [-0.2, 0, 0.2]) {
    const r = $('p' + pair.id).getBoundingClientRect()
    const dx = r.left + r.width * (0.5 + offset) - x
    const dy = r.top + r.height / 2 - y
    check(space.contains(document.elementFromPoint(x + dx, y + dy)), 'cabinet clear of HUD')
    event('down', dx, dy)
    event('up', dx, dy)
    check(game.run.counts[pair.k] === 1 && !$('p' + pair.id), 'collect pair at ' + offset)
    check(!board.visibleItem(x + dx, y + dy), 'empty cabinet')
    back()
    check(game.run.counts[pair.k] === 0 && $('p' + pair.id), 'undo pair')
  }
  await checkFeedback(app, check)
  // Keep the timer and status nodes mounted while the test result is displayed.
  $('game').hidden = true
  const result = document.createElement('output')
  document.body.append(result)
  result.textContent =
    'PASS ' +
    (gpu ? 'WebGL' : 'software') +
    ' socks, drag, key, save, undo, tap, pan, pinch, invalid drop, cascades and room reveal'
}
exercise().catch((e) => (document.body.textContent = e.stack))
