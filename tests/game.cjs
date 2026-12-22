const assert = require('node:assert')
const { nearbyTouch, touchPadding } = require('../src/ui/touch.js')
const { deal, move, hintPiece, rating, upgradeDeal, edition } = require('../src/game/rules.js')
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
const ctx = {
  createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
  putImageData() {},
}
for (const spec of catalog) {
  const boxes = roomGeometry(spec)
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
  const edges = pieces.map((p) => {
    const [x, , side] = piecePose(spec, p)
    return [(x - side / 2 - camera.left) * camera.scale, (x + side / 2 - camera.left) * camera.scale]
  })
  assert(Math.min(...edges.map(([x]) => x)) < 30, spec.title + ' left margin')
  assert(Math.max(...edges.map(([, x]) => x)) > 372, spec.title + ' right margin')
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
    assert(targets.some(({ x }) => x < 240) && targets.some(({ x }) => x > 1200))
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
  assert(visible.size > pieces.length * 0.88, spec.title)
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
    assert(total >= 65)
    if (!j) {
      const legacy = JSON.parse(JSON.stringify(s))
      legacy.edition = 3
      for (const p of legacy.pieces) delete p.position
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
      const hit = surfaceAt(boxes, ...projectPoint(u, v, z))
      assert.equal(hit?.support, support)
      assert.equal(hit.z, z)
      const r = contactRadius(p),
        shape = footprint(p)
      assert(fitsSupport(boxes, p.position, r))
      for (const q of placed) {
        if (q.z === z) assert(separate(shape, q.shape, u - q.u, v - q.v), spec.title)
      }
      placed.push({ u, v, z, shape })
      {
        const [x, y, side] = piecePose(spec, p)
        const px = (x - cam.left) * cam.scale,
          py = (y - cam.upper) * cam.scale,
          r = (side * cam.scale) / 2
        assert(
          px >= r && px <= w - r && py >= top + r && py <= bottom - r,
          spec.title + ' ' + w + 'x' + h,
        )
        assert(Math.abs(cam.width / w - cam.height / h) < 1e-8)
      }
    }
    const check = () =>
      assert.equal(s.counts.reduce((a, b) => a + b, 0) + s.tray.length + s.pieces.length, total)
    const snapshot = JSON.stringify(s)
    for (let i = 0; i < max; i++) {
      const p = s.pieces.find((o) => !s.goals.includes(o.k))
      move(s, p.id)
      check()
    }
    assert.equal(s.tray.length, max)
    Object.assign(s, JSON.parse(snapshot))
    for (let i = 0; i < total; i++) {
      const p = s.tray.length < max - 1 && random() < 0.2 ? s.pieces[0] : hintPiece(s)
      assert(p)
      move(s, p.id)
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
