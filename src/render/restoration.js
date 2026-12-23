import { meshBuilder } from './mesh.js'
import { itemMesh, modelPalette } from './models.js'
import { roomGeometry } from '../game/rooms.js'
import { piecePose, projectPoint } from '../game/placement.js'
import { names } from '../game/collectibles.js'
import { completed } from '../game/sweep.js'

// Keep the restored scenery behind the playable silhouettes, including
// pieces on the far side of the table and those waiting for the finale.
export function restoredScene(spec, run) {
  const m = meshBuilder(),
    count = completed(run)
  if (!count) return m.faces
  const total = Object.keys(run.totals).length
  const fraction = count / total
  const finished = (name) => {
    const k = names.indexOf(name)
    return run.totals[k] && run.counts[k] === run.totals[k]
  }
  const { box: B, egg: E, disc: D, rod: R } = m
  // Each completed category lights another globe on a string of party lights.
  for (let i = 0; i < count; i++) {
    const x = (i % 2 ? 1 : -1) * (45 + Math.floor(i / 2) * 83)
    const u = Math.max(0, x) + 24,
      v = Math.max(0, -x) + 24,
      z = 145 + Math.cos(x / 106) * 37
    if (i > 1) {
      const last = x - 83 * Math.sign(x)
      R(
        u,
        v,
        z,
        Math.max(0, last) + 24,
        Math.max(0, -last) + 24,
        145 + Math.cos(last / 106) * 37,
        4,
        '#65383d',
        6,
      )
    }
    E(u, v, z - 16, 20, 20, 25, modelPalette[(i + run.chapter) % 8], 8)
    E(u + 11, v + 11, z - 14, 6, 6, 10, '#fff6b8', 6)
  }
  const poses = run.pieces.map((p) => piecePose(spec, p))
  const boxes = roomGeometry(spec)
  const { layout } = spec
  function free(x, y, z, r) {
    const [a, b] = projectPoint(x, y, z)
    return poses.every(([u, v, size]) => Math.hypot(u - a, v - b) > r + size * 0.8)
  }
  function prop(name, x, y, z, r, variant = run.chapter, angle = -0.65) {
    const model = itemMesh(name, variant)
    let h = 0
    for (const face of model) for (let j = 1; j < face.length; j++) h = Math.max(h, face[j][2] * r)
    if (free(x, y, z + h / 2, r * 1.6 + h / 2)) m.add(model, x, y, z, angle, r)
  }
  if (layout === 'study') {
    for (const b of boxes.filter((b) => b.style === 'books')) {
      const shelf = meshBuilder()
      for (let i = 0; i < Math.ceil(fraction * 11); i++) {
        const x = (i - 5) * 26,
          h = 82 - ((i * 13) % 37)
        shelf.box(x, 7, 90 + h / 2, 23, 96, h, modelPalette[i % 8], 2)
        shelf.box(x, 56, 90 + h * 0.66, 14, 2, 14, '#fff5cd')
        shelf.box(x, 56, 103, 23, 2, 4, '#fff5cd')
      }
      m.add(shelf.faces, b.u, b.v, 0, b.d > b.w ? -Math.PI / 2 : 0)
    }
    const glow = finished('Notebooks') || fraction >= 0.25
    if (glow) D(186, 166, 260, 109, 122, '#fff38b', 63, 32)
    if ((finished('Pencils') || fraction > 0.6) && free(350, 480, 240, 119)) {
      D(350, 480, 204, 36, 80, '#40b8b2', 42)
      for (let j = -2; j <= 2; j++)
        R(350 + j * 11, 480, 225, 350 + j * 20, 480 + 12 * (j % 2), 300 + j * 7, 7, modelPalette[j + 2])
    }
  }
  const signature = spec.items
    .slice(0, 6)
    .map((k) => names[k])
    .filter(finished)
  const stations = boxes.filter((b) => b.kind !== 'blocked' && b.w >= 145 && b.d >= 145)
  for (const [i, b] of stations.entries()) {
    if (run.pieces.some((p) => p.position.support === b.id)) continue
    const { u, v, z } = b
    if (layout === 'study' && b.id === 'main') {
      if (finished('Notebooks'))
        for (let j = 0; j < 3; j++) prop('Notebooks', u + 34, v, z + j * 17, 78, j, -0.12 + j * 0.09)
      if (finished('Photos')) prop('Photos', u - 27, v + 127, z, 57)
    } else if (b.kind === 'bed') {
      if (fraction > 0.3) B(u, v, z + 3, b.w * 0.98, b.d * 0.66, 10, '#90ded2', 5)
      if (fraction > 0.55) prop('Teddies', u, v - b.d * 0.18, z + 9, 93)
      if (fraction > 0.75) prop('Slippers', u, v + b.d * 0.23, z + 9, 69)
    } else if (layout === 'kitchen' && b.w > 560 && b.kind === 'counter') {
      if (finished('Pancakes')) {
        prop('Plates', u, v, z, 109)
        prop('Pancakes', u, v, z + 14, 78)
        if (fraction === 1) E(u + 48, v + 37, z + 61, 17, 13, 39, '#b65122')
      }
      if ((finished('Eggs') || finished('Whisks')) && free(u - 180, v, z + 75, 202)) {
        prop('Bowls', u - 180, v, z, 79)
        if (finished('Eggs')) D(u - 180, v, z + 50, 62, 7, '#ffde72')
        if (finished('Whisks')) m.add(itemMesh('Whisks', 0), u - 180, v, z + 82, -0.7, 87, -1.1)
      }
    } else if (layout === 'kennel' && i === 1 && fraction > 0.3 && free(u, v, z + 82, 185)) {
      puppy(m, u, v, z)
      prop('Balls', u + 102, v + 54, z, 42)
    } else if (layout === 'bath' && i === 0) {
      for (let j = 0; j < fraction * 19; j++)
        E(u + Math.cos(j * 2.7) * 150, v + Math.sin(j * 2.7) * 228, z + 16, 31, 31, 28, '#d3fbff')
      if (finished('Ducks')) prop('Ducks', u, v, z + 5, 95)
    } else if (layout === 'garden') {
      prop('Flowers', u, v, z, 69)
      if (fraction > 0.5) prop('Butterflies', u + 45, v + 46, z + 164, 54)
      if (i === 1 && fraction > 0.75 && free(u, v, z + 80, 230)) {
        D(u, v, z + 12, 100, 24, '#57c6ed')
        for (let j = -1; j <= 1; j++)
          R(u, v, z + 15, u + j * 27, v, z + 155 - Math.abs(j) * 40, 7, '#a8f4ff')
      }
    } else if (signature.length && i < Math.ceil(fraction * stations.length)) {
      const name = signature[i % signature.length]
      const r = Math.min(74, b.w * 0.32, b.d * 0.32)
      prop(name, u, v, z, r, (i + run.chapter) % 8)
      if (b.w > 340 && fraction > 0.65) {
        for (const j of [-1, 1])
          prop(signature[(i + 1) % signature.length], u + j * b.w * 0.32, v, z, r * 0.73, i % 8)
      }
    }
  }
  return m.faces
}

export function puppy(m, x, y, z) {
  const tan = '#e29a50',
    brown = '#7d4234'
  m.egg(x, y, z + 47, 53, 51, 54, tan)
  m.egg(x, y, z + 102, 60, 55, 53, tan)
  for (const s of [-1, 1]) {
    m.egg(x + s * 50, y + 5, z + 93, 19, 30, 42, brown)
    m.egg(x + s * 21, y + 49, z + 110, 7, 7, 9, '#301e31')
    m.egg(x + s * 36, y + 23, z + 14, 21, 30, 15, '#ffebc1')
  }
  m.egg(x, y + 47, z + 85, 30, 19, 22, '#ffebc1')
  m.egg(x, y + 64, z + 92, 11, 8, 7, brown)
  m.egg(x, y + 59, z + 68, 9, 7, 12, '#ff6587')
}
