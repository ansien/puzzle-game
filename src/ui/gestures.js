import { sparkle, reduced } from './motion.js'
import { material } from './materials.js'
import { $, say } from './dom.js'
import { catalog } from '../game/catalog.js'
import { names } from '../game/collectibles.js'
import { contactRadius, dropTargets, piecePose, projectPoint } from '../game/placement.js'
import { meshBuilder } from '../render/mesh.js'
import { itemMesh } from '../render/models.js'
import { roomRenderer } from '../render/software.js'

function itemImage(p, width) {
  const r = contactRadius(p)
  const [, y, size] = piecePose(null, p)
  const unit = width / size
  const image = document.createElement('canvas')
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

  image.style.width = side * unit + 'px'
  return image
}

// Only animate an object exposed at the center of the lifted piece.
export function settle(run, board, from) {
  if (reduced()) return
  const id = board.renderer.pick(from.left + from.width / 2, from.top + from.height / 2)
  const p = run.pieces.find((q) => q.id === id)
  if (!p) return
  const button = $('p' + id)
  const image = itemImage(p, parseFloat(button.style.getPropertyValue('--size')))
  image.className = 'settling'
  button.append(image)
  sparkle(button)
  const { squish, lift } = material(p)
  image.animate(
    [
      { transform: 'none', filter: 'drop-shadow(0 1px 1px #46253655)' },
      {
        transform: 'translateY(-' + lift * 0.42 + 'px) scale(1.04)',
        filter: 'drop-shadow(0 6px 3px #44223544)',
        offset: 0.34,
      },
      { transform: 'scale(' + (1 + squish * 0.43) + ',' + (1 - squish * 0.54) + ')', offset: 0.72 },
      { transform: 'none' },
    ],
    { duration: 225, easing: 'ease-out' },
  ).onfinish = () => image.remove()
}
export function bindGestures(game, board, { rememberMove, save, cues, collect }) {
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
    const unit = rect.width / size
    const image = itemImage(p, rect.width),
      ring = document.createElement('div')
    image.className = 'prelift'
    image.style.setProperty('--press', 0.93 - material(p).squish * 0.38)
    ring.className = 'landing'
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
    cues.pickup(held.p)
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
      cues.land(p, false)
      settle(game.run, board, $('p' + p.id).getBoundingClientRect())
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
          wiggleTimer = setTimeout(prepareLift, 24)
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
