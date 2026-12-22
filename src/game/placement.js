import { surfaces } from './scenes.js'
import { names } from './collectibles.js'
import { itemMesh } from '../render/models.js'
// Oblique orthographic projection. U and V run along the floorboards,
// Z measures height above the floor. All distances are in room units.
function projectPoint(u, v, z = 0) {
  return [720 + u - v, (u + v) / 2 - z]
}
function floorPoint(x, y, z = 0) {
  return [y + z + (x - 720) / 2, y + z - (x - 720) / 2]
}

const flatItems = new Set(
  'Notebooks Photos Letters Books Envelopes Cards Stamps Maps Tickets Shirts Shorts Socks Towels Scarves'.split(
    ' ',
  ),
)
const uprightItems = new Set(
  'Cameras Bags Mugs Teddies Plants Bottles Jars Milk Cans Perfume Candles Robots Lanterns Paintbrushes'.split(
    ' ',
  ),
)
const softItems = new Set('Shirts Shorts Socks Towels Scarves Teddies Mittens Hats Bags Bows'.split(' '))
const groundLayouts = new Set(['court', 'mat', 'floor', 'stage', 'boardwalk', 'cloud'])
const fragileItems = new Set(
  'Mugs Plants Cans Bottles Candles Jars Milk Flasks Jam Perfume Bowls Tea'.split(' '),
)
const smallItems = new Set('Keys Cookies Remotes Watches Buttons Coins Glasses Bolts Seeds'.split(' '))
// Fruit fills its disc, while the can's spout and handle span half of it.
const itemRadii = { Apples: 29, Limes: 25, Cherries: 29, Cans: 70, Bottles: 32, Flowers: 44 }
// Each record describes a physical footprint in U,V. Its upper face is
// the only playable support unless explicitly blocked.
function roomGeometry(spec) {
  const i = spec.index,
    boxes = []
  const add = (id, u, v, w, d, z, kind) => {
    const b = { id, u, v, w, d, z, kind }
    boxes.push(b)
    return b
  }
  const block = (id, u, v, w, d, z) => add(id, u, v, w, d, z, 'blocked')
  if (i === 2) {
    add('sofa', 431, 233, 524, 202, 124, 'seat')
    block('sofa-back', 431, 94, 604, 76, 281)
    for (const sign of [-1, 1]) block('sofa-arm', 431 + 282 * sign, 233, 40, 202, 190)
    add('main', 480, 686, 348, 408, 108, 'table')
  } else if (i === 1) {
    add('main', 465, 535, 456, 622, 147, 'bed')
    block('pillows', 465, 147, 456, 154, 202)
  } else if (i === 0) {
    add('main', 489, 629, 398, 515, 164, 'table')
  } else {
    const floor = groundLayouts.has(spec.layout)
    surfaces(spec.layout).forEach(({ x, y, w, h, kind }, j) => {
      const [u, v] = floorPoint(x, y, floor ? 4 : 136)
      add(
        'surface' + j,
        u,
        v,
        kind === 'shelf' ? w - 44 : w,
        h,
        floor ? 4 : 136,
        floor ? 'mat' : kind === 'desk' ? 'table' : kind,
      )
    })
  }
  if (i !== 1 && (i < 3 || (!groundLayouts.has(spec.layout) && surfaces(spec.layout).length === 1))) {
    const b = boxes.find((b) => b.kind === 'table' || b.kind === 'round')
    const u = b.u + b.w / 2 + 142,
      v = b.v
    add('chair', u, v, 168, 158, 103, 'seat')
    block('chair-back', u + 97, v, 26, 202, 251)
    for (const s of [-1, 1]) block('chair-arm', u, v + s * 90, 168, 22, 171)
  }
  // The cabinet tops nearest the play area can hold loose items.
  add('left', 102, i === 2 ? 552 : 480, 180, 339, 203, 'cabinet')
  const corner = i === 2 || i === 1
  add('right', i === 2 ? 907 : i === 1 ? 882 : 492, 102, 330, 180, 203, corner ? 'blocked' : 'cabinet')
  if (i !== 1 && i !== 2) {
    if (['lamp', 'washer', 'fridge', 'chandelier'].includes(spec.hero))
      block('hero', 186, 166, 224, 225, 291)
    else add('hero', 186, 166, 224, 225, 158, 'cabinet')
  }
  return boxes
}

