const { takeFall, release } = require('../src/game/physics.js')
const assert = require('node:assert')
const { nearbyTouch, touchPadding } = require('../src/ui/touch.js')
const { deal, move, hintPiece, rating, solve } = require('../src/game/rules.js')
const { restoredScene } = require('../src/render/restoration.js')
const { levels, catalog } = require('../src/game/catalog.js')
const { names } = require('../src/game/collectibles.js')
const { story } = require('../src/game/story.js')
const {
  piecePose,
  fitToArea,
  roomGeometry,
  surfaceAt,
  contactRadius,
} = require('../src/game/placement.js')
const { roomCamera } = require('../src/render/camera.js')
const { modelPreview } = require('../src/render/previews.js')
const { itemMesh } = require('../src/render/models.js')
const heightOf = (name) => Math.max(...itemMesh(name, 0).flatMap((f) => f.slice(1).map((p) => p[2])))
assert(heightOf('Tea') < heightOf('Mugs') * 0.8, 'tea has a low, wide silhouette')
const { roomRenderer } = require('../src/render/software.js')
const { storyCorner } = require('../src/render/storyCorner.js')
// Check the projected anchor against actual rasterized pixels, including tilted pieces.
for (const { item } of story) {
  if (!item) continue
  for (const pose of [{ a: -28 }, { rotation: [0.6, 0, 0, 0.8], origin: [0.2, 0, 0.3] }]) {
    const p = {
      id: 0,
      k: names.indexOf(item),
      v: 0,
      size: 1,
      position: { u: 400, v: 300, z: 50 },
      ...pose,
    }
    const [x, y] = storyCorner(p)
    const patch = { left: x - 5, upper: y - 5, width: 10, height: 10 }
    const ids = roomRenderer(null, patch, { faces: [] }, [p], 2, 1)
    assert(ids.includes(1), item + ' has pixels beside the star')
    assert(!ids.some((id, i) => id && i % 20 > Math.floor(i / 20) + 1), item + ' stays below the star')
  }
}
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
  modelPreview(canvas, k, k % 8)
  const pixels = new Uint32Array(data.buffer)
  assert(pixels.some((p) => p >>> 24 === 255) && pixels[0] === 0, names[k])
  if (['Coins', 'Gems', 'Keys'].includes(names[k])) {
    modelPreview(canvas, k, names[k] === 'Keys' ? 1 : 4)
    let visible = 0,
      gold = 0,
      blue = 0,
      highlights = 0
    for (let i = 0; i < data.length; i += 4) {
      const [r, g, b, a] = data.subarray(i, i + 4)
      if (!a) continue
      visible++
      if (r > 230 && g > 145 && b < 100) gold++
      if (b > 180 && r < 140) blue++
      if (r > 230 && g > 170 && b > 180) highlights++
    }
    if (names[k] === 'Coins') assert(gold > visible / 2, 'gold coin face at HUD size')
    if (names[k] === 'Gems') assert(highlights > visible * 0.05, 'bright facet on pink HUD gem')
    if (names[k] === 'Keys') assert(gold > 200 && blue > 50, 'gold key and blue tag at HUD size')
  }
}
assert(levels >= 60, 'Keep all released rooms')
assert.equal(story.length, levels)
assert.equal(new Set(catalog.flatMap((s) => s.items)).size, names.length)
assert.equal(story[12].single, 'Cake')
assert.equal(story[59].single, 'Candle')
assert.equal(story[44].item, 'Tickets')
assert(!story[44].single)
for (const [room, { item, single, prompt, text }] of story.entries()) {
  const title = catalog[room].title
  assert(text && text.split(/\s+/).length <= 12, title + ' short story page')
  if (room >= 2)
    assert(
      story.slice(room - 2, room + 1).some((page) => page.item),
      'Missing story pickup by ' + title,
    )
  if (item) {
    assert(catalog[room].items.includes(names.indexOf(item)), title + ' has ' + item)
    assert(prompt?.toLowerCase().includes((single ?? item).toLowerCase()), title + ' pickup prompt')
  }
}
assert(
  catalog
    .find((s) => s.layout === 'gym')
    .items.slice(0, 6)
    .includes(names.indexOf('Dumbbells')),
)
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
const { views } = require('./run-simulations.cjs')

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
// Sample the same wooden desktop at increasing distances from the study lamp.
for (const darkMode of [false, true]) {
  let pixels
  const canvas = { getContext: () => ({ ...ctx, putImageData: (frame) => (pixels = frame.data) }) }
  const camera = { left: 200, upper: 0, width: 900, height: 700 }
  const { W } = roomRenderer(canvas, camera, { ...catalog[0], darkMode }, [], 0.5, 1)
  function desktop(u, v) {
    const x = Math.round((720 + u - v - camera.left) / 2)
    const y = Math.round(((u + v) / 2 - 164) / 2)
    const i = 4 * (y * W + x)
    return pixels.slice(i, i + 3)
  }
  const near = desktop(325, 430),
    middle = desktop(480, 620),
    far = desktop(650, 845)
  if (darkMode) {
    assert(near[0] > middle[0] && middle[0] > far[0], 'lamp fades across the desk')
    assert(near[0] - far[0] > near[2] - far[2] + 20, 'warm lamp light')
  } else assert.deepEqual(near, far, 'no lamp falloff in daylight')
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
  const path = solve(run, 6)
  for (const id of path) {
    move(run, id)
    if (run.pieces.length !== 12 && run.pieces.length !== Math.floor(path.length / 2)) continue
    const restored = roomRenderer(
      { getContext: () => ctx },
      camera,
      { ...spec, restoring: true },
      run.pieces,
      0.25,
      1,
    )
    restored.decorate(restoredScene(spec, run))
    const visible = new Set(restored.ids)
    for (const p of run.pieces)
      if (p.cover == null) assert(visible.has(p.id + 1), spec.title + ' restoration hides ' + names[p.k])
  }
}
assert(tipped > 120, 'Unstable items must be free to tumble onto their sides')
assert.deepEqual([300, 301, 420, 421].map(rating), [3, 2, 2, 1])
