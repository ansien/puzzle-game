import { move } from './rules.js'

export const charge = 7
export function completed(run) {
  return Object.keys(run.totals).filter((k) => run.counts[k] === run.totals[k]).length
}
export function ready(run) {
  return run.charged || run.pieces.length <= 12
}
export function match(run) {
  return run.pieces.find((p) => p.cover == null && p.k !== run.ending && run.goals.includes(p.k))
}
// A streak is measured in moves, never seconds. Bank a charge through tray moves.
export function collectMove(run, p, below, capacity) {
  const prior = completed(run),
    stored = run.tray.length,
    labels = []
  const correct = run.goals.includes(p.k)
  move(run, p.id)
  const clears = completed(run) - prior
  if (below.length === 2 && below[0].k === below[1].k) labels.push('Double discovery!')
  if (stored >= capacity - 1 && !run.tray.length) labels.push('Perfect clear!')
  if (clears > 1) labels.push(clears === 3 ? 'Triple tidy!' : 'Chain reaction ×' + clears)
  if (!run.charged) {
    run.streak = correct ? (run.streak || 0) + 1 : 0
    if (run.streak >= charge) {
      run.charged = true
      labels.push('Tidy frenzy!')
    }
  }
  return labels
}
// Use ordinary moves so cascades, changed goals and newly exposed matches
// work the same during a sweep. Never spend a tray slot or take a story prop.
export function sweep(run) {
  const result = []
  if (!ready(run)) return result
  const limit = run.pieces.length <= 12 ? 12 : 5
  while (result.length < limit) {
    const p = match(run)
    if (!p) break
    result.push(p)
    move(run, p.id)
  }
  if (result.length) {
    run.charged = false
    run.streak = 0
  }
  return result
}
