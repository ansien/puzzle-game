import { $ } from '../src/ui/dom.js'
import { storeKey } from '../src/game/progress.js'
import { names } from '../src/game/collectibles.js'

export async function checkFeedback(app, check) {
  const { game, start, draw, back } = app
  const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
  const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches
  game.data.best = {}
  start(1)
  const stored = game.run.pieces
    .filter((p) => p.cover == null && !game.run.goals.includes(p.k) && p.k !== game.run.ending)
    .slice(0, 5)
  for (const p of stored.slice(0, 4)) $('p' + p.id).click()
  await pause(450)
  check($('slot4').classList.contains('last-space'), 'last slot warning')
  const icon = $('slot0').querySelector('canvas')
  check(icon.width >= 48 && getComputedStyle(icon).imageRendering === 'pixelated', 'pixel tray icon')
  $('p' + stored[4].id).click()
  await pause(500)
  check(game.modal === 'full' && !$('game').inert, 'tray full after landing')
  back()
  check(game.run.tray.length === 4 && game.modal === '', 'undo full tray')
  // Put the last matching item on the floor and two future matches in
  // the tray. Exercise the real input, storage, rendering and Undo paths.
  start(1)
  const run = game.run
  // This fixture isolates the HUD cascade from pile dependencies.
  for (const p of run.pieces) delete p.cover
  const [first, other] = run.goals,
    next = run.queue[0]
  const last = run.pieces.find((p) => p.k === first)
  run.tray = run.pieces.filter((p) => p.k === next).slice(0, 2)
  run.pieces = run.pieces.filter((p) => !run.tray.includes(p) && (p.k !== first || p === last))
  run.counts[first] = run.totals[first] - 1
  draw()
  const tap = () => $('p' + last.id).click()
  tap()
  check(run.counts[next] === 2 && !run.tray.length, 'cascade commits immediately')
  check(JSON.parse(localStorage.getItem(storeKey)).run.counts[next] === 2, 'cascade saved on tap')
  if (motion) {
    check(
      $('target0').textContent.includes(names[first]) && $('slot0').firstChild,
      'keep original goal until landing',
    )
    check(document.querySelector('.fly'), 'item in flight')
  }
  back()
  await pause(500)
  check(game.run.tray.length === 2 && $('slot1').firstChild, 'undo cancels pending cascade')
  tap()
  await pause(1150)
  check(
    $('target0').textContent.includes(names[next]) && $('target0').textContent.includes('2 /'),
    'cascade arrivals',
  )
  check(!$('slots').querySelector('canvas'), 'cascade empties slots')
  check(!document.querySelector('.fly'), 'cascade flight cleanup')
  back()
  tap()
  const rapid = game.run.pieces.find((p) => p.k === next)
  $('p' + rapid.id).click()
  await pause(550)
  check(game.run.counts[next] === 3, 'rapid tap on replacement goal commits once')
  check(
    game.run.totals[next] === 3 ? game.run.goals[0] !== next : $('target0').textContent.includes('3 /'),
    'rapid tap advances short goals and updates longer ones',
  )
  const final = game.run.pieces.find((p) => p.k === other)
  const letter = game.run.pieces.find((p) => p.k === game.run.ending)
  Object.assign(game.run, { pieces: [final, letter], goals: [null, other], queue: [], tray: [] })
  game.run.counts[other] = game.run.totals[other] - 1
  draw()
  check(document.querySelectorAll('.story-mark').length === 1, 'one marked letter')
  const badge = document.querySelector('.story-mark').getBoundingClientRect()
  check(
    app.board.visibleItem(badge.left + badge.width / 2, badge.top + badge.height / 2) ===
      $('p' + letter.id),
    'star selects its story item',
  )
  $('p' + letter.id).click()
  check(game.run.pieces.length === 2 && !game.run.tray.length, 'letter waits outside tray')
  $('p' + final.id).click()
  check($('message').textContent.includes('Poppy’s letter'), 'personal story prompt')
  await pause(650)
  check(
    $('target1').querySelector('b').textContent === 'Letter' &&
      $('target1').textContent.includes('0 / 1'),
    'singular story goal replaces last card',
  )
  back()
  check(game.run.goals[1] === other, 'undo story reveal')
  $('p' + final.id).click()
  $('p' + letter.id).click()
  check(JSON.parse(localStorage.getItem(storeKey)).best[1], 'win saved before reveal')
  if (motion) {
    check(game.modal === 'finish', 'clean room reveal')
    await pause(1200)
    check(document.querySelector('.opening'), 'opening frame')
    document.querySelector('.skip-finale').click()
  }
  check(
    game.modal === 'won' && !$('space').inert && !$('game').classList.contains('admiring'),
    'win dialog',
  )
  check(document.querySelector('.story').textContent.includes('surprise birthday party'), 'story page')
  const reward = $('panel').querySelector('[data-cmd="furnish"]')
  check(
    reward?.dataset.reward === 'pouf' && reward.querySelector('canvas'),
    'first win shows furniture reward',
  )
  reward.click()
  check(
    $('homeDock').querySelector('[data-furniture="pouf"][aria-pressed="true"]'),
    'new reward ready to place',
  )
  $('homeTop').querySelector('[data-home="done"]').click()
  document.querySelector('[data-cmd="levels"]').click()
  document.querySelector('[data-cmd="story"]').click()
  check(document.querySelector('.story').textContent.includes('Pip'), 'read completed story')
  document.querySelector('[data-cmd="chapter"]').click()
  $('panel').querySelector('.close').click()
  check(game.modal === 'won', 'return to victory from story')
  $('panel').querySelector('[data-cmd="home"]').click()
  check(game.home && !$('panel').open, 'visit home from victory')
  $('homeTop').querySelector('[data-home="done"]').click()
  check(game.modal === 'won' && !$('pile').childElementCount, 'return to completed room')
  check(
    document.querySelectorAll('.stars span svg[shape-rendering="crispEdges"]').length === 3,
    'earned pixel stars',
  )
  check(
    document.querySelectorAll('#explore svg[shape-rendering="crispEdges"]').length === 2,
    'pixel arrows',
  )
}
