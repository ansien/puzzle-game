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
const { homeScene, findSpot, setDecoration } = require('../src/game/house.js')
const { roomRenderer } = require('../src/render/software.js')
const { roomCamera } = require('../src/render/camera.js')
const { homeFurniture, roomGeometry } = require('../src/game/rooms.js')
const { boxesAt, turnOffset, findMove, restoreLayout, cargo } = require('../src/game/furniture.js')
const { buildInterior } = require('../src/render/interior.js')
const { furnitureHit } = require('../src/game/placement.js')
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
const old = homeScene(data)
const starter = restoreProgress('{}')
const empty = homeScene(starter)
assert.deepEqual(empty.spec.furniture, roomGeometry({ layout: 'house' }))
const rewards = homeFurniture.filter((item) => item.wins)
assert.equal(rewards.length, 15)
const unlocked = restoreProgress(JSON.stringify({ best: { 1: 42, 2: 37, 3: 20 } }))
assert(findMove(homeScene(unlocked), rewards[1], 670, 980))
assert(!findMove(homeScene(unlocked), rewards[2], 670, 980))
for (const item of homeFurniture) {
  const { key, parts, wins } = item
  if (wins) assert(!findMove(empty, item, 670, 980))
  const move = findMove({ ...empty, spec: { ...empty.spec, wins } }, item, 670, 980)
  assert(move, key + ' has a clear opening position')
  const layout = { ...starter.house.furniture, [key]: move.point }
  assert.deepEqual(restoreLayout(layout, wins), layout, key + ' persists')
  const preview = buildInterior({ ...empty.spec, furniture: parts, isolated: true })
  for (const n of [1, 2, 3]) {
    const { u, v } = parts[0]
    const rotated = boxesAt(item, [u, v], n)
    assert.equal(rotated[0].w, n % 2 ? parts[0].d : parts[0].w)
    const { faces } = buildInterior({ ...empty.spec, furniture: rotated, isolated: true })
    assert.equal(faces.length, preview.faces.length)
    for (let i = 0; i < faces.length; i += 13) {
      const [x, y, z] = preview.faces[i][1]
      const [du, dv] = turnOffset(x - u, y - v, n)
      const [a, b, h] = faces[i][1]
      assert(Math.hypot(a - u - du, b - v - dv, h - z) < 0.001, key + ' turns with its footprint')
    }
  }
  assert(
    preview.faces.length &&
      preview.faces.every(([color, ...pts]) => color && pts.flat().every(Number.isFinite)),
    key + ' preview',
  )
}
assert.deepEqual(
  restoreLayout({ coffee: null, throne: [900, 950], desk: ['bad'] }, 0),
  starter.house.furniture,
)
assert.deepEqual(restoreLayout({ desk: [495, 264] }, 0), starter.house.furniture)
assert.equal(furnitureHit(empty.spec.furniture, 950, 220).hit.key, 'sofa')
const fixture = restoreProgress(JSON.stringify({ best: { 1: 20 } }))
setDecoration(fixture.house, 4, findSpot(homeScene(fixture), 4, 693, 537))
const decorated = homeScene(fixture)
const table = homeFurniture.find((item) => item.key === 'coffee')
const turning = restoreProgress(JSON.stringify({ best: { 1: 20 } }))
setDecoration(turning.house, 4, findSpot(homeScene(turning), 4, 735, 537))
const start = homeScene(turning).pieces
for (const n of [1, 2, 3, 0]) {
  const move = findMove(homeScene(turning), table, 693, 647.5, 0, n)
  assert(move)
  turning.house.turns.coffee = n
  Object.assign(turning.house.positions, move.positions)
  const reloaded = restoreProgress(JSON.stringify(turning))
  const [book] = homeScene(reloaded).pieces
  assert.equal(book.position.support, 'coffee')
  assert.equal(book.a, n * 90 - 40)
  if (n === 1) assert.deepEqual(reloaded.house.positions[4], [692, 557.5])
}
assert.deepEqual(homeScene(turning).pieces, start)
const migrated = restoreProgress(
  JSON.stringify({ best: data.best, house: { slots: [], turns: { plant: 99, sofa: -1 } } }),
)
assert.deepEqual(migrated.house.turns, {})
const formerScenery = homeScene(migrated)
assert.equal(formerScenery.pieces.length, 6)
for (const p of formerScenery.pieces) setDecoration(migrated.house, p.id, p.position)
roomRenderer(
  { getContext: () => ctx },
  roomCamera('house', 360, 740, 120, 580),
  formerScenery.spec,
  formerScenery.pieces,
  0.19,
  1,
)
for (const p of formerScenery.pieces) setDecoration(migrated.house, p.id, null)
assert.equal(
  homeScene(restoreProgress(JSON.stringify(migrated))).pieces.length,
  0,
  'packed ornaments stay packed',
)
assert(!findMove(decorated, table, 720, -500, 0))
assert(!findMove(decorated, table, 955, 1255, 0))
const moved = findMove(decorated, table, 670, 980)
fixture.house.furniture.coffee = moved.point
Object.assign(fixture.house.positions, moved.positions)
const reopened = homeScene(restoreProgress(JSON.stringify(fixture)))
assert.deepEqual(
  cargo(reopened, 'coffee').map((p) => p.id),
  [4],
)
assert.deepEqual(reopened.spec.furniture.find((b) => b.id === 'coffee').u, moved.point[0])
assert.deepEqual(cargo(homeScene(fixture, true, true), 'coffee'), [])
assert.deepEqual(homeScene(fixture).pieces, reopened.pieces)
assert.deepEqual(
  old.pieces.map((p) => p.id),
  [7, 4],
)
for (const p of old.pieces) setDecoration(data.house, p.id, p.position)
const coffee = findSpot(old, 5, 693, 537)
assert.equal(coffee.kind, 'round')
old.pieces.push(setDecoration(data.house, 5, coffee))
assert.equal(findSpot(old, 6, 693, 537, 0), undefined)
assert.equal(findSpot(old, 5, 720, 0, 0), undefined)
for (const [id, x, y] of [
  [6, 725, 1140],
  [8, 279, 1289],
  [9, 1171, 1080],
]) {
  const pos = findSpot(old, id, x, y)
  assert(pos)
  old.pieces.push(setDecoration(data.house, id, pos))
}
assert.equal(old.pieces[3].position.kind, 'floor')
const byId = (a, b) => a.id - b.id
assert.deepEqual(
  homeScene(restoreProgress(JSON.stringify(data))).pieces.sort(byId),
  old.pieces.sort(byId),
)
const birthday = homeScene(data, true, true)
assert(!birthday.pieces.some((p) => p.id === 5))
roomRenderer(
  { getContext: () => ctx },
  roomCamera('house', 390, 844, 120, 680),
  birthday.spec,
  birthday.pieces,
  0.19,
  1,
)
assert.equal(homeScene(data).pieces.length, 6)
setDecoration(data.house, 5, null)
assert(!data.house.slots.includes(5) && !data.house.positions[5])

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
