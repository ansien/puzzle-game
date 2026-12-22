import { names } from './collectibles.js'
import { catalog, roomsPerChapter } from './catalog.js'
import { fitToArea, furnish, placeDisplayItem } from './placement.js'
const edition = 8
function createRun(level, random = Math.random) {
  const room = level - 1,
    chapter = Math.floor(room / roomsPerChapter),
    spec = catalog[room]
  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      let j = Math.floor(random() * (i + 1))
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  }
  const order = spec.items.slice(0, 2).concat(shuffle(spec.items.slice(2)))
  const totals = {},
    pieces = []
  let id = 0
  order.forEach((k, i) => {
    totals[k] =
      Math.max(6, Math.ceil(65 / order.length)) + Math.floor(chapter / 2) + Math.floor(random() * 3)
    for (let v = 0; v < totals[k]; v++)
      pieces.push({ id: id++, k, v: (v + chapter) % 8, depth: i + random() * 4 })
  })
  pieces.sort((a, b) => b.depth - a.depth)
  return {
    edition,
    level,
    room,
    chapter,
    totals,
    pieces,
    goals: order.slice(0, 2),
    queue: order.slice(2),
    tray: [],
    counts: Array(names.length).fill(0),
    time: 0,
  }
}
function deal(level, random = Math.random, area) {
  const run = createRun(level, random)
  fitToArea(catalog[run.room], run, area, random)
  return run
}
function upgradeDeal(run, history = []) {
  if (!run || ![3, 4, 5, 6, 7].includes(run.edition)) return run
  let seed = run.level
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const snapshots = [...history, run]
  const spec = catalog[run.room]
  // Keep the existing layout unless the older watering cans need repacking.
  if (run.edition === 7 || (run.edition === 6 && !spec.items.includes(names.indexOf('Cans')))) {
    const id = placeDisplayItem(spec, run.pieces)
    if (id != null) for (const state of history) placeDisplayItem(spec, state.pieces, id)
    for (const state of snapshots) state.edition = edition
    return run
  }
  const byId = new Map()
  for (const state of snapshots) {
    for (const p of state.pieces.concat(state.tray)) byId.set(p.id, p)
  }
  // Lay out all restorable items once so Undo keeps the same room.
  const pieces = [...byId.values()].sort((a, b) => a.id - b.id)
  furnish(spec, pieces, random)
  const order = new Map(pieces.map((p, i) => [p.id, i]))
  for (const state of snapshots) {
    for (const p of state.pieces.concat(state.tray)) {
      const { position, a, size } = byId.get(p.id)
      Object.assign(p, { position, a, size })
    }
    state.pieces.sort((a, b) => order.get(a.id) - order.get(b.id))
    state.edition = edition
  }
  return run
}
function hintPiece(s) {
  let best,
    remaining = Infinity
  // Scan backwards to preserve the existing board order on equal progress.
  for (let i = s.pieces.length - 1; i >= 0; i--) {
    const p = s.pieces[i],
      k = p.k
    if (!s.goals.includes(k)) continue
    const left = s.totals[k] - s.counts[k]
    if (
      left > 0 &&
      (!best || left < remaining || (left === remaining && s.counts[k] > s.counts[best.k]))
    ) {
      best = p
      remaining = left
    }
  }
  return best
}
function move(s, id) {
  const i = s.pieces.findIndex((o) => o.id === id)
  if (i < 0) return
  const p = s.pieces.splice(i, 1)[0],
    idx = s.goals.indexOf(p.k)
  if (idx === -1) s.tray.push(p)
  else {
    s.counts[p.k]++
    while (s.goals[idx] != null && s.counts[s.goals[idx]] === s.totals[s.goals[idx]]) {
      const next = s.queue.shift() ?? null
      s.goals[idx] = next
      if (next !== null)
        s.tray = s.tray.filter((o) => {
          if (o.k !== next) return true
          s.counts[next]++
          return false
        })
    }
  }
}
function rating(seconds) {
  return seconds <= 300 ? 3 : seconds <= 420 ? 2 : 1
}
function timeText(seconds) {
  return [Math.floor(seconds / 60), Math.floor(seconds % 60)]
    .map((n) => String(n).padStart(2, '0'))
    .join(':')
}

export { edition, createRun, deal, upgradeDeal, move, hintPiece, rating, timeText }
