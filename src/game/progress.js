import { levels } from './catalog.js'
import { names } from './collectibles.js'
import { edition, upgradeDeal, itemBudget } from './rules.js'
import { restoreHouse } from './keepsakes.js'

export const storeKey = 'pocket-tidy-v2'
export const capacity = (best) => (best[4] ? 7 : best[2] ? 6 : 5)

function validLevel(level) {
  return Number.isInteger(level) && level >= 1 && level <= levels
}

function validBoard(board) {
  if (
    !validLevel(board?.level) ||
    board.room !== board.level - 1 ||
    !Number.isFinite(board.time) ||
    board.time < 0
  )
    return false
  const category = (k) => Number.isInteger(k) && k >= 0 && k < names.length
  if (
    !Array.isArray(board.goals) ||
    board.goals.length !== 2 ||
    !board.goals.every((k) => k === null || category(k)) ||
    !Array.isArray(board.queue) ||
    !board.queue.every(category) ||
    !Array.isArray(board.counts) ||
    !board.totals ||
    !Array.isArray(board.tray) ||
    !Array.isArray(board.pieces) ||
    !board.pieces.length
  )
    return false
  const ids = new Map(board.pieces.map((p) => [p?.id, p]))
  if (ids.size !== board.pieces.length) return false
  for (const p of board.pieces) {
    if (
      p?.rotation &&
      (!Array.isArray(p.rotation) ||
        p.rotation.length !== 4 ||
        !p.rotation.every(Number.isFinite) ||
        Math.abs(Math.hypot(...p.rotation) - 1) > 0.001)
    )
      return false
    if (p?.cover == null) continue
    const above = ids.get(p.cover)
    if (!above || !Number.isInteger(p.layer) || above.layer !== p.layer + 1 || p.pile !== above.pile)
      return false
  }
  return board.pieces
    .concat(board.tray)
    .every(
      (p) => Number.isInteger(p?.id) && category(p.k) && Number.isInteger(p.v) && p.v >= 0 && p.v < 8,
    )
}

function validArea(area) {
  return (
    Number.isFinite(area?.width) && area.width > 0 && Number.isFinite(area.height) && area.height > 0
  )
}
function validPosition(piece) {
  const { position, size } = piece
  return [position?.u, position?.v, position?.z, size].every(Number.isFinite) && size > 0
}
function hasLayout(board) {
  // A damaged resize anchor can be reconstructed from the current placement.
  if (!validArea(board.area)) delete board.area
  for (const piece of board.pieces) {
    if (!validPosition(piece) || !Number.isFinite(piece.a)) return false
    if (piece.anchor && (!validArea(piece.anchor.area) || !validPosition(piece.anchor)))
      delete piece.anchor
  }
  return true
}

export function restoreProgress(raw) {
  let data = { best: {}, sound: true }
  try {
    const saved = JSON.parse(raw)
    if (saved && typeof saved === 'object' && !Array.isArray(saved)) data = { ...data, ...saved }
  } catch {
    /* A broken save should never prevent startup. */
  }
  data.best = Object.fromEntries(
    Object.entries(data.best ?? {}).filter(
      ([level, time]) => validLevel(+level) && Number.isFinite(time) && time > 0,
    ),
  )
  restoreHouse(data)
  const run = data.run
  const history = []
  if (validBoard(run)) {
    for (const entry of Array.isArray(data.undo) ? data.undo.slice(-4) : []) {
      try {
        const previous = JSON.parse(entry)
        if (validBoard(previous) && previous.level === run.level && previous.edition === run.edition)
          history.push(previous)
      } catch {
        /* Skip a damaged snapshot independently of the active game. */
      }
    }
    try {
      upgradeDeal(run, history)
      if (run.edition === edition && hasLayout(run)) {
        data.undo = history.filter(hasLayout).map((board) => JSON.stringify(board))
        if (!Number.isInteger(data.hintCount) || data.hintCount < 0 || data.hintCount > 3)
          data.hintCount = 3
        return data
      }
    } catch {
      /* Preserve progress if an old layout cannot be repacked. */
    }
  }
  data.run = null
  data.undo = []
  return data
}

// Refresh only untouched old openings, on the same level the player selected.
export function shouldResume({ run, undo }) {
  if (!run) return false
  const untouched = run.time === 0 && !undo.length && !run.tray.length && !run.counts.some(Boolean)
  return !(untouched && run.level <= 9 && run.pieces.length > itemBudget(run.level))
}

export function loadProgress() {
  try {
    return restoreProgress(localStorage.getItem(storeKey))
  } catch {
    return restoreProgress(null)
  }
}

export function saveProgress(data, run, undo, hintCount, view) {
  try {
    localStorage.setItem(
      storeKey,
      JSON.stringify({
        ...data,
        ...view,
        run: run.pieces.length ? run : null,
        undo: undo.slice(-4),
        hintCount,
      }),
    )
  } catch {
    /* Storage can be blocked or full. Keep the current game playable. */
  }
}

export function nextLevel(best) {
  let level = 1
  while (level < levels && best[level]) level++
  return level
}
