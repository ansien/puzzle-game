import { roomPixelDensity } from '../render/camera.js'
import { sparkle, reduced } from './motion.js'
import { material } from './materials.js'
import { $, say } from './dom.js'
import { modelNames as names } from '../game/collectibles.js'
import { itemLabel } from '../game/story.js'
import { waitingForFinale } from '../game/rules.js'
import { contactRadius, piecePose, projectPoint } from '../game/placement.js'
import { meshBuilder, addPieceMesh } from '../render/mesh.js'
import { pieceMesh } from '../render/models.js'
import { roomRenderer } from '../render/software.js'

export function itemImage(p, width) {
  const r = contactRadius(p)
  const [, y, size] = piecePose(null, p)
  const unit = width / size
  const image = document.createElement('canvas')
  const model = meshBuilder()
  addPieceMesh(model, pieceMesh(names[p.k], p), p, 0, 0, 0, r)
  const side = 4 * r
  roomRenderer(
    image,
    {
      width: side,
      height: side,
      left: 720 - side / 2,
      upper: y - projectPoint(p.position.u, p.position.v, p.position.z)[1] - side / 2,
    },
    { preview: model.faces },
    [],
    roomPixelDensity,
    1,
  )

  image.style.width = side * unit + 'px'
  return image
}

export function settle(p) {
  const button = $('p' + p.id)
  button.removeAttribute('aria-disabled')
  button.tabIndex = 0
  if (!reduced()) sparkle(button)
}
export function bindGestures(game, board, { collect, cues, sync }) {
  const space = $('space'),
    points = new Map()
  const holdDelay = 330
  let drag = false,
    selected,
    holdTimer,
    wiggleTimer,
    pendingLift,
    held
  function prepareLift() {
    if (game.modal || drag || !selected?.isConnected || points.size !== 1) return
    const p = game.run.pieces.find((o) => o.id === +selected.dataset.id)
    if (!p || p.cover != null || waitingForFinale(game.run, p)) return
    const rect = selected.getBoundingClientRect()
    const image = itemImage(p, rect.width)
    image.className = 'prelift'
    image.style.setProperty('--press', 0.93 - material(p).squish * 0.38)
    // Position the pickup inside the portrait playfield.
    const bounds = space.getBoundingClientRect()
    const cx = rect.left - bounds.left + rect.width / 2,
      cy = rect.top - bounds.top + rect.height / 2
    image.style.left = cx + 'px'
    image.style.top = cy + 'px'
    pendingLift = { p, image, cx, cy }
    board.renderer.render(p.id)
    space.append(image)
  }
  function cancelHold() {
    clearTimeout(wiggleTimer)
    clearTimeout(holdTimer)
    if (!pendingLift) return
    pendingLift.image.remove()
    board.renderer.restore(pendingLift.p)
    pendingLift = null
  }
  function liftItem(pointer) {
    if (!pointer || game.modal || drag || !selected?.isConnected || points.size !== 1)
      return cancelHold()
    if (!pendingLift) prepareLift()
    if (!pendingLift) return
    held = pendingLift
    sync()
    pendingLift = null
    const idx = game.run.goals.indexOf(held.p.k)
    held.destination = idx < 0 ? $('slots') : $('target' + idx)
    held.destination.classList.add('destination')
    game.glint?.classList.remove('glow')
    held.image.className = 'lifted'
    space.classList.add('carrying')
    drag = true
    game.started = true
    const below = game.run.pieces.filter((q) => q.cover === held.p.id)
    const target = idx < 0 ? 'Tray' : itemLabel(game.run, held.p.k)
    const peek = below.length
      ? ' · Underneath — ' + [...new Set(below.map((q) => names[q.k]))].join(' & ')
      : ''
    say('Drop on ' + target + peek, 0)
    carry(pointer)
  }
  function carry(pointer) {
    const { image, destination, cx, cy } = held
    image.style.left = cx + pointer.x - pointer.ox + 'px'
    image.style.top = cy + pointer.y - pointer.oy + 'px'
    const b = destination.getBoundingClientRect()
    held.target =
      pointer.x >= b.left && pointer.x <= b.right && pointer.y >= b.top && pointer.y <= b.bottom
    destination.classList.toggle('ready', held.target)
  }
  function putDown(commit) {
    if (!held) return
    const { p, image, destination, target } = held
    held = null
    image.remove()
    destination.classList.remove('destination', 'ready')
    space.classList.remove('carrying')
    say('')
    if (commit && target) collect(selected, true)
    else {
      board.renderer.restore(p)
      if (commit) board.release([p], 42)
    }
  }
  function cancelGesture() {
    game.home?.cancel()
    cancelHold()
    points.clear()
    selected = null
    putDown(false)
  }
  space.oncontextmenu = (e) => e.preventDefault()
  window.addEventListener('blur', cancelGesture)
  function span() {
    const [a, b] = points.values()
    return Math.hypot(a.x - b.x, a.y - b.y)
  }
  space.onpointerdown = (e) => {
    if (e.target.closest('#secret')) return
    if (e.button) return
    board.finishFall()
    game.panelPress = false
    if (points.size === 0) {
      selected = game.home?.editor
        ? game.home.editor.pick(e.clientX, e.clientY)
        : board.visibleItem(e.clientX, e.clientY)
      if (game.home && !game.home.editor && !selected && !game.home.placing())
        selected = board.assistedTap(e.clientX, e.clientY) ?? game.home.grabProp(e.clientX, e.clientY)
      if (!selected && game.glint?.isConnected && game.glint.classList.contains('glow')) {
        const b = game.glint.getBoundingClientRect()
        if (Math.hypot(e.clientX - b.x - b.width / 2, e.clientY - b.y - b.height / 2) < b.width / 2)
          selected = game.glint
      }
      drag = false
      if (selected && !game.home) {
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
          wiggleTimer = setTimeout(prepareLift, 24)
        holdTimer = setTimeout(() => liftItem(points.get(e.pointerId)), holdDelay)
      }
    } else {
      game.home?.cancel()
      selected = null
      cancelHold()
      putDown(false)
      drag = true
    }
    points.set(e.pointerId, {
      x: e.clientX,
      y: e.clientY,
      ox: e.clientX,
      oy: e.clientY,
      start: e.timeStamp,
    })
    space.setPointerCapture(e.pointerId)
  }
  space.onpointermove = (e) => {
    const p = points.get(e.pointerId)
    if (!p) return
    const a = points.size === 2 ? span() : 0,
      tx = e.clientX - p.x,
      ty = e.clientY - p.y
    p.x = e.clientX
    p.y = e.clientY
    if (held) {
      carry(p)
      return
    }
    if (Math.hypot(p.x - p.ox, p.y - p.oy) > 8) {
      drag = true
      cancelHold()
    }
    if (a) {
      // Move the old midpoint to the new one before scaling around it.
      const [u, v] = points.values()

      board.zoom((board.scale * span()) / a, (u.x + v.x) / 2, (u.y + v.y) / 2, tx / 2, ty / 2)
    } else if (drag) {
      if (game.home?.editor && selected) return game.home.editor.drag(selected, p.x, p.y, p)
      if (game.home && selected) return game.home.drag(+selected.dataset.id, p.x, p.y)
      board.pan(tx, ty)
    }
  }
  space.onpointerup = (e) => {
    const p = points.get(e.pointerId)
    if (!points.delete(e.pointerId)) return
    if (game.home?.editor) {
      if (!drag) game.home.editor.tap(selected, e.clientX, e.clientY)
      else if (selected) game.home.editor.drop(selected, e.clientX, e.clientY, p)
      return
    }
    if (game.home) {
      if (!drag) game.home.tap(selected, e.clientX, e.clientY)
      else if (selected) game.home.drop(+selected.dataset.id, e.clientX, e.clientY)
      return
    }
    const removed = !!pendingLift && !drag && !game.modal
    if (removed) {
      pendingLift.image.remove()
      pendingLift = null
    }
    cancelHold()
    if (held) {
      carry({ ...p, x: e.clientX, y: e.clientY })
      putDown(true)
    } else if (drag) board.saveView()
    else if (selected) collect(selected, removed)
    else if (
      e.pointerType === 'touch' &&
      e.timeStamp - p.start < holdDelay &&
      Math.hypot(e.clientX - p.ox, e.clientY - p.oy) <= 8
    ) {
      collect(board.assistedTap(p.ox, p.oy))
    }
  }
  space.onpointercancel = cancelGesture
  space.onlostpointercapture = (e) => {
    if (points.has(e.pointerId)) cancelGesture()
  }
  space.onclick = (e) => {
    if (game.home?.editor) return
    if (game.home && e.detail === 0) return game.home.tap(e.target.closest('.item'))
    if (e.detail === 0) collect(e.target.closest('.item'))
  }
  space.onwheel = (e) => {
    e.preventDefault()
    cancelGesture()
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
      board.pan(-(e.deltaX || e.deltaY), 0)
      board.saveView()
      return
    }
    board.zoom(board.scale * Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY)
  }

  return {
    cancelGesture,
    get held() {
      return held
    },
    get pendingLift() {
      return pendingLift
    },
  }
}
