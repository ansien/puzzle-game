import { checkFeedback } from './feedback.js'
import { checkParty } from './party.js'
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
  if (location.search.includes('reset')) {
    if (sessionStorage.getItem('confirmingReset')) {
      sessionStorage.removeItem('confirmingReset')
      const saved = JSON.parse(localStorage.getItem(storeKey))
      check(saved.run.level === 1 && !Object.keys(saved.best).length, 'reset progress')
      check(saved.sound && saved.darkMode == null, 'reset preferences')
      document.body.textContent = 'PASS save reset after reload'
      return
    }
    game.data.best[1] = 45
    game.data.sound = false
    game.data.darkMode = true
    start(2)
    $('pause').click()
    document.querySelector('[data-cmd="settings"]').click()
    document.querySelector('[data-cmd="resetSave"]').click()
    sessionStorage.setItem('confirmingReset', 'yes')
    document.querySelector('[data-cmd="confirmReset"]').click()
    return
  }
  const space = $('space')
  const frame = space.getBoundingClientRect()
  check(Math.abs(frame.left + frame.right - innerWidth) < 1, 'centered game')
  if (innerHeight > 550 && innerWidth >= innerHeight) {
    check(frame.width < frame.height, 'portrait on wide screens')
  }
  if (innerWidth <= 430 && innerHeight > 550)
    check(Math.abs(frame.width - innerWidth) < 1, 'full phone width')
  for (const id of ['pause', 'goals', 'sound', 'slots', 'hint', 'undo']) {
    const rect = $(id).getBoundingClientRect()
    if (rect.width) check(rect.left >= frame.left && rect.right <= frame.right, id + ' inside frame')
  }
  game.data.sound = game.data.music = false
  start(1)
  const checkPixels = (canvas, label) => {
    check(getComputedStyle(canvas).imageRendering === 'pixelated', label + ' scaling')
    const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
    for (let i = 3; i < data.length; i += 4)
      check(data[i] === 0 || data[i] === 255, label + ' crisp silhouette')
  }
  checkPixels($('target0').querySelector('canvas'), 'goal')
  const world = $('world')
  const middle = world.getBoundingClientRect()
  check(
    middle.width > frame.width * 1.3 && middle.left < frame.left && middle.right > frame.right,
    'panorama',
  )
  check(!$('explore').classList.contains('explored'), 'opening swipe cue')
  $('lookRight').click()
  await wait()
  check(
    $('lookRight').disabled && Math.abs(world.getBoundingClientRect().right - frame.right) < 1,
    'right edge',
  )
  check($('explore').classList.contains('explored'), 'cue collapses')
  board.pan(frame.width * 4, 0)
  check(
    $('lookLeft').disabled && Math.abs(world.getBoundingClientRect().left - frame.left) < 1,
    'left edge',
  )
  const far = game.run.pieces.find(
    (p) => p.cover == null && $('p' + p.id).getBoundingClientRect().left > frame.right,
  )
  board.reveal($('p' + far.id))
  const revealed = $('p' + far.id).getBoundingClientRect()
  check(revealed.left >= frame.left - 1 && revealed.right <= frame.right + 1, 'reveal offscreen target')
  board.reset()
  const beforeTheme = $('theme').getAttribute('aria-pressed')
  $('theme').click()
  check($('theme').getAttribute('aria-pressed') !== beforeTheme, 'HUD theme toggle')
  $('pause').click()
  document.querySelector('[data-cmd="settings"]').click()
  check($('songName'), 'settings')
  const theme = document.querySelector('[data-cmd="darkMode"]')
  const initialDark = document.documentElement.classList.contains('dark')
  for (const dark of [!initialDark, initialDark]) {
    theme.click()
    check(document.documentElement.classList.contains('dark') === dark, 'switch theme')
    check(theme.getAttribute('aria-pressed') === String(dark), 'theme toggle state')
    check($('theme').getAttribute('aria-pressed') === String(dark), 'HUD theme sync')
    check(JSON.parse(localStorage.getItem(storeKey)).darkMode === dark, 'save theme')
  }
  const song = $('songName').textContent
  document.querySelector('[data-cmd="track"]').click()
  check($('songName').textContent !== song, 'skip track')
  check(JSON.parse(localStorage.getItem(storeKey)).track === game.data.track, 'save track')
  const beforeReset = localStorage.getItem(storeKey)
  document.querySelector('[data-cmd="resetSave"]').click()
  check(game.modal === 'resetSave' && document.activeElement.textContent === 'Cancel', 'confirm reset')
  document.activeElement.click()
  check(game.modal === 'settings' && localStorage.getItem(storeKey) === beforeReset, 'cancel reset')
  document.querySelector('[data-cmd="pause"]').click()
  document.querySelector('[data-cmd="levels"]').click()
  document.querySelector('[data-cmd="more"]').click()
  check(document.querySelector('[data-cmd="go13"]'), 'chapter navigation')
  $('panel').querySelector('.close').click()
  $('hint').click()
  check(document.querySelector('.glow'), 'hint')
  start(1)
  const s = game.run
  // The study rotates its extras, so provide this specific stack explicitly.
  const camera = { id: 1, k: names.indexOf('Cameras'), v: 0 }
  const key = { id: 2, k: names.indexOf('Keys'), v: 0, size: 1 }
  const floor = (y) => ({ u: y, v: y, z: 0, kind: 'floor', support: 'floor' })
  key.cover = camera.id
  camera.pile = key.pile = key.id
  camera.layer = 1
  key.layer = 0
  camera.position = floor(1100)
  camera.a = -45
  camera.size = 1
  key.position = floor(1055)
  key.a = -45
  s.pieces = [key, camera]
  draw()
  $('p' + key.id).click()
  check(
    game.run.pieces.length === 2 &&
      !app.undo.length &&
      $('p' + camera.id).classList.contains('blocking'),
    'block lower item',
  )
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
  board.pan(middle.width * 2, 0)
  check(Math.abs(board.view.panX - (middle.width / frame.width - 0.5)) < 0.001, 'zoomed pan limit')
  check(Math.abs($('world').getBoundingClientRect().left - frame.left) < 1, 'zoom stops at frame edge')
  board.reset()
  event('down')
  await new Promise((resolve) => setTimeout(resolve, 180))
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    check(!gestures.held && gestures.pendingLift?.image.className === 'prelift', 'wiggle before lift')
  }
  event('move', 20)
  await wait()
  check(!gestures.pendingLift && board.renderer.pick(x + 20, y) === camera.id, 'cancel wiggle')
  check(!gestures.held, 'pan')
  event('up', 20)
  check(Math.abs(board.view.panX * frame.width - 20) < 1, 'swipe with no zoom')
  board.reset()
  event('down')
  await wait()
  check(gestures.held?.p === camera, 'lift')
  checkPixels(gestures.held.image, 'drag')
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
  event('move', 70)
  event('up', 70)
  check(
    !app.undo.length && camera.position.u === 1100 && board.renderer.pick(x, y) === camera.id,
    'no free reposition',
  )
  const drop = async (target) => {
    event('down')
    await wait()
    const r = target.getBoundingClientRect()
    const dx = r.left + r.width / 2 - x,
      dy = r.top + r.height / 2 - y
    event('move', dx, dy)
    const { image } = gestures.held
    check(getComputedStyle(image).pointerEvents === 'none', 'drag allows input through')
    // Temporarily include the drag canvas in browser hit testing to check paint order.
    image.style.pointerEvents = 'auto'
    check(document.elementFromPoint(x + dx, y + dy) === image, 'drag above ' + target.id)
    image.style.pointerEvents = ''
    event('up', dx, dy)
  }
  await drop($('target0'))
  check(!app.undo.length && !s.tray.length, 'wrong card')
  await drop($('slot0'))
  check(s.tray[0] === camera && key.cover == null && $('p' + key.id).tabIndex === 0, 'store cover')
  check(JSON.parse(localStorage.getItem(storeKey)).run.tray[0].id === camera.id, 'save')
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
  start(3)
  check(
    document.querySelector('.nextGoal canvas').getAttribute('aria-label') === names[game.run.queue[0]],
    'preview',
  )
  const cover = game.run.pieces.find(
    (p) => p.cover == null && game.run.pieces.some((q) => q.cover === p.id),
  )
  $('p' + cover.id).click()
  check(!game.run.pieces.some((q) => q.id === cover.id || q.cover === cover.id), 'collect cover')
  back()
  check(
    game.run.pieces.some((q) => q.cover === cover.id),
    'undo cover collection',
  )
  start(6)
  check(document.querySelectorAll('.story-mark').length === 2, 'two starred pickups in Lilac Loft')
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
  start(1)
  await wait()
  const match = game.run.pieces.find((p) => p.pile == null && p.k === game.run.goals[0])
  board.reveal($('p' + match.id))
  board.finishFall()
  const m = $('p' + match.id).getBoundingClientRect()
  let found = false
  for (let i = Math.round(m.left + m.width * 0.3); i < m.right && !found; i += 2)
    for (let j = Math.round(m.top + m.height * 0.3); j < m.bottom; j += 2) {
      if (board.renderer.pick(i, j) === match.id) {
        event('down', i - x, j - y)
        await wait()
        check(gestures.held?.p === match, 'picked the revealed match')
        const t = $('target0').getBoundingClientRect()
        event('up', t.left + t.width / 2 - x, t.top + t.height / 2 - y)
        found = true
        break
      }
    }
  check(game.run.counts[match.k] === 1, 'drop match on card')
  let taps = 0
  while (game.run.pieces.some((p) => p.cover == null && game.run.goals.includes(p.k))) {
    const p = game.run.pieces.find((p) => p.cover == null && game.run.goals.includes(p.k))
    check(taps++ < 30, 'reachable opening matches')
    $('p' + p.id).click()
  }
  $('hint').click()
  const suggested = document.querySelector('.glow')
  check(
    suggested && game.run.pieces.some((p) => p.cover === +suggested.dataset.id),
    'suggest safe cover',
  )
  suggested.click()
  check(game.run.tray.length === 1, 'hint stores blocker')
  const skip = (options = {}) =>
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'N', shiftKey: true, ...options }))
  const scores = JSON.stringify(game.data.best)
  skip({ ctrlKey: true })
  check(game.run.level === 1, 'ignore browser shortcut')
  skip()
  skip({ repeat: true })
  check(game.run.level === 2 && !app.undo.length, 'skip exactly one room')
  check(
    JSON.parse(localStorage.getItem(storeKey)).run.level === 2 &&
      JSON.stringify(game.data.best) === scores,
    'save skipped destination without scoring',
  )
  await checkFeedback(app, check)
  await checkParty(app, check)
  // Keep the timer and status nodes mounted while the test result is displayed.
  $('game').hidden = true
  const result = document.createElement('output')
  document.body.append(result)
  result.textContent =
    'PASS ' +
    (gpu ? 'WebGL' : 'software') +
    ' controls, cascades, reveal, discoveries, sweep, home and party'
}
exercise().catch((e) => (document.body.textContent = e.stack))