// Intersect a viewing ray with the furniture. Moving one unit up the
// ray adds one to U, V and Z. A side hit conceals the floor behind it.
function surfaceAt(boxes, x, y) {
  const [u, v] = floorPoint(x, y)
  let nearest = 0,
    hit = null
  for (const box of boxes) {
    const a = box.u - u,
      b = box.v - v
    let enter, exit
    if (box.kind === 'round') {
      const rx = 4 / box.w ** 2,
        ry = 4 / box.d ** 2
      const middle = (a * rx + b * ry) / (rx + ry)
      const r2 = (1 - rx * (middle - a) ** 2 - ry * (middle - b) ** 2) / (rx + ry)
      if (r2 < 0) continue
      enter = middle - Math.sqrt(r2)
      exit = middle + Math.sqrt(r2)
    } else {
      enter = Math.max(a - box.w / 2, b - box.d / 2)
      exit = Math.min(a + box.w / 2, b + box.d / 2)
    }
    const z = Math.min(exit, box.z)
    if (z > nearest && z >= enter) {
      nearest = z
      hit = box
    }
  }
  if (hit && (nearest < hit.z || hit.kind === 'blocked')) return null
  return {
    u: u + nearest,
    v: v + nearest,
    z: nearest,
    support: hit?.id || 'floor',
    kind: hit?.kind || 'floor',
  }
}

const defaultArea = { width: 1040, height: 1460 }
const availableSpots = new Map()
function roomSpots(spec, area) {
  const key = [spec.index, area.width, area.height].join(':')
  if (availableSpots.has(key)) return availableSpots.get(key)
  const boxes = roomGeometry(spec),
    floor = [],
    tops = []
  const reach = area.width / 2 - 30
  for (let y = 17; y <= area.height - 70; y += 13)
    for (let x = 720 - reach; x <= 720 + reach; x += 13) {
      const spot = surfaceAt(boxes, x, y)
      // Reserve the small corner cabinet for a single opening goal item.
      if (!spot || spot.support === 'hero') continue
      if (!spot.z && y < 95 + Math.abs(x - 720) * 0.5) continue
      if (spot.z) {
        const b = boxes.find((b) => b.id === spot.support)
        if (Math.abs(spot.u - b.u) > b.w / 2 - 19 || Math.abs(spot.v - b.v) > b.d / 2 - 19) continue
      }
      if (spot.z) tops.push(spot)
      else floor.push(spot)
    }
  if (availableSpots.size >= 3) availableSpots.delete(availableSpots.keys().next().value)
  availableSpots.set(key, { floor, tops })
  return { floor, tops }
}

