const assert = require('node:assert/strict')
const { catalog } = require('../src/game/catalog.js')
const { names } = require('../src/game/collectibles.js')
const { meshBuilder } = require('../src/render/mesh.js')
const { itemMesh, modelPalette } = require('../src/render/models.js')
const { modelPreview, renderModel } = require('../src/render/previews.js')

// Compare the goal art and the ordinary, untilted pieces separately. A special
// preview angle or highlight can hide a duplicate on the floor (coins/badges).
function picture(k, v, goal) {
  let pixels
  const ctx = {
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    putImageData: (frame) => (pixels = frame.data),
  }
  const canvas = { getContext: () => ctx }
  const size = 32
  if (goal) modelPreview(canvas, k, v, size)
  else {
    const model = meshBuilder()
    model.add(itemMesh(names[k], v), 0, 0, 0, -Math.PI / 4, 60)
    renderModel(canvas, model.faces, size, 1)
  }
  assert.equal(pixels.length, size * size * 4, names[k])
  return pixels
}

// Ignore empty background and small shading changes. Require a visible
// change in silhouette or pigment over at least a quarter of the object.
function distinct(a, b) {
  let visible = 0,
    changed = 0
  for (let i = 0; i < a.length; i += 4) {
    if (!a[i + 3] && !b[i + 3]) continue
    visible++
    if (
      a[i + 3] !== b[i + 3] ||
      Math.abs(a[i] - b[i]) > 55 ||
      Math.abs(a[i + 1] - b[i + 1]) > 55 ||
      Math.abs(a[i + 2] - b[i + 2]) > 55
    )
      changed++
  }
  return changed * 4 >= visible
}

for (const goal of [true, false]) {
  const art = names.map((_, k) => modelPalette.map((_, v) => picture(k, v, goal)))
  const checked = new Set()
  for (const { items, title } of catalog) {
    for (const a of items)
      for (const b of items) {
        if (a >= b || checked.has(a + ':' + b)) continue
        checked.add(a + ':' + b)
        for (const [v, left] of art[a].entries())
          for (const [u, right] of art[b].entries()) {
            assert(
              distinct(left, right),
              `${title} ${goal ? 'goal' : 'floor'} lookalikes: ${names[a]} ${v} and ${names[b]} ${u}`,
            )
          }
      }
  }
}
