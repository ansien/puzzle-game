import { modelNames as names } from '../game/collectibles.js'
import { meshBuilder } from './mesh.js'
import { itemMesh } from './models.js'
import { roomRenderer } from './software.js'
import { projectPoint, flatItems } from '../game/placement.js'
// Frame the full projected mesh, including handles and other protrusions.
const showTop = new Set([
  ...flatItems,
  ...'Headsets Pencils Watches Donuts Cookies Soap Cards Bows Scissors Records Tapes Tickets Hammers Seeds Shovels Leaves Shells Stars Moons Compasses Feathers Treats Film Remotes Flippers Rackets Paws Snowflakes Mittens Fans Planes Badges Notes Masks Buttons Ropes Paintbrushes Gloves Stopwatches Medals Headbands Eggs Spoons Pans Whisks Grapes Melons Pretzels Pizzas Chopsticks Plates Slippers Hangers Mirrors Combs Toothbrushes Sponges Collars Frisbees Clips Erasers Palettes Gears Batteries Magnets Torches Scales Guitars Mics Butterflies Bees Buoys Anchors Crabs Starfish Pearls Gamepads Reels Clappers Rings Wands Swords Bananas Hotdogs Pies'.split(
    ' ',
  ),
])
function modelPreview(canvas, k, v, size = 48, samples = 1) {
  const model = meshBuilder()
  const name = names[k]
  const top = showTop.has(name)
  const source = itemMesh(name, v)
  if (name === 'Coins') {
    // Use distinct gold tones for the rim and raised face at icon scale.
    const coin = source.map(([color, ...points]) => {
      const rim = points.some((p) => Math.hypot(p[0], p[1]) > 0.8)
      return [rim ? '#ff9c12' : color, ...points]
    })
    model.add(coin, 0, 0, 0, -0.65, 60, -0.29)
  } else if (['Tea', 'Limes', 'Jam', 'Paint'].includes(name)) {
    // Keep the saucer, citrus segments, checked lid and wet paint visible.
    model.add(source, 0, 0, 0, -0.48, 60, -0.25)
  } else if (name === 'Keys' || name === 'Wrenches' || name === 'Dumbbells') {
    // Keep the handle diagonal so the outline leaves room for the teeth and ring.
    model.add(source, 0, 0, 0, -0.08, 60, -0.12)
  } else {
    model.add(source, 0, 0, 0, top ? -0.65 : -0.48, 60, top ? -0.82 : 0.17)
  }
  return renderModel(canvas, model.faces, size, samples, name === 'Coins' || name === 'Gems')
}

function renderModel(canvas, faces, size, samples, shiny = false) {
  let l = Infinity,
    r = -Infinity,
    t = Infinity,
    b = -Infinity
  for (const [, ...points] of faces)
    for (const p of points) {
      const [x, y] = projectPoint(...p)
      l = Math.min(l, x)
      r = Math.max(r, x)
      t = Math.min(t, y)
      b = Math.max(b, y)
    }
  const w = Math.max(r - l, b - t) * 1.085
  const view = { width: w, height: w, left: (l + r - w) / 2, upper: (t + b - w) / 2 }
  return roomRenderer(canvas, view, { preview: faces, shiny }, [], size / w, samples)
}
const previewCache = new Map()
function renderPreviews(root) {
  for (const el of root.querySelectorAll('canvas[data-model]')) {
    const key = el.dataset.model,
      [k, v] = key.split('-').map(Number)
    if (!previewCache.has(key)) {
      const canvas = document.createElement('canvas')
      modelPreview(canvas, k, v)
      if (previewCache.size >= 64) previewCache.delete(previewCache.keys().next().value)
      previewCache.set(key, canvas)
    }
    const image = previewCache.get(key)
    el.width = image.width
    el.height = image.height
    el.getContext('2d').drawImage(image, 0, 0)
  }
}
function art({ k, v }, label = names[k]) {
  return (
    '<canvas class="preview" data-model="' +
    k +
    '-' +
    v +
    '" role="img" aria-label="' +
    label +
    '"></canvas>'
  )
}

export { modelPreview, renderModel, renderPreviews, art }