function piecePose(spec, p) {
  const { u, v, z } = p.position
  const [x, y] = projectPoint(u, v, z)
  const r = contactRadius(p)
  return [x, y - (uprightItems.has(names[p.k]) ? 0.76 : 0.27) * r, 3 * r]
}
function contactRadius(p) {
  const name = names[p.k]
  return p.size * (itemRadii[name] ?? (smallItems.has(name) ? 41 : uprightItems.has(name) ? 46 : 54))
}
// Use a real piece for the cabinet display so picking, dragging and Undo all
// work normally. Move it toward the front to clear the goal cards above it.
function placeDisplayItem(spec, pieces, id) {
  const cabinet = roomGeometry(spec).find((b) => b.id === 'hero' && b.kind === 'cabinet')
  if (!cabinet) return
  const p =
    id == null
      ? (pieces.find((p) => p.k === spec.items[0] && p.v === spec.index % 8) ??
        pieces.find((p) => p.k === spec.items[0]))
      : pieces.find((p) => p.id === id)
  if (!p) return
  const { u, v, z, kind } = cabinet
  p.position = { u: u + 40, v: v + 40, z, kind, support: cabinet.id }
  p.a = -45
  p.size = 1
  // At -45 degrees the model's local Y axis projects straight down.
  let height = 0
  for (const [, ...points] of itemMesh(names[p.k], p.v))
    for (const [, y, h] of points) height = Math.max(height, h - y / Math.SQRT2)
  p.size = Math.min(1, 110 / (height * contactRadius(p)))
  delete p.anchor
  return p.id
}
// Tight local bounds of a normalized mesh. The broad phase uses the
// enclosing disc. Thin objects can use the gaps between those discs.
const modelBounds = new Map()
function footprint(p) {
  const name = names[p.k]
  if (!modelBounds.has(name)) {
    let w = 0,
      d = 0
    for (const [, ...points] of itemMesh(name, 0))
      for (const [x, y] of points) {
        w = Math.max(w, Math.abs(x))
        d = Math.max(d, Math.abs(y))
      }
    modelBounds.set(name, { w, d })
  }
  const { w, d } = modelBounds.get(name),
    r = contactRadius(p),
    a = (p.a * Math.PI) / 180
  return { w: w * r, d: d * r, x: Math.cos(a), y: Math.sin(a), r }
}
function separate(a, b, u, v) {
  if (u * u + v * v >= (a.r + b.r) ** 2) return true
  const c = Math.abs(a.x * b.x + a.y * b.y),
    s = Math.abs(a.x * b.y - a.y * b.x)
  return (
    Math.abs(a.x * u + a.y * v) >= a.w + b.w * c + b.d * s ||
    Math.abs(a.x * v - a.y * u) >= a.d + b.d * c + b.w * s ||
    Math.abs(b.x * u + b.y * v) >= b.w + a.w * c + a.d * s ||
    Math.abs(b.x * v - b.y * u) >= b.d + a.d * c + a.w * s
  )
}
function fitsSupport(boxes, spot, r) {
  for (const b of boxes) {
    const u = Math.abs(spot.u - b.u),
      v = Math.abs(spot.v - b.v)
    if (spot.support === b.id) {
      if (b.kind === 'round') {
        if ((u / (b.w / 2 - r)) ** 2 + (v / (b.d / 2 - r)) ** 2 > 1) return false
      } else if (u + r > b.w / 2 || v + r > b.d / 2) return false
    } else if (b.z > spot.z && Math.max(0, u - b.w / 2) ** 2 + Math.max(0, v - b.d / 2) ** 2 < r * r)
      return false
  }
  return true
}
function inPlayArea(area, x, y, size) {
  return (
    y - size / 2 >= -58 &&
    y + size / 2 <= area.height - 62 &&
    Math.abs(x - 720) + size / 2 <= area.width / 2 - 2
  )
}
// Compute once per pickup. A clear footprint alone can still hide a key
// behind an upright object, so leave space between projected centers too.
function dropTargets(spec, pieces, p, area = defaultArea) {
  const { floor, tops } = roomSpots(spec, area),
    boxes = roomGeometry(spec)
  const shape = footprint(p),
    fragile = fragileItems.has(names[p.k])
  const others = pieces
    .filter((q) => q !== p)
    .map((q) => {
      const [x, y, size] = piecePose(spec, q)
      return { x, y, size, shape: footprint(q), spot: q.position }
    })
  const targets = []
  for (const spot of floor.concat(tops)) {
    if (fragile && (spot.kind === 'seat' || spot.kind === 'bed')) continue
    const [x, y, size] = piecePose(spec, { ...p, position: spot })
    if (!inPlayArea(area, x, y, size) || !fitsSupport(boxes, spot, shape.r)) continue
    if (
      others.some(
        (q) =>
          (x - q.x) ** 2 + (y - q.y) ** 2 < ((size + q.size) * 0.29) ** 2 ||
          (spot.z === q.spot.z && !separate(shape, q.shape, spot.u - q.spot.u, spot.v - q.spot.v)),
      )
    )
      continue
    targets.push({ x, y, spot })
  }
  return targets
}
// Preserve the original deal across rotation and browser bar changes. Only
// floor positions scale with the play area. Furniture stays in room units.
function fitToArea(spec, run, area = defaultArea, random = Math.random) {
  const previous = run.area ?? defaultArea
  if (!run.pieces[0]?.position) {
    furnish(spec, run.pieces, random, area)
  } else if (previous.width !== area.width || previous.height !== area.height) {
    for (const p of run.pieces) {
      p.anchor ??= { position: p.position, size: p.size, area: previous }
    }
    furnish(spec, run.pieces.slice(), random, area, true)
  }
  run.area = area
}

