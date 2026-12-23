const assert = require('node:assert/strict')
const { collectMove, sweep, ready } = require('../src/game/sweep.js')
const { recoverySteps } = require('../src/game/rules.js')
const { levels, catalog } = require('../src/game/catalog.js')
const { names } = require('../src/game/collectibles.js')
const { restoreProgress } = require('../src/game/progress.js')
const {
  treasure,
  collection,
  placeGift,
  recipes,
  special,
  unlockedSecret,
} = require('../src/game/keepsakes.js')
const { restoredScene } = require('../src/render/restoration.js')
const { renderHouse } = require('../src/render/house.js')
const data = restoreProgress(
  JSON.stringify({
    found: [1, 1, 55, 61, 'bad'],
    best: { 1: 32 },
    house: { wall: 9, slots: [4, 4, 8, 7, 9] },
  }),
)
assert.deepEqual(data.found, [1, 55])
assert.deepEqual(data.house.slots, [4, null, null, 7, null])
assert.equal(data.house.wall, 0)
placeGift(data.house, 7, 0)
assert.deepEqual(data.house.slots, [7, null, null, 4, null])
assert.deepEqual(restoreProgress(JSON.stringify(data)).house, data.house)
const labels = new Set()
for (let level = 1; level <= levels; level++) {
  const t = treasure(level)
  labels.add(t.label)
  assert(names[t.k])
  if (level % 5 === 0)
    assert(
      special(level)
        .slice(1)
        .every((n) => names.includes(n)),
    )
  else assert.equal(special(level), null)
  const spec = catalog[level - 1]
  const totals = Object.fromEntries(spec.items.map((k) => [k, 3]))
  const scene = restoredScene(spec, {
    chapter: Math.floor(spec.index / 12),
    pieces: [],
    totals,
    counts: totals,
  })
  assert(
    scene.length > 0 && scene.every(([color, ...pts]) => color && pts.flat().every(Number.isFinite)),
    spec.title,
  )
  data.best[level] = 37
}
assert.equal(labels.size, levels)
assert.equal(collection(data).length, levels * 3 + 2)
assert.equal(recipes.length, 12)
for (const [, a, b] of recipes) assert(names.includes(a) && names.includes(b))
const ctx = {
  createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
  putImageData: (f) => assert(f.data.some((x) => x)),
}
assert.equal(renderHouse({ getContext: () => ctx }, data, true, true).length, 5)

const pieces = Array.from({ length: 18 }, (_, id) => ({ k: id < 10 ? 0 : id < 17 ? 1 : 2, id }))
const run = {
  pieces,
  ending: 2,
  totals: [10, 7, 1],
  counts: [0, 0, 0],
  goals: [0, 1],
  queue: [],
  tray: [],
}
assert(!unlockedSecret(run))
assert.deepEqual(sweep(run), [])
for (let i = 0; i < 7; i++) collectMove(run, run.pieces[0], [], 5)
assert(run.charged && ready(run))
assert.equal(sweep(run).length, 10)
assert(unlockedSecret(run))
assert.equal(run.pieces[0].k, 2)
assert.equal(run.tray.length, 0)
assert.deepEqual(sweep(run), [])
const triple = {
  pieces: [{ k: 0, id: 0 }],
  ending: null,
  totals: [1, 2, 2],
  counts: [0, 0, 0],
  goals: [0, null],
  queue: [1, 2],
  tray: [{ k: 1 }, { k: 1 }, { k: 2 }, { k: 2 }],
}
const blocked = { ...triple, tray: [...triple.tray, { k: 4 }] }
assert.equal(
  recoverySteps(
    [triple, blocked, blocked].map((s) => JSON.stringify(s)),
    5,
  ),
  3,
)
assert.deepEqual(collectMove(triple, triple.pieces[0], [], 5), ['Perfect clear!', 'Triple tidy!'])
assert.equal(triple.tray.length, 0)
console.log('Sweep, chains, restored rooms, discoveries and home passed')
