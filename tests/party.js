import { $ } from '../src/ui/dom.js'
import { storeKey } from '../src/game/progress.js'
import { special, recipes } from '../src/game/keepsakes.js'
import { solve, move } from '../src/game/rules.js'

export async function checkParty(app, check) {
  const { game, start, draw, back, board } = app
  const homeButton = (name) =>
    $('homeHud')
      .querySelector('[data-home="' + name + '"]')
      .click()
  const cmd = (name) =>
    $('panel')
      .querySelector('[data-cmd="' + name + '"]')
      .click()
  const pick = (name) => {
    const node = $('panel').querySelector('button[aria-label="' + name + '"]')
    check(node, 'Room ' + game.run.level + ' expected ' + name + ' in ' + $('panel').textContent)
    node.click()
  }
  const read = () => JSON.parse(localStorage.getItem(storeKey))
  game.data.found = []
  for (const level of [5, 15, 25, 40, 60]) {
    start(level)
    const s = game.run
    const path = solve(s, 6)
    for (const id of path.slice(0, -8)) move(s, id)
    draw()
    await new Promise((resolve) => requestAnimationFrame(resolve))
    check(!$('secret').hidden, 'discovery available ' + level)
    $('secret').click()
    if (s.chapter === 0) {
      for (let i = 1; i <= 3 && !$('panel').querySelector('[aria-label="Take key"]'); i++)
        pick('Open drawer ' + i)
      pick('Take key')
    } else if (s.chapter === 1) {
      for (const tool of ['Scissors', 'Ropes', 'Keys']) pick(tool)
    } else if (s.chapter === 2) {
      for (const tool of recipes[0].slice(1)) pick(tool)
    } else if (s.chapter === 3) {
      $('panel').querySelector('.traveler').click()
      pick('Dig underneath')
    } else {
      for (const i of [1, 3, 7, 9, 5]) pick('Light tile ' + i)
      pick('Take key')
    }
    for (const name of special(level).slice(1)) pick(name)
    check(read().found.includes(level) && $('secret').hidden, 'saved discovery ' + level)
    cmd('album')
    check($('panel').querySelector('.kept'), 'album sticker')
    const camera = JSON.stringify(board.view)
    const before = JSON.stringify(s)
    cmd('home')
    check(!$('panel').open && !$('homeHud').hidden && $('room').width > 100, 'full room at home')
    const gift = $('homeDock').querySelector('[data-gift]')
    const id = +gift.dataset.gift
    gift.click()
    const [x, y] = board.screenPoint({ u: 634, v: 661, z: 111 })
    for (const type of ['down', 'up'])
      $('space').dispatchEvent(
        new PointerEvent('pointer' + type, {
          clientX: x,
          clientY: y,
          pointerId: 6,
          pointerType: 'touch',
        }),
      )
    check(read().house.positions[id] && $('p' + id), 'placed gift in room')
    if (level === 5) {
      const pointer = (type, x, y) =>
        $('space').dispatchEvent(
          new PointerEvent('pointer' + type, {
            clientX: x,
            clientY: y,
            pointerId: 10,
            pointerType: 'touch',
          }),
        )
      const rect = $('p' + id).getBoundingClientRect()
      const [tx, ty] = board.screenPoint({ u: 960, v: 584, z: 98 })
      pointer('down', rect.x + rect.width / 2, rect.y + rect.height / 2)
      pointer('move', tx, ty)
      check(document.querySelector('.ghost canvas'), 'lift from table')
      pointer('up', tx, ty)
      check(Math.abs(read().house.positions[id][0] - 1096) < 5, 'move treasure to stool')
      const saved = read().house
      const [fx, fy] = board.screenPoint({ u: 955, v: 1005, z: 98 })
      const [px, py] = board.screenPoint({ u: 898, v: 245, z: 140 })
      pointer('down', px, py)
      pointer('move', fx, fy)
      pointer('up', fx, fy)
      check(read().house.furniture.plant[1] > 800, 'drag large plant directly from home')
      homeButton('undoFit')
      pointer('down', tx, ty)
      pointer('up', tx, ty)
      homeButton('rotate')
      check(read().house.turns.stool === 1 && $('furnitureMark'), 'quarter turn with a treasure')
      homeButton('cancel')
      homeButton('undoFit')
      check(JSON.stringify(read().house) === JSON.stringify(saved), 'undo quarter turn')
      pointer('down', tx, ty)
      pointer('move', fx, fy)
      check(document.querySelector('.furnitureGhost canvas'), 'preview furniture with treasure')
      pointer('up', fx, fy)
      const changed = read().house
      check(
        changed.furniture.stool[1] > 900 && changed.positions[id][1] > 800,
        'drag furniture with treasure',
      )
      homeButton('undoFit')
      check(JSON.stringify(read().house) === JSON.stringify(saved), 'undo furniture and cargo')
      while ($('homeDock').querySelector('[data-home="prev"]')) homeButton('prev')
      const pouf = $('homeDock').querySelector('[data-furniture="pouf"]')
      check(pouf && !$('homeDock').querySelector('[data-furniture="throne"]'), 'early furniture unlock')
      pouf.click()
      homeButton('rotate')
      homeButton('place')
      check(
        read().house.furniture.pouf && read().house.turns.pouf === 1,
        'place rotated furniture reward',
      )
      homeButton('undoFit')
      homeButton('treasures')
    }
    homeButton('paper')
    check($('p' + id), 'wall change preserves treasure')
    $('p' + id).click()
    homeButton('pack')
    check(!read().house.slots.includes(id) && !$('p' + id), 'pack up')
    board.page(1)
    homeButton('done')
    check(
      camera === JSON.stringify(board.view) && before === JSON.stringify(s),
      'puzzle and camera restored',
    )
    cmd('resume')
    $('sweep').click()
    check(s.pieces.length < 8, 'sweep')
    if (s.ending != null)
      check(
        s.pieces.some((p) => p.k === s.ending),
        'preserve story item',
      )
    if (game.modal === 'finish') document.querySelector('.skip-finale').click()
    if (game.modal === 'won') continue
    back()
    check(game.run.pieces.length === 8 && read().run.pieces.length === 8, 'undo sweep')
  }
  game.data.best[60] = 90
  $('pause').click()
  cmd('home')
  homeButton('party')
  homeButton('wish')
  check($('homeTop').textContent.includes('Happy birthday!'), 'party wish')
  homeButton('done')
  $('panel').close()
}
