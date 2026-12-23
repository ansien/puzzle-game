const assert = require('node:assert/strict')
const { restoreProgress, nextLevel, capacity, shouldResume } = require('../src/game/progress.js')
const { deal, move, edition } = require('../src/game/rules.js')
const run = deal(1, () => 0.5)
assert(shouldResume({ run, undo: [] }))
const crowded = { ...run, pieces: Array(86) }
assert(!shouldResume({ run: crowded, undo: [] }))
assert(shouldResume({ run: { ...crowded, time: 1 }, undo: [] }))
assert(shouldResume({ run: crowded, undo: ['snapshot'] }))
const load = (changes) => restoreProgress(JSON.stringify({ run, best: { 1: 23, 2: 41 }, ...changes }))
assert.equal(restoreProgress('{').run, null)
assert.equal(load({ run: { edition: 7 } }).run, null)
assert.equal(load({ run: null }).best[1], 23)
assert.equal(nextLevel({ 1: 23, 3: 5 }), 2)
assert.equal(capacity(load().best), 6)
assert.equal(capacity({ 4: 10 }), 7)
const restored = load({ undo: ['bad', JSON.stringify(run)], hintCount: 0 })
assert.deepEqual(restored.run, run)
assert.equal(restored.hintCount, 0)
assert.equal(restored.undo.length, 1)
// A room saved before single pickups still has both of its original letters.
const { itemLabel, storyPrompt } = require('../src/game/story.js')
const oldStudy = structuredClone(run)
const letter = oldStudy.pieces.find((p) => p.k === oldStudy.ending)
oldStudy.goals = [letter.k, null]
oldStudy.queue = []
oldStudy.pieces = [letter, { ...letter, id: letter.id + 1 }]
oldStudy.totals[letter.k] = 2
const letters = load({ run: oldStudy }).run
assert.equal(itemLabel(letters, letter.k), 'Letters')
assert.match(storyPrompt(letters), /letters/)
move(letters, letter.id)
const last = load({ run: letters, undo: [JSON.stringify(oldStudy)] })
assert.equal(last.run.pieces.length, 1)
assert.equal(JSON.parse(last.undo[0]).pieces.length, 2)
move(last.run, last.run.pieces[0].id)
assert.deepEqual(last.run.goals, [null, null])
assert.equal(load({ run: { ...run, edition: 3 }, undo: ['bad'] }).run.edition, edition)

// A pre-fix Lilac Loft save had all ten real pairs away from the back cabinet.
const loft = deal(6, () => 0.5)
loft.edition = 7
for (const p of loft.pieces) {
  delete p.cover
  delete p.layer
  delete p.pile
}
const socks = loft.goals[0]
const originalCount = loft.totals[socks]
const pair = loft.pieces.find((p) => p.position.support === 'hero')
pair.position = { u: 850, v: 850, z: 0, support: 'floor', kind: 'floor' }
const others = loft.pieces.filter((p) => p.k === socks && p !== pair)
for (const p of others.slice(0, originalCount - 3)) move(loft, p.id)
const undo = [JSON.stringify(loft)]
move(loft, others[originalCount - 3].id)
const saved = load({ run: loft, undo })
const display = (state) => state.pieces.find((p) => p.position.support === 'hero')
assert.equal(display(saved.run).id, pair.id)
assert.deepEqual(display(JSON.parse(saved.undo[0])), display(saved.run))
assert.equal(saved.run.totals[socks], originalCount)
assert.equal(saved.run.counts[socks], originalCount - 2)
move(saved.run, pair.id)
const resumed = load({ run: saved.run }).run
assert.equal(resumed.counts[socks], originalCount - 1)
assert.equal(display(resumed), undefined)

const damaged = structuredClone(run)
damaged.pieces[0].anchor = {}
const recovered = load({ run: damaged })
assert.deepEqual(recovered.run, run)
damaged.pieces[0].position = null
assert.equal(load({ run: damaged }).run, null)
const corrupt = structuredClone(run)
corrupt.pieces[0].cover = corrupt.pieces[0].id
assert.equal(load({ run: corrupt }).run, null)
const flat = structuredClone(run)
flat.edition = 8
for (const p of flat.pieces) {
  delete p.layer
  delete p.cover
  delete p.pile
}
const upgradedFlat = load({ run: flat }).run
assert.equal(upgradedFlat.edition, edition)
assert.deepEqual(upgradedFlat.goals, flat.goals)
assert.deepEqual(upgradedFlat.pieces.map((p) => p.id).sort(), flat.pieces.map((p) => p.id).sort())
assert(upgradedFlat.pieces.every((p) => p.pile == null && p.cover == null))

// An in-progress stacked deal must move off the retired corner cabinets
// without rerolling its physics, covers, tray, clock or Undo history.
const { catalog } = require('../src/game/catalog.js')
const { roomGeometry, fitsSupport, contactRadius } = require('../src/game/placement.js')
const previous = deal(19, () => 0.5)
previous.edition = 9
previous.time = 71
for (const p of previous.pieces) {
  p.position.support = 'retired'
  p.anchor = { position: p.position, area: previous.area, size: p.size }
}
const oldUndo = JSON.stringify(previous)
move(previous, previous.pieces.find((p) => p.cover == null && !previous.goals.includes(p.k)).id)
const migrated = load({ run: previous, undo: [oldUndo] })
assert.equal(migrated.run.edition, edition)
assert.equal(migrated.run.time, 71)
assert.equal(migrated.run.tray.length, 1)
assert.deepEqual(migrated.run.goals, previous.goals)
const snapshot = JSON.parse(migrated.undo[0])
const supports = roomGeometry(catalog[previous.room])
for (const p of migrated.run.pieces) {
  const original = previous.pieces.find((q) => q.id === p.id)
  assert.equal(p.cover, original.cover)
  assert.deepEqual(p.rotation, original.rotation)
  assert.equal(p.anchor, undefined)
  assert.deepEqual(p.position, snapshot.pieces.find((q) => q.id === p.id).position)
  assert(p.position.support === 'floor' || supports.some((b) => b.id === p.position.support))
  assert(fitsSupport(supports, p.position, contactRadius(p)))
}
assert.deepEqual(load({ run: migrated.run }).run, migrated.run)
