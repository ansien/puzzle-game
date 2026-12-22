import { $ } from './dom.js'
import { bounce, flight, reduced, sparkle } from './motion.js'

function goalIcon(index) {
  return $('target' + index).querySelector('canvas')
}

// The rules, save and Undo are committed on input. Only the visible counts
// and slots wait for arrivals. Concurrent flights can land independently.
export function createFeedback(game, cues, hud) {
  let view = null,
    changing = -1
  const timers = new Set()
  function later(ms, fn) {
    const id = setTimeout(() => {
      timers.delete(id)
      fn()
      if (!timers.size) view = null
    }, ms)
    timers.add(id)
  }
  let returnFlight
  function endReturn() {
    returnFlight?.remove()
    returnFlight = null
    document.querySelector('.return-surface')?.remove()
  }
  $('space').addEventListener('pointerdown', endReturn)
  $('space').addEventListener('wheel', endReturn, { passive: true })
  function clear() {
    endReturn()
    for (const id of timers) clearTimeout(id)
    timers.clear()
    view = null
    changing = -1
    for (const node of document.querySelectorAll('.fly,.twinkle')) node.remove()
  }
  function sync() {
    if (!view) return
    clear()
    hud()
  }
  function reset() {
    clear()
    cues.reset()
  }
  function before(p) {
    const s = game.run,
      idx = s.goals.indexOf(p.k)
    // A fast tap may already use the next card or a slot just freed by
    // a cascade. Settle the prior presentation before reusing its target.
    if (changing >= 0 && (idx < 0 || idx === changing || s.counts[p.k] + 1 === s.totals[p.k])) sync()
    view ??= {
      goals: s.goals.slice(),
      counts: s.counts.slice(),
      tray: s.tray.slice(),
      queue: s.queue.slice(),
    }
    return { idx, slot: s.tray.length }
  }
  function advance(idx) {
    // The final pair opens only once both regular goals have cleared.
    const next = view.queue.shift() ?? game.run.goals[idx]
    view.goals[idx] = next
    hud()
    const saved = view.tray.filter((p) => p?.k === next)
    if (!saved.length) {
      changing = -1
      return
    }
    saved.forEach((p, i) => {
      later(50 + 90 * i, () => {
        const slot = view.tray.indexOf(p)
        const source = $('slot' + slot)
        const icon = flight(
          p,
          source.getBoundingClientRect(),
          goalIcon(idx).getBoundingClientRect(),
          210,
        )
        view.tray[slot] = null
        hud()
        later(210, () => {
          icon?.remove()
          const done = ++view.counts[next] === game.run.totals[next]
          if (i === saved.length - 1) view.tray = view.tray.filter(Boolean)
          hud()
          bounce($('target' + idx), done)
          cues.land(p, true, done, true)
          if (!done && i === saved.length - 1) changing = -1
          if (done) later(190, () => advance(idx))
        })
      })
    })
  }
  function collect(p, from, { idx, slot }) {
    const s = game.run,
      match = idx >= 0,
      complete = match && s.goals[idx] !== p.k
    if (reduced()) {
      clear()
      hud()
      cues.land(p, match, complete)
      return 0
    }
    const target = match ? goalIcon(idx) : $('slot' + slot)
    const duration = 235
    const icon = flight(p, from, target.getBoundingClientRect(), duration)
    if (complete) changing = idx
    // Reserve the slot immediately, but only display its contents on contact.
    if (!match) view.tray[slot] = null
    later(duration, () => {
      icon?.remove()
      if (match) view.counts[p.k]++
      else view.tray[slot] = p
      hud()
      cues.land(p, match, complete)
      if (match) {
        bounce($('target' + idx), complete)
        if (complete) later(190, () => advance(idx))
      } else {
        bounce($('slot' + slot))
        $('slots').animate([{ scale: '1' }, { scale: '.96 1.04' }, { scale: '1' }], { duration: 195 })
      }
    })
    return duration
  }
  function undoSource(previous) {
    sync()
    const s = game.run
    const piece = previous.pieces.find((p) => !s.pieces.some((q) => q.id === p.id))
    if (piece) {
      const idx = previous.goals.indexOf(piece.k)
      const node = idx < 0 ? $('slot' + previous.tray.length) : goalIcon(idx)
      return { piece, from: node.getBoundingClientRect() }
    }
    const moved = previous.pieces.find((p) => {
      const q = s.pieces.find((o) => o.id === p.id)
      return q && (q.position.u !== p.position.u || q.position.v !== p.position.v)
    })
    if (moved) return { piece: moved, from: $('p' + moved.id).getBoundingClientRect() }
  }
  function restore(source) {
    if (!source || reduced()) return
    const { piece, from } = source,
      node = $('p' + piece.id)
    returnFlight = flight(piece, from, node.getBoundingClientRect(), 220, true)
    later(220, () => {
      endReturn()
      if (node.isConnected) sparkle(node)
    })
  }
  return {
    before,
    sync,
    collect,
    undoSource,
    endReturn,
    restore,
    reset,
    display: (s) => (view ? { ...s, ...view } : s),
  }
}
