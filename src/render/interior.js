import { meshBuilder } from './mesh.js'
import { modelPalette } from './models.js'
import { schemes } from '../game/scenes.js'
import { roomGeometry } from '../game/rooms.js'
import { turnOffset } from '../game/furniture.js'
import { environment } from './environments.js'
import { landmark } from './landmarks.js'
import { furnishing } from './furnishings.js'
import { decorateHouse } from './house.js'
function buildInterior(spec) {
  const m = meshBuilder(),
    { box: B, egg: E, disc: D, rod: R } = m
  const shadows = [],
    wood = '#d47d39',
    trim = '#a2532d',
    oak = '#eda75b',
    cream = '#ffedc8',
    ink = '#413951'
  const [wall, accent, detail] = schemes[spec.tone].split(' ').map((x) => '#' + x)
  const { index } = spec
  const glow = '#ffda85'
  // Each furnished room has at most one fixed lamp. Treat the six nearby
  // candle flames as a single broad source at the center of their ring.
  let lamp = null
  const colors = { wall, accent, detail, wood, oak, cream, trim, ink, glow }
  if (!spec.isolated) environment(m, spec, colors)
  const sofa = index === 2 ? '#40b99c' : accent
  const pair = (fn) => {
    fn(-1)
    fn(1)
  }
  function shelf(b, theme, turned) {
    // Build against the rear wall, rotate the entire assembly for the side wall.
    const unit = meshBuilder(),
      { box: box, egg: ball } = unit
    const w = turned ? b.d : b.w,
      d = turned ? b.w : b.d,
      h = b.z
    const front = d / 2
    if (theme === 'washer' || theme === 'fridge' || theme === 'piano') {
      const piano = theme === 'piano'
      const face = piano ? ink : cream
      box(0, 0, h / 2, w, d, h - 18, face, 10)
      box(0, 0, h - 8, w, d, 16, piano ? '#574362' : detail, 5)
      box(0, 0, 10, w - 8, d - 4, 20, piano ? trim : '#849cb1', 5)
      if (piano) {
        box(0, front, 102, w - 12, 65, 21, '#302939', 5)
        box(0, front + 4, 149, w - 36, 6, 6, goldWood)
        const key = (w - 39) / 21
        for (let i = 0; i < 21; i++) {
          box((i - 10) * key, front + 15, 118, key - 1, 36, 12, cream, 1)
          if (![2, 6].includes(i % 7)) box((i - 9.5) * key, front + 10, 127, key * 0.57, 21, 9, ink, 1)
        }
        for (const s of [-1, 0, 1]) box(s * 21, front + 10, 11, 13, 28, 8, goldWood, 3)
      } else if (theme === 'washer') {
        const cy = h * 0.42,
          r = h * 0.315
        for (const [i, c] of ['#849cb1', ink, '#477493', '#86cede'].entries())
          unit.rod(0, front + i * 4, cy, 0, front + i * 4 + 5, cy, r * [1, 0.88, 0.76, 0.62][i], c, 32)
        ball(-23, front + 18, cy + 21, 19, 3, 9, '#defaff')
        box(0, front, h - 47, w - 18, 8, 49, detail, 4)
        box(-w * 0.26, front + 6, h - 46, w * 0.27, 8, 25, cream, 4)
        box(w * 0.23, front + 6, h - 46, w * 0.22, 7, 23, ink, 3)
        for (let i = 0; i < 3; i++)
          ball(w * 0.23 - 18 + i * 17, front + 11, h - 46, 5, 3, 5, modelPalette[i])
        unit.rod(0, front, h - 46, 0, front + 13, h - 46, 16, cream, 16)
      } else {
        box(0, front, 83, w - 19, 9, 129, detail, 6)
        box(0, front, 167, w - 19, 9, 32, cream, 4)
        for (const x of [-1, 1]) box(70 * x, front + 9, 122, 90, 11, 9, ink, 3)
        box(0, front + 7, 166, 63, 7, 19, '#637788', 3)
        for (const x of [-1, 0, 1]) ball(16 * x, front + 12, 166, 4, 3, 4, modelPalette[x + 1])
      }
      m.add(unit.faces, b.u, b.v, 0, turned ? -Math.PI / 2 : 0)
      return
    }

    box(0, 0, 45, w - 12, d - 9, 90, wood, 4)
    box(0, d / 2, 47, w - 24, 9, 67, oak, 4)
    ball(0, d / 2 + 7, 49, 11, 7, 8, '#ffbd38')
    box(0, -d / 2 + 7, (h - 18) / 2, w - 35, 14, h - 18, trim)
    pair((i) => box(i * (w / 2 - 9), 0, (h - 18) / 2, 16, d - 4, h - 18, wood, 3))
    box(0, 0, h - 9, w, d, 18, oak, 4)
    const inside = h - 108
    if (theme === 'books') {
      // The study shelves fill as goals are sorted during play.
      for (let i = 0; i < (spec.restoring && spec.layout === 'study' ? 0 : 11); i++) {
        const x = (i - 5) * 26,
          H = inside - 12 - ((i * 13) % 37),
          D = 83 + ((i * 7) % 18)
        box(x, 7, 90 + H / 2, 23, D, H, modelPalette[(i + index) % 8], 2)
        box(x, 6, 90 + H, 18, D - 9, 1, cream)
        box(x, 7 + D / 2, 90 + H * 0.66, 14, 2, 14, cream)
        box(x, 7 + D / 2, 103, 23, 2, 4, cream)
      }
    } else {
      // Built-in fabric bins are visually distinct from loose collectibles.
      for (let i = -1; i <= 1; i++) {
        box(i * 93, 9, 90 + inside * 0.35, 87, 104, inside * 0.7, i ? detail : accent, 6)
        box(i * 93, 61, 90 + inside * 0.43, 39, 4, 15, cream, 2)
        box(i * 93, 64, 90 + inside * 0.43, 26, 2, 4, trim)
      }
    }
    m.add(unit.faces, b.u, b.v, 0, turned ? -Math.PI / 2 : 0)
  }
  function centerpiece(b) {
    const { u, v, style: hero } = b
    if (hero === 'lamp') {
      if (spec.darkMode) lamp = { u, v, z: 237, radius: 755 }
      D(u, v, 10, 75, 20, trim, 75, 48)
      D(u, v, 20, 62, 12, goldWood, 62, 48)
      R(u, v, 24, u, v, 292, 11, wood)
      D(u, v, 260, 106, 122, spec.darkMode ? glow : '#ffca60', 60, 64)
      D(u, v, 195, 109, 8, cream, 109, 64)
      R(u + 43, v + 43, 216, u + 43, v + 43, 154, 2, trim)
      E(u + 43, v + 43, 151, 7, 7, 10, goldWood)
      return
    }
    if (hero === 'chandelier') {
      if (spec.darkMode) lamp = { u, v, z: 270, radius: 680 }
      // A floor-standing candelabrum fits the reserved height in the hall.
      D(u, v, 13, 87, 26, trim, 72)
      D(u, v, 31, 70, 14, goldWood, 42)
      D(u, v, 112, 19, 161, goldWood, 11)
      for (const h of [48, 145, 192]) E(u, v, h, 28, 28, 18, goldWood)
      for (let i = 0; i < 6; i++) {
        const x = Math.cos((i * Math.PI) / 3),
          y = Math.sin((i * Math.PI) / 3)
        R(u, v, 144, u + 81 * x, v + 81 * y, 174, 7, goldWood)
        R(u + 81 * x, v + 81 * y, 174, u + 92 * x, v + 92 * y, 203, 7, goldWood)
        D(u + 92 * x, v + 92 * y, 207, 14, 14, goldWood, 25)
        D(u + 92 * x, v + 92 * y, 235, 12, 46, cream)
        E(u + 92 * x, v + 92 * y, 270, 8, 8, 14, spec.darkMode ? glow : '#ffb438')
      }
      D(u, v, 230, 14, 65, cream)
      E(u, v, 281, 10, 10, 18, goldWood)
      return
    }
    B(u, v, 74, b.w, b.d, 148, accent, 11)
    B(u, v, b.z - 9, b.w, b.d, 18, oak, 4)
    B(u, v + b.d / 2, 89, 177, 6, 82, detail, 3)
    E(u, v + b.d / 2 + 6, 91, 12, 7, 8, goldWood)
  }
  const goldWood = '#f6aa31'
  for (const box of roomGeometry(spec)) {
    const { u, v, z, w, d, turns } = box
    if (z > 10) shadows.push([u + 20, v, 0, w * 0.79, d * 0.79, 0.32])
    if (!turns) {
      drawPart(box)
      continue
    }
    // Draw the original model first. Its facing details (arms, keys, shelves)
    // rotate together with the footprint, including a full half turn.
    const start = m.faces.length,
      firstShadow = shadows.length
    drawPart(turns % 2 ? { ...box, w: d, d: w } : box)
    function rotate([a, b, h]) {
      const [x, y] = turnOffset(a - u, b - v, turns)
      return [u + x, v + y, h]
    }
    for (let i = start; i < m.faces.length; i++) {
      const face = m.faces[i]
      for (let j = 1; j < face.length; j++) face[j] = rotate(face[j])
    }
    for (let i = firstShadow; i < shadows.length; i++) {
      const shadow = shadows[i]
      ;[shadow[0], shadow[1]] = rotate(shadow)
    }
  }
  function drawPart(b) {
    const { u, v, w, d, z, kind, style } = b
    const id = style ?? b.id
    if (b.id === 'hero' || ['lamp', 'chandelier'].includes(style)) {
      centerpiece(b)
      return
    }
    if (kind === 'cabinet' || style === 'washer') {
      shelf(b, style, d > w)
      return
    }
    if (id === 'chair-back' || id === 'sofa-back') {
      const couch = id === 'sofa-back'
      B(u, v, (z + 64) / 2, w, d, z - 64, couch ? sofa : trim, 11)
      if (!couch) {
        B(u + 12, v, 170, 9, d - 27, 122, wood, 4)
        B(u + 16, v, 170, 6, d - 44, 102, trim, 3)
        for (const sign of [-1, 1]) E(u + 20, v + sign * 64, 209, 4, 6, 6, goldWood)
      } else
        for (let j = -1; j <= 1; j++) {
          B(u + j * 173, v + 32, 198, 171, 56, 152, sofa, 23)
          for (const dx of [-38, 38]) E(u + j * 173 + dx, v + 60, 205, 7, 4, 7, detail)
        }
      return
    }
    if (id === 'chair-arm') {
      for (const sign of [-1, 1]) B(u + sign * (w / 2 - 10), v, (z - 17) / 2, 17, d - 4, z - 17, trim, 3)
      B(u, v, z - 9, w, d, 18, oak, 4)
      return
    }
    if (id === 'sofa-arm') {
      B(u, v, z / 2 + 8, w, d, z - 16, sofa, 16)
      return
    }
    if (id === 'pillows') {
      B(u, v, 68, w, d, 136, trim, 7)
      B(u, v, 137, w, d, 22, cream, 9)
      B(u, v - d / 2 + 8, 99, w, 16, 198, wood, 7)
      pair((s) => {
        B(u + (s * w) / 4, v + 5, 175, w / 2 - 18, d - 12, 54, cream, 23)
        B(u + (s * w) / 4, v + 5, 174, w / 2 - 19, d - 11, 4, detail, 2)
      })
      return
    }
    if (id === 'chair') {
      B(u, v, 61, w, d, 26, trim, 4)
      B(u, v, 88, w, d, 30, detail, 11)
      return
    }
    if (id === 'sofa') {
      B(u, v, 52, w, d, 74, sofa, 12)
      for (let i = -1; i <= 1; i++) B(u + (i * w) / 3, v, 106, w / 3, d, 36, detail, 13)
      pair((i) => pair((j) => B(u + i * 228, v + j * 70, 11, 31, 31, 22, trim)))
      return
    }
    if (kind === 'blocked') {
      landmark(m, b, spec, colors)
      return
    }
    if (kind !== 'bed' && kind !== 'table') {
      furnishing(m, b, spec, colors)
      return
    }
    const bed = kind === 'bed',
      thick = bed ? 73 : 24
    pair((i) =>
      pair((j) => {
        const x = u + i * (w / 2 - 26),
          y = v + j * (d / 2 - 26)
        B(x, y, (z - thick) / 2, 28, 28, z - thick, wood, 4)
        shadows.push([x, y, 0, 46, 46, 0.42])
      }),
    )
    B(u, v, z - thick + 5, w - 20, d - 20, 14, trim, 4)
    B(u, v, z - thick / 2 + 4, w, d, thick - 8, bed ? accent : oak, bed ? 24 : 5)
    if (bed) {
      B(u, v - d * 0.39, z - 9, w - 4, d * 0.22, 18, cream, 8)
      for (const k of [0.31, 0.36]) B(u, v - d * k, z - 0.3, w - 14, 6, 1, detail)
      for (let i = -2; i <= 2; i++)
        for (let j = 0; j < 4; j++) {
          const x = u + i * w * 0.18,
            y = v + (0.17 * j - 0.16) * d
          B(x, y, z - 0.32, 14, 14, 1, detail, 0, Math.PI / 4)
        }
      B(u, v + d / 2, z - 40, w - 36, 4, 9, detail, 2)
    } else {
      for (let i = -1; i <= 1; i++) B(u + (i * w) / 4, v, z - 0.44, 2, d - 20, 1, '#da914b')
      for (const sign of [-1, 1]) {
        B(u + sign * (w / 2 - 26), v, z - 35, 17, d - 49, 31, wood, 3)
        B(u, v + sign * (d / 2 - 26), z - 35, w - 49, 17, 31, wood, 3)
      }
    }
  }
  if (spec.layout === 'house' && !spec.isolated) decorateHouse(m, spec)
  // Grade only the scenery. Collectibles keep their matching colors in both renderers.
  if (spec.darkMode) {
    const palette = new Map([[glow, glow]])
    for (const face of m.faces) {
      const hex = face[0]
      if (!palette.has(hex)) {
        const rgb = parseInt(hex.slice(1), 16)
        const r = (rgb >> 16) * 0.46 + 8
        const g = ((rgb >> 8) & 255) * 0.51 + 9
        const b = (rgb & 255) * 0.65 + 30
        palette.set(hex, '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0'))
      }
      face[0] = palette.get(hex)
    }
  }
  return { ...m, shadows, lamp }
}

export { buildInterior }
