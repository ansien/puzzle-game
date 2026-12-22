const { takeFall, release } = require('../src/game/physics.js')
const assert = require('node:assert')
const { nearbyTouch, touchPadding } = require('../src/ui/touch.js')
const { difficulty, topOf } = require('../src/game/piles.js')
const { deal, move, solve, hintPiece, rating, upgradeDeal, edition } = require('../src/game/rules.js')
const { levels, catalog } = require('../src/game/catalog.js')
const { names } = require('../src/game/collectibles.js')
const {
  piecePose,
  fitToArea,
  dropTargets,
  roomGeometry,
  surfaceAt,
  projectPoint,
  contactRadius,
  fitsSupport,
  separate,
  footprint,
} = require('../src/game/placement.js')
const { roomCamera } = require('../src/render/camera.js')
const { modelPreview } = require('../src/render/previews.js')
const { itemMesh } = require('../src/render/models.js')
const { roomRenderer } = require('../src/render/software.js')
let seed = 2026
const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
const gap = (left, right, thin = true) =>
  nearbyTouch(
    (x, y) => (x === -left ? 0 : x === right ? 1 : -1),
    () => touchPadding(40, thin),
  )
assert.equal(gap(8, 50), 0, 'small target near miss')
assert.equal(gap(8, 50, false), -1, 'large target has less padding')
assert.equal(gap(10, 50), -1, 'outside the touch radius')
assert.equal(gap(5, 5), -1, 'equidistant')
assert.equal(gap(6, 3), -1, 'ambiguous gap')
assert.equal(gap(11, 8), -1, 'nearby item beyond the halo still vetoes')
assert.equal(gap(9, 4), 1, 'clear closest edge')
assert.equal(touchPadding(120, true), 3, 'zoomed in')
assert.equal(
  nearbyTouch(
    (x, y) => (Math.abs(x) === 5 ? 0 : -1),
    () => 9,
  ),
  0,
  'two edges of the same item',
)

const radiusFor = (name) => contactRadius({ k: names.indexOf(name), size: 1 })
assert(radiusFor('Cans') >= 2 * radiusFor('Apples'))
assert(radiusFor('Cans') > radiusFor('Bottles'))
assert(radiusFor('Apples') > radiusFor('Limes'))
const key = { k: 0 },
  glasses = { k: 1 }
