const { workerData } = require('node:worker_threads')
const assert = require('node:assert')
const { difficulty, topOf } = require('../src/game/piles.js')
const { deal, move, solve, hintPiece, upgradeDeal, edition } = require('../src/game/rules.js')
const { levels, catalog } = require('../src/game/catalog.js')
const { names } = require('../src/game/collectibles.js')
const { story } = require('../src/game/story.js')
const {
  piecePose,
  roomGeometry,
  surfaceAt,
  projectPoint,
  contactRadius,
  fitsSupport,
  separate,
  footprint,
} = require('../src/game/placement.js')
const { roomCamera } = require('../src/render/camera.js')

const { first, stride, runsPerRoom, views } = workerData
// Interleave easy and hard rooms. Each room gets the same deals on any CPU count.
for (let level = first; level <= levels; level += stride) {
  let seed = 2026 + level
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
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
    assert.equal(total, [28, 36, 44, 52, 60, 68, 76, 84, 92][level - 1] ?? 85 + level)
    const inventory = Object.keys(s.totals).map(Number)
    assert(inventory.length >= Math.min(16, 6 + level))
    if (level <= 3) assert(Math.max(...Object.values(s.totals)) <= 5)
    for (const k of catalog[s.room].items.slice(0, 6)) assert(inventory.includes(k))
    for (const k of inventory) {
      const matches = s.pieces.filter((p) => p.k === k)
      if (k !== s.ending) assert(s.totals[k] >= 2 && s.totals[k] <= 7)
      assert.equal(matches.length, s.totals[k])
      assert.equal(new Set(matches.map((p) => p.v)).size, matches.length)
    }
    const page = story[s.room]
    const specials = s.pieces.filter((p) => p.k === s.ending)
    if (page.item) {
      assert.equal(names[s.ending], page.item)
      assert.equal(specials.length, page.single ? 1 : 2)
      assert(specials.every((p) => p.pile == null))
      for (const p of specials) move(s, p.id)
      assert.equal(s.pieces.length, total)
    } else assert.equal(s.ending, null)
    assert(
      s.pieces.filter((p) => p.cover != null).length >= (level < 4 ? 2 : 8),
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
    if (page.item)
      assert.deepEqual(new Set(solution.slice(-specials.length)), new Set(specials.map((p) => p.id)))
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
      const p = s.pieces.find((o) => o.cover == null && !s.goals.includes(o.k) && o.k !== s.ending)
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
