import { $, say, action } from './ui/dom.js'
import { ico } from './ui/icons.js'
import { renderHud, fly } from './ui/hud.js'
import { createDialogs } from './ui/dialogs.js'
import { createBoard } from './ui/board.js'
import { bindGestures } from './ui/gestures.js'
import { names } from './game/collectibles.js'
import { createRun, move, hintPiece, timeText } from './game/rules.js'
import { capacity as trayCapacity, loadProgress, saveProgress, nextLevel } from './game/progress.js'

export function createGame(renderRoom) {
  const data = loadProgress()
  const game = {
    data,
    run: null,
    started: false,
    tick: performance.now(),
    modal: '',
    panelPress: false,
    glint: null,
  }
  let undo = [],
    hintCount = 3
  const capacity = () => trayCapacity(data.best)
  const cancelGesture = () => gestures.cancelGesture()
  const board = createBoard(data, save, renderRoom, cancelGesture)
  const dialogs = createDialogs(game, board, { save, capacity, cancelGesture })
  const { panel, closePanel, pause, full, win } = dialogs
  const { chime, audioLabels, settings, resetAudio, toggleAudio, changeSong, setupAudio } = dialogs.audio
  const gestures = bindGestures(game, board, { rememberMove, save, chime, collect })
  function save() {
    saveProgress(data, game.run, undo, hintCount, board.view)
  }
  function hud() {
    renderHud(game.run, capacity(), undo, hintCount)
    audioLabels()
  }
  function draw() {
    hud()
    board.draw(game.run)
  }
  function start(level, resume = false) {
    closePanel()
    game.started = false
    game.tick = performance.now()
    if (!resume) board.reset()
    if (resume) {
      game.run = data.run
      undo = data.undo || []
      hintCount = data.hintCount ?? 3
    } else {
      // The goal cards and tray must be measured before placing the pieces.
      game.run = createRun(level)
      undo = []
      hintCount = 3
    }

    draw()
    save()
    say(
      game.run.level === 1 && !resume
        ? 'Tap notebooks and photos'
        : game.run.level === 2
          ? 'Pinch to zoom. Drag to look around.'
          : game.run.level === 3
            ? 'Six tray slots available'
            : '',
      game.run.level === 1 ? 0 : 3000,
    )
    if (game.run.tray.length >= capacity()) full()
  }
  function rememberMove() {
    undo.push(JSON.stringify(game.run))
    if (undo.length > 16) undo.shift()
  }
  function collect(el) {
    if (game.modal || !el || !el.isConnected) return
    const id = +el.dataset.id,
      p = game.run.pieces.find((o) => o.id === id)
    if (!p) return
    game.started = true
    say('')
    game.glint?.classList.remove('glow')
    const idx = game.run.goals.indexOf(p.k)
    rememberMove()
    fly(game.run, el, idx >= 0 ? $('target' + idx) : $('slot' + game.run.tray.length))
    move(game.run, id)
    el.remove()
    board.renderer.render(id)
    if (idx < 0) {
      chime(210)
      say('Saved until ' + names[p.k].toLowerCase() + ' appear', 1600)
    } else {
      chime(470 + 50 * game.run.counts[p.k])
      if (game.run.goals[idx] !== p.k) {
        setTimeout(() => chime(950), 120)
        say('Category cleared!', 1050)
      }
    }
    hud()
    save()
    if (!game.run.pieces.length) win()
    else if (game.run.tray.length >= capacity()) full()
  }
  function back() {
    if (!undo.length) {
      say('Nothing to undo yet')
      return
    }
    closePanel()
    const time = game.run.time
    game.run = JSON.parse(undo.pop())
    game.run.time = time
    draw()
    save()
    say('Move undone', 1100)
    chime(360)
  }
  function highlightMatch() {
    const p = hintPiece(game.run)
    if (!p) return false
    game.glint?.classList.remove('glow')
    game.glint = $('p' + p.id)
    if (board.scale > 1) {
      const r = game.glint.getBoundingClientRect()
      board.pan(innerWidth / 2 - r.left - r.width / 2, innerHeight / 2 - r.top - r.height / 2)
    }
    game.glint.classList.add('glow')
    say('Tap the glowing item')
    return true
  }
  function hint() {
    if (!hintCount) {
      panel(
        'rescue',
        'Need a hand?',
        '<p>Highlight one match for 15 extra seconds on your timer.</p>' +
          action('Reveal a match · +15s', 'rescue') +
          action('Keep looking', 'resume', true),
      )
      return
    }
    if (highlightMatch()) {
      hintCount--
      game.started = true
      hud()
      save()
      chime(830)
    }
  }
  const commands = {
    settings,
    resetAudio,
    music: () => toggleAudio('music'),
    sound: () => toggleAudio('sound'),
    track: changeSong,
    rescue: () => {
      game.run.time += 15
      game.started = true
      closePanel()
      highlightMatch()
      save()
    },
    resume: closePanel,
    undo: back,
    ...dialogs.commands,
    restart: () => start(game.run.level),
    next: () => start(game.run.level + 1),
  }
  // A touch that opens a dialog on pointerup can send its synthesized click
  // to the newly exposed button. Only accept presses begun in the dialog.

  $('panel').onpointerdown = () => {
    game.panelPress = true
  }
  $('panel').onpointercancel = () => {
    game.panelPress = false
  }
  $('panel').onclick = (e) => {
    if (e.detail && !game.panelPress) return
    game.panelPress = false
    const c = e.target.closest('button')?.dataset.cmd
    if (c?.startsWith('go')) start(+c.slice(2))
    else commands[c]?.()
  }
  $('panel').oncancel = (e) => {
    e.preventDefault()
    $('panel').querySelector('.close')?.click()
  }
  $('pause').innerHTML = ico('pause')
  $('pause').onclick = pause
  $('undo').innerHTML = ico('undo')
  $('undo').onclick = back
  $('level').onclick = commands.levels
  $('hint').onclick = hint
  setupAudio()
  $('slots').onclick = (e) => {
    if (e.target.closest('.extra')) say('Clear levels 2 and 4 to unlock slots')
  }
  window.addEventListener('pagehide', save)
  window.onresize = board.layout
  window.onkeydown = (e) => {
    if (e.key === 'Escape' && !game.modal) {
      e.preventDefault()
      pause()
    }
  }
  document.onvisibilitychange = () => {
    if (document.hidden) {
      save()
      if (!game.modal && game.started) pause()
    }
    game.tick = performance.now()
  }
  setInterval(() => {
    let now = performance.now()
    if (game.started && !game.modal && !document.hidden) {
      let t = game.run.time
      game.run.time += (now - game.tick) / 1000
      if (Math.floor(t) !== Math.floor(game.run.time))
        $('timer').innerHTML = ico('timer') + timeText(game.run.time)
    }
    game.tick = now
  }, 200)

  start(data.run?.level ?? nextLevel(data.best), !!data.run)
  return {
    game,
    board,
    gestures,
    start,
    draw,
    back,
    get undo() {
      return undo
    },
  }
}
