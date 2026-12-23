import { $ } from '../src/ui/dom.js'
import { storeKey } from '../src/game/progress.js'
import { special, recipes } from '../src/game/keepsakes.js'
import { solve, move } from '../src/game/rules.js'

export async function checkParty(app, check) {
  const { game, start, draw, back } = app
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
    cmd('home')
    cmd('place')
    cmd('paper')
    check(read().house.slots.some(Boolean) && $('house').width > 100, 'house saves and renders')
    cmd('pause')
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
  cmd('party')
  cmd('wish')
  check($('heading').textContent === 'Happy birthday!', 'party wish')
  $('panel').close()
}
