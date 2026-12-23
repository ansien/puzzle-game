import { roomWidth } from '../render/camera.js'
import { names } from './collectibles.js'
import { catalog, roomsPerChapter } from './catalog.js'
import { story } from './story.js'
import { settlePiles, height, fitToArea, furnish } from './placement.js'
import { buildPiles, difficulty, topOf, uncover } from './piles.js'
const edition = 10
export function itemBudget(level) {
  return Math.min(20 + level * 8, 85 + level)
}
function createRun(level, random = Math.random) {
  for (let trial = 0; trial < 20; trial++) {
    const run = candidateRun(level, random, trial)
    if (run) return run
  }
  throw Error('No stable opening for ' + catalog[level - 1].title)
}
function candidateRun(level, random, trial) {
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
  // Keep the room's signature six on every visit. Rotate the supporting
  // cast while preserving the original number of objects across both wings.
  const { item, single } = story[room]
  const ending = item ? names.indexOf(item) : null
  const reserved = item ? (single ? 1 : 2) : 0
  // Teach one tray slot at a time. Leave old, unfinished rooms intact.
  const budget = itemBudget(level)
  const types = [7, 9, 10, 12, 13, 14, 15, 16][room] ?? Math.ceil(budget / 5.5) - Number(ending != null)
  const core = spec.items.slice(0, 6).filter((k) => k !== ending)
  const extras = shuffle(spec.items.slice(6).filter((k) => k !== ending))
  const selected = core.slice(2).concat(extras.slice(0, types - core.length))
  const order = core.slice(0, 2).concat(shuffle(selected))
  // A spherical opening item can roll away on every attempt. Try flatter
  // goals in that room if the first drops didn't leave a playable deal.
  if (trial >= 2) order.sort((a, b) => height({ k: a, v: 0 }) - height({ k: b, v: 0 }))
  // Choose low-profile covers first. A book can support a camera,
  // while a camera balanced on a balloon would roll off.
  const sorted = order.slice(2).sort((a, b) => height({ k: a, v: 0 }) - height({ k: b, v: 0 }))
  for (const [i, k] of shuffle(sorted.slice(0, 4)).slice(0, 2).entries()) {
    const index = order.indexOf(k)
    ;[order[i + 2], order[index]] = [k, order[i + 2]]
  }
  const totals = {},
    pieces = []
  let id = 0
  const { peak } = difficulty(level)
  // Reserve a loose match on each opening goal plus enough bases and
  // covers for the required tray peak. Mix short hunts into the queue.
  // Two small goals at the back make it possible to line up a triple clear.
  const short = types < 9 ? [] : [order.at(-3), order.at(-2), ...shuffle(order.slice(4, -5)).slice(0, 1)]
  const maxCount = level <= 3 ? 5 : 7
  const available = []
  let remaining = budget - reserved
  for (const [i, k] of order.entries()) {
    const minimum = i < 2 ? peak + 1 : i < 4 ? peak : 0
    const quick = short.indexOf(k)
    totals[k] = quick >= 0 ? 2 + quick : Math.max(level <= 3 ? 3 : 4, minimum)
    remaining -= totals[k]
    if (quick < 0 && totals[k] < maxCount) available.push(k)
  }
  while (remaining-- > 0) {
    const i = Math.floor(random() * available.length)
    if (++totals[available[i]] === maxCount) available.splice(i, 1)
  }
  if (ending != null) totals[ending] = reserved
  for (const k of ending == null ? order : [...order, ending]) {
    const variants = new Set([chapter % 8])
    if (k === order[0]) variants.add(room % 8)
    for (const v of shuffle([0, 1, 2, 3, 4, 5, 6, 7])) variants.add(v)
    for (const v of [...variants].slice(0, totals[k])) pieces.push({ id: id++, k, v })
  }
  const run = {
    edition,
    level,
    room,
    chapter,
    ending,
    totals,
    pieces,
    goals: order.slice(0, 2),
    queue: order.slice(2),
    tray: [],
    counts: Array(names.length).fill(0),
    time: 0,
  }
  buildPiles(run, order, shuffle, random, trial > 0)
  if (!settlePiles(pieces, random)) return
  if (!solve(run, peak) || solve(run, peak - 1)) return
  return run
}
function deal(level, random = Math.random, area) {
  const run = createRun(level, random)
  fitToArea(catalog[run.room], run, area, random)
  return run
}
function upgradeDeal(run, history = []) {
  if (!run || ![3, 4, 5, 6, 7, 8, 9].includes(run.edition)) return run
  let seed = run.level
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const snapshots = [...history, run]
  const spec = catalog[run.room]
  // Move settled piles intact onto the new surfaces. Undo snapshots share
  // a placement unless an old save records a relocated cover.
  if (run.edition >= 6) {
    let previous
    for (const state of snapshots) {
      if (!previous || previous.asideUsed !== state.asideUsed) {
        const bases = new Map()
        for (const p of state.pieces) {
          delete p.anchor
          if (p.pile != null && !p.layer) bases.set(p.pile, p.position)
        }
        for (const p of state.pieces) {
          const { u, v, z } = p.position
          const base = bases.get(p.pile) ?? p.position
          p.offset = [u - base.u, v - base.v, z - base.z, p.size]
        }
        state.area = { width: roomWidth, height: state.area?.height ?? 1460 }
        furnish(spec, state.pieces, random, state.area, false, state.goals[0])
      } else {
        const placed = new Map(previous.pieces.map((p) => [p.id, p]))
        for (const p of state.pieces) {
          const { position, size, a } = placed.get(p.id)
          Object.assign(p, { position, size, a })
          delete p.anchor
        }
        state.area = previous.area
      }
      state.edition = edition
      previous = state
    }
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
function copyRun(s) {
  return {
    ...s,
    pieces: s.pieces.map((p) => ({ ...p })),
    goals: s.goals.slice(),
    queue: s.queue.slice(),
    counts: s.counts.slice(),
    tray: s.tray.slice(),
  }
}
function move(s, id) {
  const i = s.pieces.findIndex((o) => o.id === id)
  if (i < 0 || s.pieces[i].cover != null || waitingForFinale(s, s.pieces[i])) return
  uncover(s.pieces, id)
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
    if (s.ending != null && s.goals.every((k) => k == null) && s.pieces.length) s.goals[idx] = s.ending
  }
}
function waitingForFinale(s, p) {
  return s.ending === p.k && !s.goals.includes(p.k)
}
// Until a goal changes, storing anything outside its dependencies can
// only use extra space. Branch on which card completes first, rather
// than enumerating every permutation of equivalent taps.
function solve(s, limit) {
  if (s.tray.length > limit) return null
  const byId = new Map(s.pieces.map((p) => [p.id, p]))
  function required(k) {
    const ids = new Set()
    function add(p) {
      if (ids.has(p.id)) return
      if (p.cover != null) add(byId.get(p.cover))
      ids.add(p.id)
    }
    for (const p of s.pieces) if (p.k === k) add(p)
    const chain = [...ids].map((id) => byId.get(id))
    const stored = chain.filter((p) => !s.goals.includes(p.k))
    return { chain, cost: stored.length, later: stored.filter((p) => p.k !== s.queue[0]).length }
  }
  if (!s.pieces.length) return s.tray.length ? null : []
  const choices = s.goals
    .filter((k) => k != null)
    .map(required)
    .sort((a, b) => a.cost - b.cost || a.later - b.later)
  for (const { chain, cost } of choices) {
    if (!chain.length || s.tray.length + cost > limit) continue
    const next = copyRun(s)
    const path = []
    for (const p of chain) {
      move(next, p.id)
      path.push(p.id)
      if (next.goals.some((k, i) => k !== s.goals[i])) break
    }
    const rest = solve(next, limit)
    if (rest) return path.concat(rest)
  }
  return null
}
// A dead end may be several matches past the tray move that caused it.
export function recoverySteps(history, capacity) {
  for (let i = history.length - 1; i >= 0; i--) {
    if (solve(JSON.parse(history[i]), capacity - 1)) return history.length - i
  }
  return 0
}
function hintTarget(s, capacity = 7) {
  // Rank goals before checking visibility. Prefer an exposed match on ties.
  const remaining = (k) => s.totals[k] - s.counts[k]
  const targets = s.pieces
    .filter((p) => s.goals.includes(p.k) && remaining(p.k) > 0)
    .reverse()
    .sort(
      (a, b) =>
        remaining(a.k) - remaining(b.k) ||
        s.counts[b.k] - s.counts[a.k] ||
        Number(a.cover != null) - Number(b.cover != null),
    )
  const tried = new Set()
  for (const target of targets) {
    const piece = topOf(target, s.pieces)
    if (s.goals.includes(piece.k)) return { piece, target }
    if (!s.queue || s.tray.length >= capacity - 1 || tried.has(piece.id)) continue
    tried.add(piece.id)
    // Only spend tray space if the room can still be finished.
    const next = copyRun(s)
    move(next, piece.id)
    if (solve(next, capacity - 1)) return { piece, target }
  }
}
function hintPiece(s, capacity) {
  return hintTarget(s, capacity)?.piece
}
function rating(seconds) {
  return seconds <= 300 ? 3 : seconds <= 420 ? 2 : 1
}
function timeText(seconds) {
  return [Math.floor(seconds / 60), Math.floor(seconds % 60)]
    .map((n) => String(n).padStart(2, '0'))
    .join(':')
}

export {
  edition,
  createRun,
  deal,
  upgradeDeal,
  move,
  solve,
  hintTarget,
  hintPiece,
  rating,
  timeText,
  waitingForFinale,
}
