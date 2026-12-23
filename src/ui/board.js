import { takeFall, release } from '../game/physics.js'
import { $ } from './dom.js'
import { ico } from './icons.js'
import { names } from '../game/collectibles.js'
import { itemLabel } from '../game/story.js'
import { catalog } from '../game/catalog.js'
import { schemes } from '../game/scenes.js'
import {
  contactRadius,
  fitToArea,
  piecePose,
  flatItems,
  smallItems,
  projectPoint,
} from '../game/placement.js'
import { storyCorner } from '../render/storyCorner.js'
import { roomCamera } from '../render/camera.js'
import { restoredScene } from '../render/restoration.js'
import { completed } from '../game/sweep.js'
import { special, unlockedSecret } from '../game/keepsakes.js'
import { roomGeometry } from '../game/rooms.js'
import { touchRadius, nearbyTouch, touchPadding } from './touch.js'

export function createBoard(data, save, renderRoom, cancelGesture) {
  let dx,
    dy,
    scale,
    roomRatio = 1,
    installed = false
  const maxZoom = 3
  scale = Math.max(1, Math.min(maxZoom, Number(data.zoom) || 1))
  const space = $('space')
  const world = $('world')
  const explore = $('explore')
  let bounds = space.getBoundingClientRect()
  dx = (Number(data.panX) || 0) * bounds.width
  dy = (Number(data.panY) || 0) * bounds.height
  let zoomSave
  function saveView() {
    clearTimeout(zoomSave)
    zoomSave = setTimeout(save, 180)
  }
  let renderer,
    backdrop = ''
  let s, returning, fall, camera, puzzle
  function showSecret(force = false) {
    const node = $('secret')
    const wasHidden = node.hidden
    node.hidden = !s.pieces.length || !unlockedSecret(s) || data.found.includes(s.level)
    if (node.hidden || (!force && !wasHidden)) return false
    const spots = roomGeometry(catalog[s.room])
    const places = s.pieces.map((p) => piecePose(null, p))
    // Use the nearest clear patch on or beside a piece of furniture.
    const chosen = spots[(s.room * 7) % spots.length]
    const [a, b] = projectPoint(chosen.u, chosen.v, chosen.z * 0.7)
    let best = Infinity,
      left,
      top
    for (let x = -330; x <= 1770; x += 65)
      for (let y = 90; y < s.area.height - 135; y += 65) {
        const gap = places.reduce(
          (d, [u, v, r]) => Math.min(d, Math.hypot(u - x, v - y) - r * 0.55),
          Infinity,
        )
        const cost = Math.hypot(a - x, b - y) + Math.max(0, 23 / camera.scale - gap) * 25
        if (cost >= best) continue
        best = cost
        left = x
        top = y
      }
    // Keep the chest's 44px button clear when placing it near a camera.
    const party = special(s.level)
    if (!party) {
      for (const [i, [x, y, size]] of places.entries()) {
        if (names[s.pieces[i].k] !== 'Cameras') continue
        const distance = Math.hypot(x - left, y - top)
        if (!distance || distance > size * 1.2) continue
        const step = Math.min(14 / camera.scale, distance - size * 0.45 - 22 / camera.scale)
        if (step <= 0) continue
        const u = left + ((x - left) * step) / distance
        const v = top + ((y - top) * step) / distance
        if (
          places.some(
            ([px, py, side], j) =>
              j !== i && Math.hypot(px - u, py - v) < side * 0.55 + 22 / camera.scale,
          )
        )
          continue
        left = u
        top = v
        break
      }
    }
    node.style.left = (left - camera.left) * camera.scale + 'px'
    node.style.top = (top - camera.upper) * camera.scale + 'px'
    node.classList.toggle('chest', !party)
    node.setAttribute('aria-label', party ? 'Start party task' : 'Open the treasure chest')
    node.innerHTML = ico(party ? 'star' : 'chest')
    return wasHidden
  }
  function restoreRoom() {
    if (completed(s)) renderer.decorate(restoredScene(catalog[s.room], s))
  }
  function positionMark(p, base = p) {
    const mark = $('p' + p.id)?.querySelector('.story-mark')
    if (!mark) return
    const [x, y, side] = piecePose(null, base)
    const [right, top] = storyCorner(p)
    mark.style.left = (right - x + side / 2) * camera.scale + 'px'
    mark.style.top = (top - y + side / 2) * camera.scale + 'px'
  }
  function animatePieces(pieces) {
    renderer.animate(pieces)
    for (const p of pieces) {
      if (p.k !== s.ending) continue
      const base = s.pieces.find((piece) => piece.id === p.id)
      if (base) positionMark(p, base)
    }
  }
  function finishFall() {
    if (!fall) return
    cancelAnimationFrame(fall.id)
    animatePieces(fall.pieces)
    fall = null
  }
  function animateFall(pieces) {
    finishFall()
    const paths = pieces.map((p) => takeFall(p)).filter(Boolean)
    if (!paths.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const end = Math.max(...paths.map((t) => t.length)) - 1
    let start,
      previous = -1
    fall = { pieces: paths.map((t) => t.at(-1)) }
    function frame(time) {
      start ??= time
      const index = Math.floor((time - start) * 0.03)
      if (index >= end) return finishFall()
      if (previous !== index) {
        animatePieces(paths.map((t) => t[Math.min(t.length - 1, index)]))
        previous = index
      }
      fall.id = requestAnimationFrame(frame)
    }
    fall.id = requestAnimationFrame(frame)
  }
  function layout() {
    const spec = s.spec ?? catalog[s.room]
    const next = space.getBoundingClientRect()
    if (!next.width || !next.height) return
    const moved = bounds.left !== next.left || bounds.top !== next.top
    if (bounds.width && bounds.height) {
      dx *= next.width / bounds.width
      dy *= next.height / bounds.height
    }
    bounds = next
    const lowerEdge = puzzle ? $('homeDock') : installed ? $('slots') : $('installGame')
    const gap = Math.max(6, bounds.width * 0.022)
    const guideTop = $(puzzle ? 'homeTop' : 'goals').getBoundingClientRect().bottom - bounds.top + gap
    explore.style.top = guideTop + 'px'
    $('theme').style.top = guideTop + 'px'
    $('sweep').style.top = guideTop + 'px'
    camera = roomCamera(
      puzzle ? 'house' : s.room,
      bounds.width,
      bounds.height,
      guideTop + 40 + gap,
      lowerEdge.getBoundingClientRect().top - bounds.top - gap,
    )
    const ratio = camera.width / camera.frameWidth
    if (roomRatio > 1) dx *= (ratio * scale - 1) / (roomRatio * scale - 1)
    roomRatio = ratio
    world.style.width = ratio * 100 + '%'
    world.style.left = (1 - ratio) * 50 + '%'
    const darkMode = document.documentElement.classList.contains('dark')
    const scene = [s.room, camera.box, camera.scale, camera.area.height, darkMode].join('|')
    if (scene !== backdrop || moved) {
      finishFall()
      cancelGesture()
    }
    if (scene !== backdrop) {
      if (!puzzle) fitToArea(spec, s, camera.area)
      if (!backdrop) drawButtons()
      const density = Math.min(
        Math.max(0.76, camera.scale * Math.max(1.25, devicePixelRatio)),
        Math.sqrt(950000 / (camera.width * camera.height)),
      )
      renderer?.dispose?.()
      const room = $('room')
      const pieces = returning ? s.pieces.filter((p) => p.id !== returning.id) : s.pieces
      renderer = renderRoom(
        room,
        camera,
        { ...spec, darkMode, restoring: true },
        pieces,
        density,
        redraw,
      )
      if (!puzzle) restoreRoom()
      if (returning) {
        // Show the unoccupied destination during the return flight. Keep the
        // actual scene and hit map ready for another tap on the same frame.
        const cover = document.createElement('canvas')
        cover.className = 'return-surface'
        cover.width = room.width
        cover.height = room.height
        cover.getContext('2d').drawImage(room, 0, 0)
        room.after(cover)
        renderer.restore(returning)
        returning = null
      }
      backdrop = scene
      if (!puzzle) animateFall(s.pieces)
    }
    for (const p of s.pieces) {
      const el = $('p' + p.id)
      if (!el) continue
      const [x, y, side] = piecePose(spec, p)
      const px = (x - camera.left) * camera.scale,
        py = (y - camera.upper) * camera.scale
      el.style.cssText =
        'left:' + px + 'px;top:' + py + 'px;--size:' + side * camera.scale + 'px;--angle:0deg'
      if (p.k === s.ending) positionMark(p)
    }
    if (!puzzle) showSecret(true)
    transform()
  }
  function visibleItem(x, y) {
    const id = renderer.pick(x, y)
    // A star visibly belongs to its prop, even outside the mesh silhouette.
    if (id < 0 || (s.ending != null && s.goals.includes(s.ending)))
      for (const mark of $('pile').querySelectorAll('.story-mark')) {
        const b = mark.getBoundingClientRect()
        if (x >= b.left && x <= b.right && y >= b.top && y <= b.bottom) return mark.parentElement
      }
    if (id >= 0) return $('p' + id)
    // A pair is one item. Accept the gap only when both sides visibly belong
    // to that pair, using the projected direction between the two socks.
    for (const p of s.pieces) {
      if (names[p.k] !== 'Socks') continue
      const el = $('p' + p.id)
      const rect = el.getBoundingClientRect()
      if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) continue
      const angle = (p.a * Math.PI) / 180
      const offset = (rect.width / 3) * 0.4
      const dx = (Math.cos(angle) - Math.sin(angle)) * offset
      const dy = ((Math.cos(angle) + Math.sin(angle)) * offset) / 2
      if (renderer.pick(x - dx, y - dy) === p.id && renderer.pick(x + dx, y + dy) === p.id) return el
    }
    return null
  }
  function assistedTap(x, y) {
    const nearby = [],
      padding = new Map()
    for (const p of s.pieces) {
      const rect = $('p' + p.id).getBoundingClientRect()
      const side = rect.width
      if (
        Math.abs(x - rect.left - side / 2) > side + touchRadius ||
        Math.abs(y - rect.top - side / 2) > side * 1.5 + touchRadius
      )
        continue
      nearby.push(p)
      const name = names[p.k]
      const thin = smallItems.has(name) || flatItems.has(name)
      padding.set(p.id, touchPadding(side, thin))
    }
    if (!nearby.length) return null
    const sample = renderer.touchPatch(x, y, touchRadius, nearby)
    const id = nearbyTouch(
      (dx, dy) => {
        if (
          x + dx < bounds.left ||
          x + dx >= bounds.right ||
          y + dy < bounds.top ||
          y + dy >= bounds.bottom
        )
          return -1
        return sample(dx, dy)
      },
      (id) => padding.get(id) ?? 0,
    )
    return id < 0 ? null : $('p' + id)
  }
  function transform() {
    const X = ((scale * roomRatio - 1) * bounds.width) / 2,
      Y = ((scale - 1) * bounds.height) / 2
    dx = Math.max(-X, Math.min(dx, X))
    dy = Math.max(-Y, Math.min(dy, Y))
    const visible = 1 / (scale * roomRatio)
    explore.style.setProperty('--visible', visible * 100 + '%')
    explore.style.setProperty('--position', (((X - dx) * visible) / bounds.width) * 100 + '%')
    $('lookLeft').disabled = dx >= X - 0.5
    $('lookRight').disabled = dx <= -X + 0.5
    if (Math.abs(dx) > bounds.width * 0.07) explore.classList.add('explored')
    world.style.setProperty('--star-gap', 3 / scale + 'px')
    world.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + scale + ')'
  }
  function zoom(next, x, y, tx = 0, ty = 0) {
    world.classList.remove('paging')
    dx += tx
    dy += ty
    next = Math.max(1, Math.min(maxZoom, next))
    dx += (x - bounds.left - bounds.width / 2 - dx) * (1 - next / scale)
    dy += (y - bounds.top - bounds.height / 2 - dy) * (1 - next / scale)
    scale = next
    transform()
    saveView()
  }

  function redraw() {
    backdrop = ''
    layout()
  }
  function draw(run, returnPiece) {
    returning = returnPiece
    s = run
    const accent = schemes[catalog[s.room].tone].split(' ')[1]
    document.body.style.setProperty('--room-accent', '#' + accent)
    redraw()
  }
  function drawButtons() {
    if (puzzle) {
      $('pile').innerHTML = s.pieces
        .map(
          (p) =>
            '<button class="item" id="p' +
            p.id +
            '" data-id="' +
            p.id +
            '" aria-label="Move ' +
            p.label +
            '"></button>',
        )
        .join('')
      return
    }
    $('pile').innerHTML = s.pieces
      .map(
        (p) =>
          '<button class="item" id="p' +
          p.id +
          '" data-id="' +
          p.id +
          '" ' +
          (p.cover != null ? 'aria-disabled="true" tabindex="-1" ' : '') +
          (p.k === s.ending ? 'aria-label="Story item · ' : 'aria-label="Collect ') +
          itemLabel(s, p.k) +
          '">' +
          (p.k === s.ending ? '<span class="story-mark">' + ico('star') + '</span>' : '') +
          '</button>',
      )
      .join('')
  }
  function pan(x, y) {
    world.classList.remove('paging')
    dx += x
    dy += y
    transform()
  }
  function page(direction) {
    cancelGesture()
    finishFall()
    world.classList.add('paging')
    dx -= direction * bounds.width * 0.74
    transform()
    saveView()
  }
  $('lookLeft').onclick = () => page(-1)
  $('lookRight').onclick = () => page(1)
  world.ontransitionend = () => world.classList.remove('paging')
  space.addEventListener('pointerdown', () => world.classList.remove('paging'))
  function reveal(el) {
    world.classList.remove('paging')
    const rect = el.getBoundingClientRect()
    if (rect.left < bounds.left || rect.right > bounds.right || scale > 1) {
      pan(
        bounds.left + (bounds.width - rect.width) / 2 - rect.left,
        bounds.top + (bounds.height - rect.height) / 2 - rect.top,
      )
      saveView()
    }
  }
  $('pile').onfocusin = (e) => reveal(e.target)
  return {
    restoreRoom,
    showSecret,
    layout,
    page,
    reveal,
    finishFall,
    release(pieces, height = 0) {
      for (const p of pieces) release(p, contactRadius(p), height, height ? 0 : 0.65)
      animateFall(pieces)
    },
    draw,
    visit(scene, center = false) {
      finishFall()
      cancelGesture()
      world.classList.remove('paging')
      if (!puzzle) {
        puzzle = { run: s, view: this.view, explored: explore.classList.contains('explored') }
        $('game').classList.add('at-home')
        $('secret').hidden = true
        explore.classList.remove('explored')
        center = true
      }
      if (center) {
        scale = roomRatio = 1
        dx = dy = 0
      }
      s = scene
      redraw()
    },
    leave() {
      cancelGesture()
      const { run, view, explored } = puzzle
      puzzle = null
      $('game').classList.remove('at-home')
      world.classList.remove('paging')
      explore.classList.toggle('explored', explored)
      roomRatio = 1
      scale = view.zoom
      dx = view.panX * bounds.width
      dy = view.panY * bounds.height
      draw(run)
    },
    roomPoint(x, y) {
      const rect = $('room').getBoundingClientRect()
      return [
        camera.left + ((x - rect.left) * camera.width) / rect.width,
        camera.upper + ((y - rect.top) * camera.height) / rect.height,
      ]
    },
    screenPoint({ u, v, z }) {
      const [x, y] = projectPoint(u, v, z)
      const rect = $('room').getBoundingClientRect()
      return [
        rect.left + ((x - camera.left) * rect.width) / camera.width,
        rect.top + ((y - camera.upper) * rect.height) / camera.height,
      ]
    },
    updateDecoration(id, p) {
      const index = s.pieces.findIndex((q) => q.id === id)
      if (!p) {
        renderer.render(id)
        s.pieces.splice(index, 1)
      } else if (index < 0) {
        s.pieces.push(p)
        renderer.restore(p)
      } else {
        s.pieces[index] = p
        renderer.animate([p])
      }
      drawButtons()
      layout()
    },
    visibleItem,
    assistedTap,
    zoom,
    saveView,
    pan,
    reset() {
      world.classList.remove('paging')
      explore.classList.remove('explored')
      dx = dy = 0
      scale = 1
      transform()
    },
    setInstalled(value) {
      installed = value
    },
    get scale() {
      return scale
    },
    get renderer() {
      return renderer
    },
    get view() {
      if (puzzle) return puzzle.view
      return { zoom: scale, panX: dx / bounds.width, panY: dy / bounds.height }
    },
  }
}