function furnish(spec, pieces, random, area = defaultArea, resizing = false) {
  const { floor, tops } = roomSpots(spec, area),
    boxes = roomGeometry(spec)
  const allSpots = floor.concat(tops)
  // Place the widest objects before the little ones fill the gaps.
  const placed = []
  pieces.sort((a, b) => {
    if (resizing) {
      const byHeight = b.anchor.position.z - a.anchor.position.z
      if (byHeight) return byHeight
    }
    return contactRadius({ ...b, size: 1 }) - contactRadius({ ...a, size: 1 })
  })
  for (const p of pieces) {
    const name = names[p.k],
      upright = uprightItems.has(name)

    let targetX, targetY
    if (resizing) {
      const { position, size, area: from } = p.anchor
      p.size = size
      const [x, y] = projectPoint(position.u, position.v, position.z)
      targetX = position.z ? x : 720 + ((x - 720) * area.width) / from.width
      targetY = position.z ? y : ((y + 60) * area.height) / from.height - 60
    } else {
      p.a = -45 + (random() - 0.5) * (upright ? 77 : 144)
      p.size = (0.94 + random() * 0.2) * Math.min(1, Math.sqrt(81 / pieces.length))
    }
    let selected
    for (let attempt = 0; attempt < 6 && !selected; attempt++) {
      if (attempt) p.size *= 0.87
      const shape = footprint(p)
      function candidate(spot) {
        if (!fitsSupport(boxes, spot, shape.r)) return
        if ((spot.kind === 'seat' || spot.kind === 'bed') && fragileItems.has(name)) return
        const [x, y, size] = piecePose(spec, { position: spot, k: p.k, size: p.size })
        if (!inPlayArea(area, x, y, size)) return
        let clearance = 1.5
        for (const q of placed) {
          if (spot.z === q.spot.z && !separate(shape, q.shape, spot.u - q.spot.u, spot.v - q.spot.v))
            return
          const dist = ((x - q.x) ** 2 + (y - q.y) ** 2) / ((size + q.size) * 0.5) ** 2
          if (dist < clearance) clearance = dist
        }
        if (clearance) return { spot, x, y, size, shape, clearance }
      }
      if (resizing) {
        // Check the exact anchor first. Returning to the original viewport
        // should also restore off-grid positions from older saves.
        let best = Infinity
        for (let i = -1; i < allSpots.length && best > 0; i++) {
          const spot = i < 0 ? p.anchor.position : allSpots[i]
          const dx = 720 + spot.u - spot.v - targetX
          const dy = (spot.u + spot.v) / 2 - spot.z - targetY
          const distance = dx * dx + dy * dy
          if (distance >= best) continue
          const next = candidate(spot)
          if (!next) continue
          best = distance
          selected = next
        }
        continue
      }
      let best = -1
      for (let trial = 0; trial < 48; trial++) {
        const pool = trial % 3 === 0 && tops.length ? tops : floor
        const spot = pool[Math.floor(random() * pool.length)]
        const next = candidate(spot)
        if (!next) continue
        const priority =
          spot.kind === 'cabinet'
            ? 2.8
            : spot.kind === 'seat' && softItems.has(name)
              ? 2.4
              : spot.z > 8 && (fragileItems.has(name) || flatItems.has(name))
                ? 1.8
                : spot.z > 8
                  ? 1.18
                  : 1
        const score = next.clearance * priority * (0.8 + random() * 0.4)
        if (score > best) {
          best = score
          selected = next
        }
      }
      if (!selected) {
        for (const spot of allSpots) {
          selected = candidate(spot)
          if (selected) break
        }
      }
    }
    if (!selected) throw Error('No clear support in ' + spec.title)
    p.position = selected.spot
    placed.push(selected)
  }
  if (resizing) return
  placeDisplayItem(spec, pieces)
  // Keep a stable order for keyboard traversal and hints.
  const depth = ({ u, v, z }) => u + v + z
  pieces.sort((a, b) => depth(a.position) - depth(b.position))
}

export {
  projectPoint,
  roomGeometry,
  surfaceAt,
  contactRadius,
  footprint,
  separate,
  fitsSupport,
  dropTargets,
  fitToArea,
  placeDisplayItem,
  furnish,
  piecePose,
  smallItems,
  flatItems,
}
