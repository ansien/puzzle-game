const assert = require('node:assert/strict')
const { restoreProgress, nextLevel, capacity } = require('../src/game/progress.js')
const { deal, move, edition } = require('../src/game/rules.js')
const run = deal(1, () => 0.5)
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
assert.deepEqual(load({ run: flat }).run, { ...flat, edition })