const hintState = { goals: [0, 1], pieces: [key, glasses, { k: 2 }], totals: [9, 9], counts: [8, 0] }
assert.equal(hintPiece(hintState), key)
assert.equal(hintPiece({ ...hintState, counts: [0, 0] }), glasses)
assert.equal(hintPiece({ ...hintState, totals: [9, 7], counts: [7, 6] }), glasses)
assert.equal(hintPiece({ ...hintState, totals: [9, 7], counts: [7, 5] }), key)
assert.equal(hintPiece({ ...hintState, goals: [null, 1] }), glasses)
assert.equal(hintPiece({ ...hintState, goals: [null, null] }), undefined)
// Pool Party: all three remaining goggles are buried, but towels are exposed.
const pool = {
  goals: [0, 1],
  totals: [8, 8, 3],
  counts: [5, 0, 0],
  queue: [2],
  tray: [],
  pieces: [
    ...Array.from({ length: 3 }, (_, id) => ({ id, k: 0, cover: id + 3 })),
    ...Array.from({ length: 3 }, (_, i) => ({ id: i + 3, k: 2 })),
    ...Array.from({ length: 8 }, (_, i) => ({ id: i + 6, k: 1 })),
  ],
}
const beforeHint = structuredClone(pool)
const blocker = hintPiece(pool)
assert.equal(blocker.k, 2)
assert.deepStrictEqual(pool, beforeHint)
assert.equal(hintPiece(pool, 1).k, 1)
move(pool, blocker.id)
assert.equal(hintPiece(pool).k, 0)
for (let k = 0; k < names.length; k++) {
  let data
  const canvas = {
    getContext: () => ({
      createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
      putImageData: (f) => (data = f.data),
    }),
  }
  modelPreview(canvas, k, k % 8, 48)
  const pixels = new Uint32Array(data.buffer)
  assert(pixels.some((p) => p >>> 24 === 255) && pixels[0] === 0, names[k])
}
assert(levels >= 60, 'Keep all released rooms')
assert.equal(new Set(names).size, names.length, 'Collectible names must be unique')
assert.equal(new Set(catalog.map((s) => s.title)).size, levels)
assert.equal(new Set(catalog.map((s) => s.items.slice().sort().join(','))).size, levels)
// Compare playable footprints without decoration, object IDs or paint.
const plans = catalog.map((spec) =>
  roomGeometry(spec)
    .filter((b) => b.kind !== 'blocked')
    .map(({ u, v, w, d, z }) => [u, v, w, d, z].join(','))
    .sort()
    .join('|'),
)
assert.equal(new Set(plans).size, levels, 'Every level needs its own playable floor plan')
const views = [
  [402, 690, 138, 559],
  [390, 844, 142, 763],
  [735, 775, 148, 678],
  [1082, 774, 109, 665],
  [844, 390, 64, 319],
  [1920, 1080, 110, 952],
  [473, 1028, 153, 944],
  [540, 780, 150, 690],
]
const portraitLounge = roomCamera(2, 473, 1028, 153, 944)
assert(portraitLounge.width >= 1040)
assert(roomCamera(2, 1082, 774, 109, 665).height > 1140)
const testBox = { id: 'desk', kind: 'table', u: 300, v: 300, w: 200, d: 200, z: 120 }
assert.equal(surfaceAt([testBox], 720, 180).support, 'desk')
assert.equal(surfaceAt([testBox], 720, 349), null)
assert.equal(surfaceAt([testBox], 720, 420).support, 'floor')
for (const name of names) {
  const mesh = itemMesh(name, 0)
  let bottom = Infinity
  for (const [color, ...points] of mesh) {
    assert(/^#[a-f0-9]{6}$/i.test(color), name)
    for (const [x, y, z] of points) {
      assert(Math.hypot(x, y) <= 1.00001 && Number.isFinite(z), name)
      bottom = Math.min(bottom, z)
    }
  }
  assert(Math.abs(bottom) < 0.00001, name)
}
let tipped = 0
const ctx = {
  createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
  putImageData() {},
}
for (const spec of catalog) {
  const boxes = roomGeometry(spec)
  assert.equal(new Set(boxes.map((b) => b.id)).size, boxes.length, spec.title + ' support IDs')
  for (const [i, b] of boxes.entries())
    for (const t of boxes.slice(0, i)) {
      assert(
        Math.abs(t.u - b.u) >= (t.w + b.w) / 2 || Math.abs(t.v - b.v) >= (t.d + b.d) / 2,
        spec.title,
      )
    }
  const camera = roomCamera(spec.index, ...views[0])
  const run = deal(spec.index + 1, random, camera.area)
  const { pieces } = run
  tipped += pieces.filter((p) => p.rotation && Math.hypot(p.rotation[0], p.rotation[1]) > 0.55).length
  const top = pieces.find((p) => p.layer && p.cover == null)
  const fall = takeFall(top)
  assert(fall.length > 3)
  // Rotating a tall body can raise its model origin as its center drops.
  assert(fall.some((f) => Math.abs(f.position.z - top.position.z) > 0.1))
  assert(Math.abs(fall.at(-1).position.z - top.position.z) < 1e-6)
  assert.equal(takeFall(top), undefined)
  release(top, contactRadius(top), 45)
  const dropped = takeFall(top)
  assert(dropped[0].position.z - top.position.z > 44)
  assert(Math.abs(dropped.at(-1).position.z - top.position.z) < 1e-6)
  assert(dropped.every((p) => p.position.z >= top.position.z - 1e-6))

  const edges = pieces.map((p) => {
    const [x, , side] = piecePose(spec, p)
    return [(x - side / 2 - camera.left) * camera.scale, (x + side / 2 - camera.left) * camera.scale]
  })
  const middle = (camera.width * camera.scale) / 2
  for (const sign of [-1, 1]) {
    assert(
      edges.some(([x, r]) => sign * ((x + r) / 2 - middle) > views[0][0] / 2 + 15),
      spec.title + ' offscreen wing ' + sign,
    )
    assert(
      boxes.some((b) => b.kind !== 'blocked' && sign * (b.u - b.v) > 600),
      spec.title + ' furnished wing ' + sign,
    )
  }
  const positions = pieces.map((p) => p.position)
  fitToArea(spec, run, roomCamera(spec.index, 844, 390, 64, 319).area)
  fitToArea(spec, run, camera.area)
  assert.deepEqual(
    pieces.map((p) => p.position),
    positions,
    spec.title + ' after rotation',
  )
  if (spec.index === 1) {
    const p = pieces[0]
    const targets = dropTargets(spec, [p], p, camera.area)
    assert(targets.some(({ x }) => x < 0) && targets.some(({ x }) => x > 1440))
  }
  const view = roomRenderer(
    { getContext: () => ctx },
    camera,
    spec,
    pieces,
    0.32,
    spec.index === 0 ? 2 : 1,
  )
  const visible = new Set(view.ids)
  for (const p of pieces)
    if (p.cover == null) assert(visible.has(p.id + 1), spec.title + ' hidden top ' + names[p.k])
  if (boxes.some((b) => b.id === 'hero' && b.kind === 'cabinet')) {
    const display = pieces.filter((p) => p.position.support === 'hero')
    assert.equal(display.length, 1, spec.title)
    const [item] = display
    assert.equal(item.k, run.goals[0])
    assert(visible.has(item.id + 1), spec.title + ' cabinet item visible')
    if (spec.title === 'Lilac Loft') {
      assert.equal(names[item.k], 'Socks')
      assert.equal(item.v, 5)
      const [x, y, side] = piecePose(spec, item)
      const hit = (offset) =>
        view.pick(x + offset, y, {
          left: camera.left,
          top: camera.upper,
          width: camera.width,
          height: camera.height,
        })
      assert.equal(hit(-side / 5), item.id)
      assert.equal(hit(side / 5), item.id)
      move(run, item.id)
      view.render(item.id)
      assert.equal(run.counts[item.k], 1)
      assert.equal(hit(-side / 5), -1)
      assert.equal(hit(side / 5), -1)
    }
  }
  if (spec.index === 0) {
    const first = pieces[0].id
    view.render(first)
    assert(!view.ids.includes(first + 1))
  }
}
assert(tipped > 120, 'Unstable items must be free to tumble onto their sides')
assert.deepEqual([300, 301, 420, 421].map(rating), [3, 2, 2, 1])
const runsPerRoom = 20
for (let level = 1; level <= levels; level++) {
  const boxes = roomGeometry(catalog[level - 1])
  for (let j = 0; j < runsPerRoom; j++) {
    const [w, h, top, bottom] = views[j % views.length]
    const cam = roomCamera(level - 1, w, h, top, bottom)
    const s = deal(level, random, cam.area),
      max = level > 4 ? 7 : level > 2 ? 6 : 5
    const total = s.pieces.length
    if (cam.frameWidth <= 1400) {
      const offset = (p) => p.position.u - p.position.v
      for (const sign of [-1, 1])
        assert(
          s.pieces.some((p) => sign * offset(p) > cam.frameWidth / 2 + 40),
          catalog[s.room].title + ' items to discover',
        )
      assert(
        s.pieces.some(
          (p) =>
            p.cover == null && s.goals.includes(p.k) && Math.abs(offset(p)) < cam.frameWidth / 2 - 35,
        ),
        catalog[s.room].title + ' opening match',
      )
    }
    assert.equal(total, 85 + level)
    assert(
      s.pieces.filter((p) => p.cover != null).length >= 8,
      'buried items in ' + catalog[s.room].title,
    )
    assert(
      s.pieces.some((p) => p.cover != null && p.position.kind !== 'floor'),
      'furniture piles in ' + catalog[s.room].title,
    )
    const { peak, depth, fraction } = difficulty(level)
    assert(peak < max)
    assert(Math.abs(s.pieces.filter((p) => p.pile != null).length - total * fraction) < 3)
    const solution = solve(s, peak)
    assert.equal(solution.length, total)
    assert.equal(solve(s, peak - 1), null)
    const copy = structuredClone(s)
    let occupancy = 0
    for (const id of solution) {
      move(copy, id)
      occupancy = Math.max(occupancy, copy.tray.length)
    }
    assert.equal(occupancy, peak)
    assert(!copy.tray.length && !copy.pieces.length)
    const blocked = s.pieces.find((p) => p.cover != null)
    move(s, blocked.id)
    assert.equal(s.pieces.length, total)
    assert(topOf(blocked, s.pieces).cover == null)
    if (!j) {
      const legacy = JSON.parse(JSON.stringify(s))
      legacy.edition = 3
      for (const p of legacy.pieces) {
        delete p.position
        delete p.cover
        delete p.layer
        delete p.pile
      }
      const before = JSON.parse(JSON.stringify(legacy))
      legacy.pieces.shift()
      legacy.tray.push(legacy.pieces.shift())
      const restored = upgradeDeal(legacy, [before])
      assert.equal(restored.edition, edition)
      assert.equal(restored.pieces.length, total - 2)
      assert.equal(before.edition, edition)
      for (const p of restored.pieces.concat(restored.tray)) {
        assert.deepEqual(
          p,
          before.pieces.find((q) => q.id === p.id),
        )
      }
      assert(restored.pieces.every((p) => p.position))
    }
    const placed = []
    const spec = catalog[level - 1]
    assert.equal(spec.items.length, new Set(spec.items).size)
    assert.equal(s.room, level - 1)
    for (const p of s.pieces) {
      assert(spec.items.includes(p.k))
      assert(Number.isInteger(p.v) && p.v >= 0 && p.v < 8)
      const { u, v, z, support } = p.position
      if (support === 'floor')
        assert(Math.min(u, v) >= contactRadius(p) + 24, spec.title + ' within walls')
      if (!p.layer) {
        const hit = surfaceAt(boxes, ...projectPoint(u, v, z))
        assert.equal(hit?.support, support)
        assert.equal(hit.z, z)
      } else {
        assert(p.layer < depth)
        assert(p.rotation?.every(Number.isFinite) && Math.abs(Math.hypot(...p.rotation) - 1) < 1e-5)
        const lower = s.pieces.filter((q) => q.cover === p.id)
        assert(lower.length > 0)
        for (const q of lower) {
          assert.equal(q.pile, p.pile)
          assert.equal(q.position.support, support)
          assert(z > (boxes.find((b) => b.id === support)?.z ?? 0), spec.title + ' lifted support')
        }
      }
      const r = contactRadius(p),
        shape = footprint(p)
      assert(fitsSupport(boxes, p.position, r))
      for (const q of placed) {
        if (q.z === z && (p.pile == null || p.pile !== q.pile))
          assert(separate(shape, q.shape, u - q.u, v - q.v), spec.title)
      }
      placed.push({ u, v, z, shape, pile: p.pile })
      {
        const [x, y, side] = piecePose(spec, p)
        const px = (x - cam.left) * cam.scale,
          py = (y - cam.upper) * cam.scale,
          r = (side * cam.scale) / 2
        assert(
          px >= r && px <= cam.width * cam.scale - r && py >= top + r && py <= bottom - r,
          spec.title + ' ' + w + 'x' + h,
        )
        assert(Math.abs(cam.frameWidth / w - cam.height / h) < 1e-8)
        assert(cam.width > cam.frameWidth)
      }
    }
    const check = () =>
      assert.equal(s.counts.reduce((a, b) => a + b, 0) + s.tray.length + s.pieces.length, total)
    const snapshot = JSON.stringify(s)
    for (let i = 0; i < max; i++) {
      const p = s.pieces.find((o) => o.cover == null && !s.goals.includes(o.k))
      move(s, p.id)
      check()
    }
    assert.equal(s.tray.length, max)
    Object.assign(s, JSON.parse(snapshot))
    for (let i = 0; i < total; i++) {
      const p = hintPiece(s, max)
      assert(p && p.cover == null, spec.title + ' legal hint')
      move(s, p.id)
      assert(s.tray.length < max)
      check()
      assert(!s.tray.some((t) => s.goals.includes(t.k)))
    }
    assert.equal(s.tray.length, 0)
    assert.equal(s.goals.filter((k) => k !== null).length, 0)
  }
}
console.log(
  levels * runsPerRoom +
    ' runs passed across all rooms, including placement, camera, rendering, scoring and undo migration.',
)
