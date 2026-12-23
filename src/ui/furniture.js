import { homeFurniture } from '../game/rooms.js'
import { cargo, findMove } from '../game/furniture.js'
import { homeTone, setDecoration } from '../game/house.js'
import { furnitureHit, projectPoint } from '../game/placement.js'
import { buildInterior } from '../render/interior.js'
import { renderModel } from '../render/previews.js'
import { roomRenderer } from '../render/software.js'
import { $ } from './dom.js'

const byKey = new Map(homeFurniture.map((item) => [item.key, item]))
const pageSize = 5
export function furnitureImage(item, house) {
  const sample = buildInterior({
    layout: 'house',
    index: 60,
    tone: homeTone(house),
    isolated: true,
    furniture: item.parts,
  })
  const canvas = document.createElement('canvas')
  renderModel(canvas, sample.faces, 128, 1)
  canvas.className = 'preview'
  return canvas
}
export function furnitureEditor(board, house, { button, refresh, close }) {
  let scene,
    selected,
    ghost,
    page = 0
  const history = [],
    images = new Map()
  const dock = $('homeDock')
  const placed = (key) => house.furniture[key]
  function image(key) {
    if (!images.has(key)) images.set(key, furnitureImage(byKey.get(key), house))
    return images.get(key)
  }
  function mark() {
    $('furnitureMark')?.remove()
    if (!selected || !placed(selected)) return
    const box = scene.spec.furniture.find((b) => b.id === selected)
    const [x, y] = board.screenPoint({ ...box, z: box.z / 2 })
    const rect = $('pile').getBoundingClientRect()
    const mark = document.createElement('div')
    mark.id = 'furnitureMark'
    mark.style.left = ((x - rect.left) / rect.width) * 100 + '%'
    mark.style.top = ((y - rect.top) / rect.height) * 100 + '%'
    $('pile').append(mark)
  }
  function render(next, message) {
    scene = next
    const wins = scene.spec.wins
    const upcoming = homeFurniture.find((item) => item.wins > wins)
    const items = homeFurniture.filter((item) => item.wins <= wins).sort((a, b) => b.wins - a.wins)
    const progress = upcoming
      ? 'Next · ' + upcoming.label + ' · ' + wins + '/' + upcoming.wins + ' rooms'
      : 'All furniture unlocked!'
    const help = selected ? byKey.get(selected).label + ' · Tap a clear spot' : progress
    const row = items.slice(page * pageSize, (page + 1) * pageSize)
    const canPack = selected && placed(selected) && selected !== 'coffee'
    dock.innerHTML =
      '<div role="status">' +
      (message || help) +
      '</div><div class="cabinet">' +
      (page ? button('prev', '‹') : '') +
      row
        .map(
          ({ key, label }) =>
            '<button data-furniture="' +
            key +
            '" aria-pressed="' +
            (key === selected) +
            '" aria-label="' +
            (placed(key) ? 'Move ' : 'Place ') +
            label +
            '">' +
            (placed(key) ? '<span aria-hidden="true">✓</span>' : '') +
            '</button>',
        )
        .join('') +
      (items.length > (page + 1) * pageSize ? button('more', '›') : '') +
      '</div>' +
      '<div class="homeTools">' +
      (selected
        ? button('cancel', 'Cancel') +
          (canPack
            ? button('pack', cargo(scene, selected).length ? 'Pack with gifts' : 'Pack up')
            : '') +
          button('place', 'Find space')
        : button('treasures', 'Treasures') +
          '<span>Drag furniture</span><button data-home="undoFit" ' +
          (history.length ? '' : 'disabled') +
          '>Undo</button>') +
      '</div>'
    for (const node of dock.querySelectorAll('[data-furniture]'))
      node.prepend(image(node.dataset.furniture))
    mark()
  }
  function select(key, focus = false) {
    selected = key === selected ? null : key
    render(scene)
    if (focus && $('furnitureMark')) board.reveal($('furnitureMark'))
  }
  function cancel() {
    ghost?.remove()
    ghost = null
  }
  // Render the lifted piece once, at the room's current zoom, with its cargo.
  function lift(key) {
    const parts = placed(key) ? scene.spec.furniture.filter((b) => b.key === key) : byKey.get(key).parts
    const { u, v } = parts[0]
    const [x, y] = projectPoint(u, v)
    const [left] = board.screenPoint({ u, v, z: 0 })
    const [right] = board.screenPoint({ u: u + 100, v, z: 0 })
    const scale = (right - left) / 100
    const canvas = document.createElement('canvas')
    const { faces } = buildInterior({ ...scene.spec, isolated: true, furniture: parts })
    const view = { left: x - 480, upper: y - 620, width: 960, height: 880 }
    roomRenderer(canvas, view, { preview: faces }, cargo(scene, key), 0.25, 1)
    canvas.style.width = view.width * scale + 'px'
    canvas.style.top = '50%'
    canvas.style.translate = '-50% ' + -620 * scale + 'px'
    return canvas
  }
  function remember() {
    history.push({
      furniture: { ...house.furniture },
      positions: { ...house.positions },
      slots: house.slots.slice(),
    })
    if (history.length > 30) history.shift()
  }
  function apply(key, move) {
    remember()
    if (!move) for (const p of cargo(scene, key)) setDecoration(house, p.id, null)
    house.furniture[key] = move?.point ?? null
    if (move) Object.assign(house.positions, move.positions)
    selected = null
    refresh()
  }
  function target(key, x, y, origin) {
    const rect = dock.getBoundingClientRect()
    const top = $('homeTop').getBoundingClientRect().bottom
    if (x < rect.left - 8 || x > rect.right + 8 || y < top || y >= rect.top) return
    const [a, b] = board.roomPoint(x, y)
    let dx = 0,
      dy = 0
    if (origin) {
      const [ox, oy] = board.roomPoint(origin.ox, origin.oy)
      const [cx, cy] = projectPoint(...placed(key))
      dx = cx - ox
      dy = cy - oy
    }
    const move = findMove(scene, byKey.get(key), a + dx, b + dy)
    if (!move) return
    const [u, v] = move.point
    const [sx, sy] = board.screenPoint({ u, v, z: byKey.get(key).parts[0].z / 2 })
    if (sx < rect.left || sx > rect.right || sy < top || sy > rect.top) return
    return move
  }
  function drag(key, x, y, origin) {
    if (!ghost) {
      ghost = document.createElement('div')
      ghost.className = 'ghost furnitureGhost'
      ghost.append(lift(key))
      $('homeHud').append(ghost)
    }
    const move = target(key, x, y, origin)
    ghost.classList.toggle('invalid', !move)
    const [u, v] = move?.point ?? [0, 0]
    const [px, py] = move ? board.screenPoint({ u, v, z: 0 }) : [x, y]
    ghost.style.left = px + 'px'
    ghost.style.top = py + 'px'
  }
  function drop(key, x, y, origin) {
    cancel()
    const move = target(key, x, y, origin)
    if (move) apply(key, move)
    else {
      selected = key
      render(scene, 'Too tight here · Try Find space')
    }
  }
  const actions = {
    prev: () => {
      page--
      render(scene)
    },
    more: () => {
      page++
      render(scene)
    },
    cancel: () => select(null),
    pack: () => apply(selected, null),
    place: () => {
      const b = dock.getBoundingClientRect()
      const x = b.left + b.width / 2,
        y = (b.top + $('homeTop').getBoundingClientRect().bottom) / 2
      const move = findMove(scene, byKey.get(selected), ...board.roomPoint(x, y), 1700)
      if (!move) return render(scene, 'No room yet · Pack another piece first')
      const key = selected
      apply(key, move)
      const box = scene.spec.furniture.find((b) => b.id === key)
      const [px, py] = board.screenPoint({ ...box, z: box.z / 2 })
      board.pan(x - px, y - py)
    },
    undoFit: () => {
      if (!history.length) return
      Object.assign(house, history.pop())
      refresh()
    },
    treasures: () => {
      cancel()
      $('furnitureMark')?.remove()
      close()
    },
  }
  return {
    render,
    drag,
    drop,
    cancel,
    actions,
    select,
    get dragging() {
      return !!ghost
    },
    pick(x, y) {
      return furnitureHit(scene.spec.furniture, ...board.roomPoint(x, y)).hit?.key
    },
    tap(key, x, y) {
      if (key) select(key)
      else if (selected) drop(selected, x, y)
      else render(scene, 'Tap furniture or choose a piece below')
    },
  }
}
