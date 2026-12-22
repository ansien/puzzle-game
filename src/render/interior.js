import { meshBuilder } from './mesh.js'
import { modelPalette } from './models.js'
import { schemes } from '../game/scenes.js'
import { roomGeometry } from '../game/rooms.js'
import { environment } from './environments.js'
import { landmark } from './landmarks.js'
import { furnishing } from './furnishings.js'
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
  const colors = { wall, accent, detail, wood, oak, cream, trim, ink }
  environment(m, spec, colors)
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
    const body = theme === 'washer' || theme === 'fridge'
    const finish = body ? cream : wood
    box(0, 0, 45, w - 12, d - 9, 90, finish, 4)
    box(0, d / 2, 47, w - 24, 9, 67, body ? detail : oak, 4)
    ball(0, d / 2 + 7, 49, 11, 7, 8, '#ffbd38')
    box(0, -d / 2 + 7, (h - 18) / 2, w - 35, 14, h - 18, trim)
    pair((i) => box(i * (w / 2 - 9), 0, (h - 18) / 2, 16, d - 4, h - 18, finish, 3))
    box(0, 0, h - 9, w, d, 18, body ? detail : oak, 4)
    const inside = h - 108
    if (body) {
      box(0, 0, 90 + inside / 2, w - 32, d, inside, cream, 3)
      if (theme === 'washer') {
        unit.rod(0, d / 2, 112, 0, d / 2 + 13, 112, 82, ink, 24)
        unit.rod(0, d / 2 + 12, 112, 0, d / 2 + 19, 112, 65, '#629cb8', 24)
        ball(-22, d / 2 + 20, 134, 25, 5, 12, '#b3e8ec')
      }
      for (let i = 0; i < 3; i++) ball(92 + i * 18, d / 2 + 4, h - 36, 6, 5, 6, modelPalette[i])
    } else if (theme === 'piano') {
      box(0, 0, h / 2, w - 20, d, h - 19, ink)
      for (let i = 0; i < 18; i++) box((i - 8.5) * 16, d / 2, 127, 15, 51, 13, cream)
    } else {
      if (theme === 'books') {
        for (let i = 0; i < 11; i++) {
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
    }
    m.add(unit.faces, b.u, b.v, 0, turned ? -Math.PI / 2 : 0)
  }
  function centerpiece(b) {
    const { u, v, style: hero } = b
    if (hero === 'lamp') {
      D(u, v, 10, 75, 20, trim, 75, 48)
      D(u, v, 20, 62, 12, goldWood, 62, 48)
      R(u, v, 24, u, v, 292, 11, wood)
      D(u, v, 260, 106, 122, '#ffca60', 60, 64)
      D(u, v, 195, 109, 8, cream, 109, 64)
      R(u + 43, v + 43, 216, u + 43, v + 43, 154, 2, trim)
      E(u + 43, v + 43, 151, 7, 7, 10, goldWood)
      return
    }
    if (hero === 'chandelier') {
      R(u, v, 60, u, v, 762, 5, goldWood)
      for (let i = 0; i < 6; i++) {
        const x = u + 86 * Math.cos(i * 1.047),
          y = v + 86 * Math.sin(i * 1.047)
        R(u, v, 79, x, y, 126, 5, goldWood)
        D(x, y, 146, 11, 40, cream)
        E(x, y, 171, 7, 7, 13, goldWood)
      }
      return
    }
    B(u, v, 74, b.w, b.d, 148, accent, 11)
    B(u, v, b.z - 9, b.w, b.d, 18, oak, 4)
    B(u, v + b.d / 2, 89, 177, 6, 82, detail, 3)
    E(u, v + b.d / 2 + 6, 91, 12, 7, 8, goldWood)
  }
  const goldWood = '#f6aa31'
  for (const b of roomGeometry(spec)) {
    const { u, v, w, d, z, kind, style } = b
    const id = style ?? b.id
    if (z > 10) shadows.push([u + 20, v, 0, w * 0.79, d * 0.79, 0.32])
    if (b.id === 'hero' || ['lamp', 'chandelier'].includes(style)) {
      centerpiece(b)
      continue
    }
    if (kind === 'cabinet' || style === 'washer') {
      shelf(b, style, d > w)
      continue
    }
    if (id === 'chair-back' || id === 'sofa-back') {
      const couch = id === 'sofa-back'
      B(u, v, (z + 64) / 2, w, d, z - 64, couch ? sofa : trim, 11)
      if (!couch) B(u - 10, v, 182, 14, d - 22, 111, accent, 6)
      else for (let j = -1; j <= 1; j++) B(u + j * 172, v + 17, 200, 170, 54, 148, sofa, 25)
      continue
    }
    if (id === 'chair-arm') {
      for (const sign of [-1, 1]) B(u + sign * (w / 2 - 10), v, (z - 17) / 2, 17, d - 4, z - 17, trim, 3)
      B(u, v, z - 9, w, d, 18, oak, 4)
      continue
    }
    if (id === 'sofa-arm') {
      B(u, v, z / 2 + 8, w, d, z - 16, sofa, 16)
      continue
    }
    if (id === 'pillows') {
      B(u, v, 74, w, d, 148, wood, 6)
      pair((s) => B(u + (s * w) / 4, v, 175, w / 2 - 18, d - 12, 54, cream, 26))
      continue
    }
    if (id === 'chair') {
      pair((i) => pair((j) => shadows.push([u + 74 * i, v + 90 * j, 0, 31, 31, 0.45])))
      B(u, v, 61, w, d, 26, trim, 4)
      B(u, v, 88, w, d, 30, detail, 11)
      continue
    }
    if (id === 'sofa') {
      B(u, v, 52, w, d, 74, sofa, 12)
      for (let i = -1; i <= 1; i++) B(u + (i * w) / 3, v, 106, w / 3, d, 36, detail, 13)
      pair((i) => pair((j) => B(u + i * 228, v + j * 70, 11, 31, 31, 22, trim)))
      continue
    }
    if (kind === 'blocked') {
      landmark(m, b, spec, colors)
      continue
    }
    if (kind !== 'bed' && kind !== 'table') {
      furnishing(m, b, spec, colors)
      continue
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
    if (!bed) for (let i = -1; i <= 1; i++) B(u + (i * w) / 4, v, z - 0.44, 1.5, d - 20, 1, '#da914b')
  }
  return { ...m, shadows }
}

export { buildInterior }
