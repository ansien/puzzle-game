import { $ } from './dom.js'
import { names } from '../game/collectibles.js'
import { catalog } from '../game/catalog.js'
import { fitToArea, piecePose, flatItems, smallItems } from '../game/placement.js'
import { roomCamera } from '../render/camera.js'
import { touchRadius, nearbyTouch, touchPadding } from './touch.js'

export function createBoard(data, save, renderRoom, cancelGesture) {
  let dx,
    dy,
    scale,
    installed = false
  const maxZoom = 3
  scale = Math.max(1, Math.min(maxZoom, Number(data.zoom) || 1))
  dx = (Number(data.panX) || 0) * innerWidth
  dy = (Number(data.panY) || 0) * innerHeight
  let zoomSave
  function saveView() {
    clearTimeout(zoomSave)
    zoomSave = setTimeout(save, 180)
  }
  let renderer,
    backdrop = ''
  let s
  function layout() {
    const w = innerWidth,
      h = innerHeight,
      spec = catalog[s.room]
    const lowerEdge = installed ? $('slots') : $('installGame')
    const camera = roomCamera(
      s.room,
      w,
      h,
      $('goals').getBoundingClientRect().bottom + 6,
      lowerEdge.getBoundingClientRect().top - 6,
    )
    const scene = [s.room, camera.box, camera.scale, camera.area.height].join('|')
    if (scene !== backdrop) {
      cancelGesture()
      fitToArea(spec, s, camera.area)
      if (!backdrop) drawButtons()
      const density = Math.min(
        Math.max(0.76, camera.scale * Math.max(1.25, devicePixelRatio)),
        Math.sqrt(1450000 / (camera.width * camera.height)),
      )
      renderer?.dispose?.()
      renderer = renderRoom($('room'), camera, spec, s.pieces, density, redraw)
      backdrop = scene
    }
    for (const p of s.pieces) {
      const el = $('p' + p.id)
      if (!el) continue
      const [x, y, side] = piecePose(spec, p)
      const px = (x - camera.left) * camera.scale,
        py = (y - camera.upper) * camera.scale
      el.style.cssText =
        'left:' + px + 'px;top:' + py + 'px;--size:' + side * camera.scale + 'px;--angle:0deg'
    }
    transform()
  }
  function visibleItem(x, y) {
    const id = renderer.pick(x, y)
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
        if (x + dx < 0 || x + dx >= innerWidth || y + dy < 0 || y + dy >= innerHeight) return -1
        return sample(dx, dy)
      },
      (id) => padding.get(id) ?? 0,
    )
    return id < 0 ? null : $('p' + id)
  }
  function transform() {
    const X = ((scale - 1) * innerWidth) / 2,
      Y = ((scale - 1) * innerHeight) / 2
    dx = Math.max(-X, Math.min(dx, X))
    dy = Math.max(-Y, Math.min(dy, Y))
    $('world').style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + scale + ')'
  }
  function zoom(next, x = innerWidth / 2, y = innerHeight / 2, tx = 0, ty = 0) {
    dx += tx
    dy += ty
    next = Math.max(1, Math.min(maxZoom, next))
    dx += (x - innerWidth / 2 - dx) * (1 - next / scale)
    dy += (y - innerHeight / 2 - dy) * (1 - next / scale)
    scale = next
    transform()
    saveView()
  }

  function redraw() {
    backdrop = ''
    layout()
  }
  function draw(run) {
    s = run
    redraw()
  }
  function drawButtons() {
    $('pile').innerHTML = s.pieces
      .map(
        (p) =>
          '<button class="item" id="p' +
          p.id +
          '" data-id="' +
          p.id +
          '" aria-label="Collect ' +
          names[p.k] +
          '"></button>',
      )
      .join('')
  }
  function pan(x, y) {
    dx += x
    dy += y
    transform()
  }
  return {
    layout,
    draw,
    visibleItem,
    assistedTap,
    zoom,
    saveView,
    pan,
    reset() {
      dx = dy = 0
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
      return { zoom: scale, panX: dx / innerWidth, panY: dy / innerHeight }
    },
  }
}
