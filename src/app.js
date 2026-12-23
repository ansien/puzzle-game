import { $, say, action } from './ui/dom.js'
import { ico } from './ui/icons.js'
import { reduced } from './ui/motion.js'
import { createFeedback } from './ui/feedback.js'
import { renderHud } from './ui/hud.js'
import { createDialogs } from './ui/dialogs.js'
import { createBoard } from './ui/board.js'
import { bindGestures, settle } from './ui/gestures.js'
import { topOf } from './game/piles.js'
import { catalog } from './game/catalog.js'
import { names } from './game/collectibles.js'
import { itemLabel, storyPrompt } from './game/story.js'
import { createRun, hintTarget, timeText, waitingForFinale, recoverySteps } from './game/rules.js'
import { collectMove, ready, sweep } from './game/sweep.js'
import { special } from './game/keepsakes.js'
import { celebrateMove, spiral, sweepMeter } from './ui/sweep.js'
import {
  capacity as trayCapacity,
  loadProgress,
  saveProgress,
  storeKey,
  nextLevel,
  shouldResume,
} from './game/progress.js'

export function createGame(renderRoom) {
  const data = loadProgress()
  const systemDark = matchMedia('(prefers-color-scheme: dark)')
  function applyTheme() {
    const dark = typeof data.darkMode === 'boolean' ? data.darkMode : systemDark.matches
    const changed = document.documentElement.classList.contains('dark') !== dark
    document.documentElement.classList.toggle('dark', dark)
    $('theme').innerHTML = ico(dark ? 'sun' : 'moon')
    $('theme').title = dark ? 'Switch to light mode' : 'Switch to dark mode'
    $('theme').setAttribute('aria-pressed', String(dark))
    document.querySelector('meta[name="theme-color"]').content = dark ? '#19192e' : '#ffedc5'
    const toggle = document.querySelector('[data-cmd="darkMode"]')
    if (toggle) {
      toggle.textContent = 'Dark mode · ' + (dark ? 'On' : 'Off')
      toggle.setAttribute('aria-pressed', String(dark))
    }
    if (changed && game.run) {
      feedback.endReturn()
      board.layout()
      if (!game.home) dialogs.finale.capture()
    }
  }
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
  // A skipped room can require slots the player hasn't permanently earned.
  const capacity = () =>
    Math.max(trayCapacity(data.best), game.run?.level > 4 ? 7 : game.run?.level > 2 ? 6 : 5)
  const cancelGesture = () => gestures.cancelGesture()
  const board = createBoard(data, save, renderRoom, cancelGesture)
  const recoverable = () => recoverySteps(undo, capacity())
  const dialogs = createDialogs(game, board, {
    save,
    capacity,
    cancelGesture,
    recoverable,
    resetFeedback: () => {
      feedback.reset()
      hud()
    },
  })
  const { panel, closePanel, pause, full, win } = dialogs
  const { chime, audioLabels, settings, resetAudio, toggleAudio, changeSong, setupAudio } = dialogs.audio
  const { cues } = dialogs.audio
  const feedback = createFeedback(game, cues, hud)
  const gestures = bindGestures(game, board, { collect, cues, sync: feedback.sync })
  let resetting = false
  function save() {
    // Both visibilitychange and pagehide can save the old game during reload.
    if (resetting) return
    saveProgress(data, game.run, undo, hintCount, board.view)
  }
  function hud() {
    sweepMeter(game.run)
    renderHud(feedback.display(game.run), capacity(), undo, hintCount)
    audioLabels()
  }
  function draw(returnPiece) {
    hud()
    board.draw(game.run, reduced() ? null : returnPiece)
  }
  function start(level, resume = false) {
    feedback.reset()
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
    dialogs.finale.capture()
    save()
    say(
      game.run.level === 1 && !resume
        ? 'Tap ' + game.run.goals.map((k) => names[k].toLowerCase()).join(' or ') + '.'
        : game.run.level === 2
          ? 'Clear a goal to bring up Next.'
          : game.run.level === 3
            ? 'Keep one tray slot free.'
            : special(game.run.level)
              ? 'Party task · ' + special(game.run.level)[0]
              : '',
      game.run.level === 1 ? 0 : 3000,
    )
    if (game.run.tray.length >= capacity()) full()
  }
  function rememberMove(snapshot = JSON.stringify(game.run)) {
    undo.push(snapshot)
    if (undo.length > 16) undo.shift()
  }
  function collect(el, removed = false) {
    if (game.modal || !el || !el.isConnected) return
    const id = +el.dataset.id,
      p = game.run.pieces.find((o) => o.id === id)
    if (!p) return
    feedback.endReturn()
    board.finishFall()
    if (p.cover != null) {
      const cover = topOf(p, game.run.pieces)
      const node = $('p' + cover.id)
      node.classList.add('blocking')
      setTimeout(() => node.classList.remove('blocking'), 950)
      say('Remove ' + names[cover.k].toLowerCase() + ' first', 1500)
      return
    }
    if (waitingForFinale(game.run, p)) {
      say('Save the starred ' + itemLabel(game.run, p.k).toLowerCase() + ' for last.')
      return
    }
    const below = game.run.pieces.filter((q) => q.cover === id)
    game.started = true
    say('')
    game.glint?.classList.remove('glow')
    const from = el.getBoundingClientRect()
    cues.pickup(p)
    const destination = feedback.before(p)
    rememberMove()
    const awards = collectMove(game.run, p, below, capacity())
    el.remove()
    if (!removed) board.renderer.render(id)
    if (game.run.counts[p.k] === game.run.totals[p.k]) board.restoreRoom()
    for (const q of below) settle(q)
    if (below.length) board.release(below)
    if (destination.idx < 0) say('Saved until ' + names[p.k].toLowerCase() + ' appear', 1600)
    const duration = feedback.collect(p, from, destination)
    celebrateMove(awards, cues)
    if (board.showSecret())
      say(special(game.run.level) ? 'Party task! Find the gold star.' : 'Tap the glowing chest!', 3400)
    if (game.run.ending != null && p.k !== game.run.ending && game.run.goals.includes(game.run.ending)) {
      say(storyPrompt(game.run), 4200)
      board.reveal($('p' + game.run.pieces[0].id))
    }
    $('undo').style.opacity = '1'
    save()
    if (!game.run.pieces.length) win()
    else if (game.run.tray.length >= capacity()) {
      if (!duration) return full()
      // Stop play and the clock immediately, then let the final slot land.
      game.modal = 'filling'
      $('game').inert = true
      setTimeout(() => {
        $('game').inert = false
        if (game.modal === 'filling') full()
      }, duration + 100)
    }
  }
  $('sweep').onclick = () => {
    const run = game.run
    if (game.modal) return
    if (!ready(run)) return say('Match seven in a row to charge a sweep.')
    cancelGesture()
    feedback.sync()
    board.finishFall()
    const previous = JSON.stringify(run)
    const items = sweep(run)
    if (!items.length) return say('Uncover a match first. The bulb can help.')
    rememberMove(previous)
    game.started = true
    spiral(items)
    draw()
    celebrateMove(['Magic sweep ×' + items.length + '!'], cues)
    if (run.ending != null && run.goals.includes(run.ending)) {
      say(storyPrompt(run), 4200)
      board.reveal($('p' + run.pieces[0].id))
    }
    save()
    if (!run.pieces.length) win()
  }
  function back() {
    cancelGesture()
    if (!undo.length) {
      say('Nothing to undo yet')
      return
    }
    closePanel()
    const time = game.run.time
    const previous = JSON.parse(undo.pop())
    const source = feedback.undoSource(previous)
    feedback.reset()
    game.run = previous
    game.run.time = time
    draw(source?.piece)
    if (source) board.reveal($('p' + source.piece.id))
    save()
    feedback.restore(source)
    say('Move undone', 1100)
    chime(360)
  }
  function recover() {
    const steps = recoverable()
    if (!steps) return
    undo.splice(undo.length - steps + 1)
    back()
    say('Back to a solvable position.')
  }
  function highlightMatch(suggestion) {
    cancelGesture()
    const { piece: p, target } = suggestion
    game.glint?.classList.remove('glow')
    game.glint = $('p' + p.id)
    board.reveal(game.glint)
    game.glint.classList.add('glow')
    say(
      p === target
        ? 'Tap the glowing item'
        : 'Remove ' + names[p.k].toLowerCase() + ' to reach ' + names[target.k].toLowerCase(),
    )
  }
  function hint() {
    const suggestion = hintTarget(game.run, capacity())
    if (!suggestion) {
      const steps = recoverable()
      panel(
        'blocked',
        'Need more space?',
        '<p>No safe move left. Your hints are untouched.</p>' +
          (steps
            ? action('Undo ' + steps + (steps === 1 ? ' move' : ' moves'), 'recover')
            : action('Try a new layout', 'restart')) +
          action('Keep looking', 'resume', true),
      )
      return
    }
    if (!hintCount) {
      panel(
        'rescue',
        'Need a hand?',
        '<p>Show a safe move for 15 extra seconds on your timer.</p>' +
          action('Show a move · +15s', 'rescue') +
          action('Keep looking', 'resume', true),
      )
      return
    }
    highlightMatch(suggestion)
    hintCount--
    game.started = true
    hud()
    save()
    chime(830)
  }
  const commands = {
    recover,
    settings() {
      settings()
      applyTheme()
    },
    darkMode() {
      data.darkMode = !document.documentElement.classList.contains('dark')
      applyTheme()
      save()
    },
    resetAudio,
    resetSave() {
      panel(
        'resetSave',
        'Reset save?',
        '<p>This permanently deletes your current game, all progress, collections and settings on this device. You’ll start again at level 1.</p>' +
          action('Cancel', 'settings') +
          action('Delete save', 'confirmReset'),
        'settings',
      )
      $('panel').querySelector('[data-cmd="settings"].action').focus()
    },
    confirmReset() {
      try {
        localStorage.removeItem(storeKey)
      } catch {
        panel(
          'resetFailed',
          'Couldn’t reset save',
          '<p>Check your browser’s storage permissions and try again.</p>' + action('Back', 'settings'),
          'settings',
        )
        return
      }
      resetting = true
      location.reload()
    },
    music: () => toggleAudio('music'),
    sound: () => toggleAudio('sound'),
    track: changeSong,
    rescue: () => {
      game.run.time += 15
      game.started = true
      closePanel()
      highlightMatch(hintTarget(game.run, capacity()))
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
    const button = e.target.closest('button')
    const c = button?.dataset.cmd
    if (c?.startsWith('go')) start(+c.slice(2))
    else if (c) commands[c]?.(button)
  }
  $('panel').oncancel = (e) => {
    e.preventDefault()
    $('panel').querySelector('.close')?.click()
  }
  $('lookLeft').innerHTML = ico('left')
  $('lookRight').innerHTML = ico('right')
  $('pause').innerHTML = ico('pause')
  $('pause').onclick = pause
  $('theme').onclick = commands.darkMode
  applyTheme()
  systemDark.addEventListener('change', applyTheme)
  $('undo').innerHTML = ico('undo')
  $('undo').onclick = back
  $('level').onclick = commands.levels
  $('hint').onclick = hint
  setupAudio()
  $('slots').onclick = (e) => {
    if (e.target.closest('.extra')) say('Clear levels 2 and 4 to unlock slots')
  }
  window.addEventListener('pagehide', save)
  window.onresize = () => {
    feedback.endReturn()
    board.layout()
  }
  window.onkeydown = (e) => {
    if (game.home && e.key === 'Escape') {
      e.preventDefault()
      game.home.exit()
      return
    }
    if (
      (!game.modal || game.home) &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      ['ArrowLeft', 'ArrowRight'].includes(e.key)
    ) {
      e.preventDefault()
      board.page(e.key === 'ArrowLeft' ? -1 : 1)
      return
    }
    if (
      !game.modal &&
      e.shiftKey &&
      !e.ctrlKey &&
      !e.altKey &&
      !e.metaKey &&
      e.key.toLowerCase() === 'n'
    ) {
      e.preventDefault()
      if (e.repeat) return
      cancelGesture()
      start((game.run.level % catalog.length) + 1)
      return
    }
    if (e.key === 'Escape' && game.modal === 'finish') {
      dialogs.finale.skip()
      return
    }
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
      if (catalog[game.run.room].layout === 'records') dialogs.audio.accompany(game.run)
      let t = game.run.time
      game.run.time += (now - game.tick) / 1000
      if (Math.floor(t) !== Math.floor(game.run.time))
        $('timer').innerHTML = ico('timer') + timeText(game.run.time)
    }
    game.tick = now
  }, 200)

  start(data.run?.level ?? nextLevel(data.best), shouldResume(data))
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
