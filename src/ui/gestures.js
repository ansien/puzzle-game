import { $, say } from './dom.js'
import { catalog } from '../game/catalog.js'
import { names } from '../game/collectibles.js'
import { contactRadius, dropTargets, piecePose, projectPoint } from '../game/placement.js'
import { meshBuilder } from '../render/mesh.js'
import { itemMesh } from '../render/models.js'
import { roomRenderer } from '../render/software.js'

export function bindGestures(game, board, { rememberMove, save, chime, collect }) {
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
    if (!p) return
    const spec = catalog[game.run.room],
      r = contactRadius(p)
    const [x, y, size] = piecePose(spec, p),
      rect = selected.getBoundingClientRect()
    const unit = (parseFloat(selected.style.getPropertyValue('--size')) * board.scale) / size
    const image = document.createElement('canvas'),
      ring = document.createElement('div')
    const model = meshBuilder()
    model.add(itemMesh(names[p.k], p.v), 0, 0, 0, (p.a * Math.PI) / 180, r)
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
      240 / side,
    )
    image.className = 'prelift'
    ring.className = 'landing'
    image.style.width = side * unit + 'px'
    ring.style.width = 2.3 * r * unit + 'px'
    // The pickup and landing ring are positioned inside the portrait playfield.
    const bounds = space.getBoundingClientRect()
    const cx = rect.left - bounds.left + rect.width / 2,
      cy = rect.top - bounds.top + rect.height / 2
    image.style.left = cx + 'px'
    image.style.top = cy + 'px'
    pendingLift = { p, image, ring, x, y, unit, cx, cy }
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
    pendingLift = null
    held.targets = dropTargets(catalog[game.run.room], game.run.pieces, held.p, game.run.area)
    game.glint?.classList.remove('glow')
    held.image.className = 'lifted'
    space.insertBefore(held.ring, held.image)
    space.classList.add('carrying')
    drag = true
    game.started = true
    say('Drag to a clear spot', 1400)
    carry(pointer)
  }
  function carry(pointer) {
    const { image, ring, x, y, unit, cx, cy, targets } = held
    const mx = pointer.x - pointer.ox,
      my = pointer.y - pointer.oy
    image.style.left = cx + mx + 'px'
    image.style.top = cy + my + 'px'
    let best = Math.min(118, 64 / unit) ** 2
    held.target = null
    if (Math.hypot(mx, my) > 8) {
      for (const t of targets) {
        const d = (t.x - x - mx / unit) ** 2 + (t.y - y - my / unit) ** 2
        if (d < best) {
          best = d
          held.target = t
        }
      }
    }
    const t = held.target
    ring.classList.toggle('clear', !!t)
    ring.style.left = cx + (t ? (t.x - x) * unit : mx) + 'px'
    ring.style.top = cy + (t ? (t.y - y) * unit : my) + 'px'
  }
  function putDown(commit) {
    if (!held) return
    const { p, image, ring, target } = held
    held = null
    image.remove()
    ring.remove()
    space.classList.remove('carrying')
    if (commit && target) {
      rememberMove()
      p.position = target.spot
      delete p.anchor
      save()
      chime(320)
    }
    board.renderer.restore(p)
    say('')
    if (commit && target) board.layout()
  }
  function cancelGesture() {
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
    if (e.button) return
    game.panelPress = false
    if (points.size === 0) {
      selected = board.visibleItem(e.clientX, e.clientY)
      if (!selected && game.glint?.isConnected && game.glint.classList.contains('glow')) {
        const b = game.glint.getBoundingClientRect()
        if (Math.hypot(e.clientX - b.x - b.width / 2, e.clientY - b.y - b.height / 2) < b.width / 2)
          selected = game.glint
      }
      drag = false
      if (selected) {
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
          wiggleTimer = setTimeout(prepareLift, 100)
        holdTimer = setTimeout(() => liftItem(points.get(e.pointerId)), holdDelay)
      }
    } else {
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
      board.pan(tx, ty)
    }
  }
  space.onpointerup = (e) => {
    const p = points.get(e.pointerId)
    if (!points.delete(e.pointerId)) return
    cancelHold()
    if (held) {
      carry({ ...p, x: e.clientX, y: e.clientY })
      putDown(true)
    } else if (drag) board.saveView()
    else if (selected) collect(selected)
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
    if (e.detail === 0) collect(e.target.closest('.item'))
  }
  space.onwheel = (e) => {
    e.preventDefault()
    cancelGesture()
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
