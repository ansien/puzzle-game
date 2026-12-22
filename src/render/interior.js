import { names } from '../game/collectibles.js'
import { meshBuilder } from './mesh.js'
import { itemMesh, modelPalette } from './models.js'
import { schemes } from '../game/scenes.js'
import { roomGeometry } from '../game/placement.js'
function buildInterior(spec, area) {
  const m = meshBuilder(),
    { box: B, egg: E, disc: D, rod: R, hoop: H } = m
  const shadows = [],
    wood = '#d47d39',
    trim = '#a2532d',
    oak = '#eda75b',
    cream = '#ffedc8',
    ink = '#413951'
  const [wall, accent, detail] = schemes[spec.tone].split(' ').map((x) => '#' + x)
  const { index, hero, view } = spec
  const night = ['night', 'stars', 'space', 'dark', 'theatre', 'grid'].includes(view)
  const garden = [
    'garden',
    'meadow',
    'pines',
    'hills',
    'street',
    'snow',
    'reef',
    'sea',
    'ocean',
    'cloud',
    'pool',
    'dusk',
    'runway',
  ].includes(view)
  const floor = garden
    ? view === 'snow'
      ? '#d8edff'
      : ['sea', 'ocean'].includes(view)
        ? '#ffcd7c'
        : '#94ca69'
    : night
      ? '#93738b'
      : '#e9b875'
  const sofa = index === 2 ? '#40b99c' : accent
  const pair = (fn) => {
    fn(-1)
    fn(1)
  }
  const prop = (model, x, y, z, size, v = 0, a = -0.58) => m.add(itemMesh(model, v), x, y, z, a, size)
  // Room corner, woodwork and an inset multi-pane window.
  B(3000, 3000, -10.48, 6000, 6000, 20, floor)
  if (!garden) {
    for (let i = 1; i < 34; i++) {
      B(i * 85, 1800, -1.4, 1.8, 3600, 2, night ? '#896982' : '#c6905e')
      for (let j = 1; j <= 6; j++)
        B(i * 85 - 42, j * 480 - (i % 3) * 130, -1.38, 84, 1.6, 2, night ? '#896982' : '#c6905e')
    }
  }
  const sky = night ? '#383765' : garden ? '#82d9f6' : wall
  B(-10, 3000, 1300, 20, 6000, 2600, sky)
  B(3000, -10, 1300, 6000, 20, 2600, sky)
  if (garden) {
    for (let i = 0; i < 15; i++) {
      const j = i * 198 + 58
      E(-29, j, 20, 46, 150, 129 + (i % 3) * 65, '#71b970')
      E(j, -29, 30, 150, 46, 167 + (i % 4) * 30, '#5ca66a')
      B(j, 6, 54, 171, 12, 108, oak, 6)
      B(6, j, 54, 12, 171, 108, oak, 6)
    }
  } else {
    B(3000, 6, 26, 6000, 12, 52, wood)
    B(6, 3000, 26, 12, 6000, 52, wood)
    B(9, 9, 1100, 18, 18, 2200, oak)
    for (const v of [551, 1290]) {
      B(6, v, 443, 12, 481, 338, wood)
      B(13, v, 443, 5, 455, 308, night ? '#6365ae' : '#9ae2f6')
      B(18, v, 443, 9, 14, 310, cream)
      B(18, v, 429, 8, 454, 12, cream)
      B(23, v, 276, 46, 522, 21, oak, 5)
      pair((i) => B(28, v + i * 215, 466, 33, 58, 381, detail, 14))
    }
    for (const u of [508, 790, 1190]) {
      B(u, 8, 442, 207, 16, 226, wood, 5)
      B(u, 18, 442, 181, 6, 202, cream)
      B(u, 23, 442, 148, 5, 164, accent)
      E(u + 28, 28, 478, 30, 6, 30, '#ffcb46')
      E(u - 29, 29, 400, 44, 7, 30, detail)
    }
  }
  // The rug is woven flush with the walking plane.
  if (!garden) {
    const [u, v] = [686, 703]
    for (const [r, col] of [
      [506, trim],
      [500, index === 0 ? '#36a8a0' : detail],
      [476, cream],
      [470, index === 0 ? '#36a8a0' : detail],
    ]) {
      D(u, v, -0.5 - (r - 470) * 0.008, r, 1, col, r, 96)
    }
  }
  function shelf(b, theme, turned) {
    // Build against the rear wall, rotate the entire assembly for the side wall.
    const unit = meshBuilder(),
      { box: box, egg: ball } = unit
    const w = turned ? b.d : b.w,
      d = turned ? b.w : b.d,
      h = b.z
    const body = theme === 'washer' || theme === 'fridge' || theme === 'freezer'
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
      const books = ['books', 'shelf', 'cubbies', 'rack', 'drawers', 'ladder'].includes(theme)
      if (books) {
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
    if (b.kind !== 'cabinet' && (theme === 'shelf' || theme === 'tree' || theme === 'herbs')) {
      unit.add(itemMesh('Plants', 3), -50, 0, h, 0, 51)
    } else if (b.kind !== 'cabinet' && theme !== 'washer') {
      box(0, 0, h + 16, 172, 108, 32, detail, 6)
      box(0, 0, h + 36, 176, 112, 11, accent, 3)
      box(0, 55, h + 17, 42, 3, 14, cream)
    }
    m.add(unit.faces, b.u, b.v, 0, turned ? -Math.PI / 2 : 0)
  }
  function centerpiece(b) {
    const { u, v } = b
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
    if (hero === 'washer' || hero === 'fridge') {
      shelf(b, hero, false)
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
    B(u, v, 149, b.w, b.d, 18, oak, 4)
    B(u, v + b.d / 2, 89, 177, 6, 82, detail, 3)
    E(u, v + b.d / 2 + 6, 91, 12, 7, 8, goldWood)
    const feature = {
      plant: 'Plants',
      robot: 'Robots',
      chemistry: 'Flasks',
      teapot: 'Tea',
      jet: 'Planes',
      sailboat: 'Boats',
      cones: 'Cones',
      moon: 'Moons',
      balloon: 'Balloons',
      bowtree: 'Gifts',
      deck: 'Records',
      pendulum: 'Watches',
      auto: 'Trucks',
      hamper: 'Bags',
      binocular: 'Binoculars',
      drums: 'Spools',
      feeder: 'Seeds',
      cauldron: 'Bowls',
      treasure: 'Coins',
      scissors: 'Scissors',
      stand: 'Apples',
      cooker: 'Bowls',
    }
    prop(feature[hero] || names[spec.items[0]], u, v, 158, 81, index % 8)
  }
  const goldWood = '#f6aa31'
  for (const b of roomGeometry(spec)) {
    const { u, v, w, d, z, id, kind } = b
    if (z > 10 && kind !== 'blocked') shadows.push([u + 20, v, 0, w * 0.85, d * 0.85, 0.32])
    if (id === 'left' || id === 'right') {
      shelf(b, spec[id], id === 'left')
      continue
    }
    if (id === 'hero') {
      centerpiece(b)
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
    if (kind === 'mat') {
      B(u, v, z / 2, w, d, z, accent)
      continue
    }
    if (kind === 'round') {
      m.profile(
        u,
        v,
        0,
        oak,
        [
          [z - 23, 0],
          [z - 23, w / 2, d / 2],
          [z, w / 2, d / 2],
          [z, 0],
        ],
        48,
      )
      D(u, v, 10, 85, 20, trim)
      D(u, v, z / 2, 49, z - 38, wood, 32)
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
  // Furnish the outer walls and foreground visible on wider displays.
  // Keep scenery outside the playable strip even at its nearest corner.
  function planter(u, v, r) {
    D(u, v, r * 0.65, r * 0.68, r * 1.3, cream, r)
    D(u, v, r * 1.28, r * 1.05, r * 0.22, accent)
    D(u, v, r * 1.4, r * 0.92, r * 0.05, trim)
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4,
        x = Math.cos(a) * r,
        y = Math.sin(a) * r,
        h = r * (2.2 + i * 0.11)
      R(u, v, r * 1.4, u + x, v + y, h, r * 0.035, '#479356')
      E(u + x, v + y, h, r * 0.44, r * 0.42, r * 0.7, i % 2 ? '#68b964' : '#96cb4e', 16)
    }
    shadows.push([u, v, 0, r * 1.4, r * 1.4, 0.4])
  }
  function bench(u, v, angle) {
    const seat = meshBuilder()
    pair((x) => pair((y) => seat.box(x * 205, y * 80, 34, 26, 26, 68, trim, 5)))
    seat.box(0, 0, 72, 476, 223, 46, wood, 9)
    seat.box(0, -95, 179, 478, 54, 211, wood, 12)
    pair((i) => {
      seat.box(i * 104, 18, 119, 204, 182, 54, detail, 23)
      seat.box(i * 104, -63, 213, 204, 58, 150, accent, 28)
      seat.box(i * 226, 0, 140, 38, 227, 135, wood, 13)
      seat.box(i * 226, 0, 204, 44, 234, 25, oak, 10)
      seat.box(i * 136, 12, 190, 113, 70, 95, cream, 29, i * 0.28)
    })
    m.add(seat.faces, u, v, 0, angle)
    shadows.push([u, v, 0, 355, 305, 0.4])
  }
  const extra = ((area?.width ?? 1040) - 1040) / 2
  bench(144, 1120 + extra, -Math.PI / 2)
  planter(140, 805 + extra, 72)
  planter(1370 + extra, 157, 86)
  if (index !== 1 && index !== 2)
    shelf({ u: 1040 + extra, v: 100, w: 320, d: 162, z: 225 }, 'books', false)
  if (garden) {
    planter(640, 1530 + extra, 95)
    planter(1650 + extra, 740, 124)
  } else {
    shelf({ u: 597, v: 1570 + extra, w: 173, d: 350, z: 209 }, 'herbs', true)
    bench(1650 + extra, 642, -Math.PI)
    planter(1075, 2070 + extra, 103)
    planter(1990 + extra, 1100, 91)
  }
  return { ...m, shadows }
}

export { buildInterior }
