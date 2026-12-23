import { art, renderPreviews } from '../render/previews.js'
import { homeCollection, decor } from '../game/keepsakes.js'
import { furnitureHit } from '../game/placement.js'
import { decoration, findSpot, homeScene, papers, setDecoration } from '../game/house.js'
import { itemImage } from './gestures.js'
import { levels } from '../game/catalog.js'
import { $ } from './dom.js'
import { sparkle } from './motion.js'
import { furnitureEditor } from './furniture.js'

export function homeControls(
  game,
  board,
  { closePanel, resetFeedback, save, audio, celebrate, back, album },
) {
  const { data } = game,
    { house } = data
  const hud = $('homeHud'),
    dock = $('homeDock')
  let scene, selected, page, press, ghost, lifted, editor
  const button = (cmd, text) => '<button data-home="' + cmd + '">' + text + '</button>'
  const placed = (id) => scene.pieces.find((p) => p.id === id)
  function controls(message) {
    const { party, lit, wins } = scene.spec
    const title = party ? (lit ? 'Surprise, Pip!' : 'Happy birthday!') : 'Pip & Poppy’s house'
    $('homeTop').innerHTML =
      button('done', 'Done') + '<strong>' + title + '</strong>' + button('album', 'Album')
    if (party) {
      dock.innerHTML = lit ? button('wish', 'Blow out the candle') : button('home', 'Keep decorating')
      return
    }
    if (editor) return editor.render(scene)
    const items = homeCollection(data)
      .reverse()
      .filter((id) => !house.slots.includes(id))
      .sort(
        (a, b) =>
          Number(Math.floor(b / 4) === game.run.level) - Number(Math.floor(a / 4) === game.run.level),
      )
    const perPage = 5
    page = Math.max(0, Math.min(page, Math.ceil(items.length / perPage) - 1))
    const gifts = items.slice(page * perPage, (page + 1) * perPage).map((id) => {
      const t = decor(id)
      return (
        '<button data-gift="' +
        id +
        '" aria-label="Place ' +
        t.label +
        '" aria-pressed="' +
        (selected === id) +
        '">' +
        art(t, t.label) +
        '</button>'
      )
    })
    for (const node of $('pile').querySelectorAll('.chosen')) node.classList.remove('chosen')
    if (selected && placed(selected)) $('p' + selected)?.classList.add('chosen')
    const help = selected
      ? decor(selected).label + ' · Tap a spot in the room'
      : items.length
        ? 'Drag a treasure or tap the furniture'
        : scene.pieces.length
          ? 'Tap or drag a treasure to move it'
          : 'Tap furniture · Win rooms for treasures'
    dock.innerHTML =
      '<div role="status">' +
      (message || help) +
      '</div>' +
      (items.length
        ? '<div class="cabinet">' +
          (page ? button('prev', '‹') : '') +
          gifts.join('') +
          (items.length > (page + 1) * perPage ? button('more', '›') : '') +
          '</div>'
        : '') +
      '<div class="homeTools">' +
      (selected
        ? button('cancel', 'Cancel') +
          (placed(selected) ? button('pack', 'Pack up') : '') +
          button('center', 'Place in center')
        : button('furniture', 'Furniture') +
          button('paper', wins >= 15 ? 'Walls' : 'Walls · ' + papers[house.wall]) +
          (wins >= 15 ? button('shirt', 'Party shirt') : '') +
          (data.best[levels] ? button('party', 'Party') : '')) +
      '</div>'
    renderPreviews(dock)
  }
  function show(party = false, lit = false, center = false) {
    if (!game.home) {
      closePanel()
      resetFeedback()
      game.modal = 'home'
      game.home = {
        exit,
        tap,
        drag,
        drop,
        cancel,
        placing: () => !!selected,
        grabProp(x, y) {
          if (selected || scene.spec.party) return
          const { hit } = furnitureHit(scene.spec.furniture, ...board.roomPoint(x, y))
          // A freestanding prop can be picked up directly. Leave broad surfaces
          // like the sofa available for panning until the player taps them.
          if (hit?.kind === 'blocked' && hit.key === hit.id) {
            actions.furniture()
            return hit.key
          }
        },
        get editor() {
          return editor
        },
      }
      page = 0
      hud.hidden = false
    }
    selected = null
    scene = homeScene(data, party, lit)
    if (!party) {
      // Migrate old displays once, before a packed item frees its old location.
      for (const p of scene.pieces) if (!house.positions[p.id]) setDecoration(house, p.id, p.position)
      // Return any ornament that couldn't fit in a crowded save to the tray.
      for (const id of house.slots) if (id && !placed(id)) setDecoration(house, id, null)
      save()
    }
    controls()
    board.visit(scene, center)
    if (party) {
      const coffee = scene.spec.furniture.find((b) => b.id === 'coffee')
      const [x] = board.screenPoint(coffee)
      const b = dock.getBoundingClientRect()
      board.pan(b.left + b.width / 2 - x, 0)
    }
  }
  function exit(destination = back) {
    board.leave()
    editor = null
    game.home = null
    hud.hidden = true
    destination()
  }
  function cancel() {
    editor?.cancel()
    if (lifted) board.renderer.restore(lifted)
    lifted = null
    ghost?.remove()
    ghost = press = null
  }
  function target(id, x, y) {
    const b = dock.getBoundingClientRect()
    if (
      y >= b.top ||
      y < $('homeTop').getBoundingClientRect().bottom ||
      x < b.left - 10 ||
      x > b.right + 10
    )
      return
    const spot = findSpot(scene, id, ...board.roomPoint(x, y))
    if (!spot) return
    const [sx, sy] = board.screenPoint(spot)
    if (sx >= b.left && sx <= b.right && sy < b.top && sy > $('homeTop').getBoundingClientRect().bottom)
      return spot
  }
  function drag(id, x, y) {
    if (scene.spec.party) return
    if (!ghost) {
      ghost = document.createElement('div')
      ghost.className = 'ghost'
      lifted = placed(id)
      if (lifted) board.renderer.render(id)
      ghost.append(itemImage(lifted ?? decoration(id), Math.min(96, 60 * board.scale)))
      hud.append(ghost)
    }
    const spot = target(id, x, y)
    ghost.classList.toggle('invalid', !spot)
    const [px, py] = spot ? board.screenPoint(spot) : [x, y]
    ghost.style.left = px + 'px'
    ghost.style.top = py + 'px'
  }
  function change(id, spot) {
    const p = setDecoration(house, id, spot)
    selected = null
    controls()
    board.updateDecoration(id, p)
    save()
    audio.chime(p ? 690 : 410)
    if (p) sparkle($('p' + id))
  }
  function drop(id, x, y) {
    if (scene.spec.party) return
    cancel()
    const spot = target(id, x, y)
    if (spot) change(id, spot)
    else {
      selected = id
      controls('Try a clear spot on the floor or furniture')
    }
  }
  function tap(el, x, y) {
    if (scene.spec.party) return
    if (el) {
      const id = +(el.dataset.id ?? el.dataset.gift)
      selected = selected === id ? null : id
      controls()
    } else if (selected && x != null) drop(selected, x, y)
    else if (x != null) {
      const { hit } = furnitureHit(scene.spec.furniture, ...board.roomPoint(x, y))
      if (hit) {
        actions.furniture()
        editor.select(hit.key)
      }
    }
  }
  const actions = {
    furniture: () => {
      editor = furnitureEditor(board, house, {
        button,
        refresh: () => {
          show()
          audio.chime(540)
        },
        close: () => {
          editor = null
          controls()
          board.layout()
        },
      })
      controls()
      board.layout()
    },
    done: () => exit(),
    album: () => exit(album),
    cancel: () => {
      selected = null
      controls()
    },
    pack: () => change(selected, null),
    center: () => {
      const b = dock.getBoundingClientRect()
      drop(selected, b.left + b.width / 2, (b.top + $('homeTop').getBoundingClientRect().bottom) / 2)
    },
    prev: () => {
      page--
      controls()
    },
    more: () => {
      page++
      controls()
    },
    paper: () => {
      house.wall = (house.wall + 1) % papers.length
      show()
    },
    shirt: () => {
      house.outfit = (house.outfit + 1) % 3
      show()
    },
    party: () => show(true, true, true),
    wish: () => {
      show(true, false, true)
      celebrate()
      audio.cues.star(2)
    },
    home: () => show(false, false, true),
  }
  hud.onclick = (e) => {
    const b = e.target.closest('button')
    const cmd = b?.dataset.home
    if (cmd) (editor?.actions[cmd] ?? actions[cmd])()
    if (b?.dataset.furniture && !e.detail) editor.select(b.dataset.furniture, true)
    if (b?.dataset.gift && !e.detail) tap(b)
  }
  dock.onpointerdown = (e) => {
    const b = e.target.closest('[data-gift],[data-furniture]')
    if (!b || e.button || press) return
    press = { pointer: e.pointerId, b, x: e.clientX, y: e.clientY }
    dock.setPointerCapture(e.pointerId)
  }
  dock.onpointermove = (e) => {
    if (
      press?.pointer === e.pointerId &&
      (ghost || editor?.dragging || Math.hypot(e.clientX - press.x, e.clientY - press.y) > 8)
    ) {
      if (editor) editor.drag(press.b.dataset.furniture, e.clientX, e.clientY)
      else drag(+press.b.dataset.gift, e.clientX, e.clientY)
    }
  }
  dock.onpointerup = (e) => {
    if (press?.pointer !== e.pointerId) return
    const { b } = press
    press = null
    if (editor) {
      if (editor.dragging) editor.drop(b.dataset.furniture, e.clientX, e.clientY)
      else editor.select(b.dataset.furniture, true)
      return
    }
    if (ghost) drop(+b.dataset.gift, e.clientX, e.clientY)
    else tap(b)
  }
  dock.onlostpointercapture = (e) => {
    if (press?.pointer === e.pointerId) cancel()
  }
  return {
    home: () => show(),
    party: actions.party,
    furnish: (b) => {
      show()
      actions.furniture()
      editor.select(b.dataset.reward)
    },
  }
}
