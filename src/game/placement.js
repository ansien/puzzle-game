import { dropPile, roundItems } from './physics.js'
import { roomWidth } from '../render/camera.js'
import { roomGeometry } from './rooms.js'
import { names } from './collectibles.js'
import { itemMesh, pieceMesh } from '../render/models.js'
// Oblique orthographic projection. U and V run along the floorboards,
// Z measures height above the floor. All distances are in room units.
function projectPoint(u, v, z = 0) {
  return [720 + u - v, (u + v) / 2 - z]
}
function floorPoint(x, y, z = 0) {
  return [y + z + (x - 720) / 2, y + z - (x - 720) / 2]
}

const flatItems = new Set(
  'Notebooks Photos Letters Books Envelopes Cards Stamps Maps Tickets Shirts Shorts Socks Towels Scarves Passports Scrolls Mats Circuits Dominoes Flags Calculators Rulers'.split(
    ' ',
  ),
)

const uprightItems = new Set(
  'Cameras Bags Mugs Teddies Plants Bottles Jars Milk Cans Perfume Candles Robots Lanterns Paintbrushes Kettlebells Trophies Teapots Pears Peppers Bulbs Pines Birds Pawns Hourglasses Goblets Helmets'.split(
    ' ',
  ),
)
const softItems = new Set(
  'Shirts Shorts Socks Towels Scarves Teddies Mittens Hats Bags Bows Slippers Pillows Headbands'.split(
    ' ',
  ),
)
const fragileItems = new Set(
  'Mugs Plants Cans Bottles Candles Jars Milk Flasks Jam Perfume Bowls Tea Plates Teapots Bulbs Mirrors Hourglasses'.split(
    ' ',
  ),
)
const smallItems = new Set(
  'Keys Cookies Remotes Watches Buttons Coins Glasses Bolts Seeds Clips Erasers Macarons Pears Berries Bees Acorns Rings Pearls'.split(
    ' ',
  ),
)
// Fruit fills its disc, while the can's spout and handle span half of it.
const itemRadii = { Apples: 29, Limes: 25, Cherries: 29, Cans: 70, Bottles: 32, Flowers: 44 }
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

const defaultArea = { width: roomWidth, height: 1460 }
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
  return [
    x,
    y -
      (p.span != null
        ? Math.max(0.18, p.span * 0.47)
        : p.side
          ? 0.4
          : Math.max(0.22, height(p) * 0.45)) *
        r,
    3 * r,
  ]
}
function contactRadius(p) {
  const name = names[p.k]
  return p.size * (itemRadii[name] ?? (smallItems.has(name) ? 41 : uprightItems.has(name) ? 46 : 54))
}
// Use a real piece for the cabinet display so picking, dragging and Undo all
// work normally. Move it toward the front to clear the goal cards above it.
function placeDisplayItem(spec, pieces, first = spec.items[0]) {
  const cabinet = roomGeometry(spec).find((b) => b.id === 'hero' && b.kind === 'cabinet')
  if (!cabinet) return
  const p =
    pieces.find((p) => p.pile == null && p.k === first && p.v === spec.index % 8) ??
    pieces.find((p) => p.pile == null && p.k === first)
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
  const [, y, side] = piecePose(spec, p)
  p.size *= Math.min(1, 115 / (58 - y + side / 2))
  delete p.anchor
  delete p.offset
  return p.id
}
// Tight local bounds of a normalized mesh. The broad phase uses the
// enclosing disc. Thin objects can use the gaps between those discs.
const modelBounds = new Map()
function footprint(p) {
  const name = names[p.k]
  const key = p.side ? name + '-side' : name
  if (!modelBounds.has(key)) {
    let w = 0,
      d = 0
    for (const [, ...points] of pieceMesh(name, { ...p, v: 0 }))
      for (const [x, y] of points) {
        w = Math.max(w, Math.abs(x))
        d = Math.max(d, Math.abs(y))
      }
    modelBounds.set(key, { w, d })
  }
  const { w, d } = modelBounds.get(key),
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
  // A settled stack can spread behind its anchor. Check every piece against
  // both walls, including those that rolled away during the drop.
  if (spot.kind === 'floor' && Math.min(spot.u, spot.v) < r + 24) return false
  for (const b of boxes) {
    const u = Math.abs(spot.u - b.u),
      v = Math.abs(spot.v - b.v)
    if (spot.support === b.id) {
      if (b.kind === 'round' && 2 * r >= Math.min(b.w, b.d)) return false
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
// Find a spare surface for Move Aside. A clear footprint alone can still hide a key
// behind an upright object, so leave space between projected centers too.
function dropTargets(spec, pieces, p, area = defaultArea) {
  const { floor, tops } = roomSpots(spec, area),
    boxes = roomGeometry(spec)
  const shape = footprint(p),
    fragile = fragileItems.has(names[p.k])
  const others = pieces
    .filter((q) => q.id !== p.id)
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
          (spot.support === q.spot.support &&
            !separate(shape, q.shape, spot.u - q.spot.u, spot.v - q.spot.v)),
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
    furnish(spec, run.pieces, random, area, false, run.goals[0])
  } else if (previous.width !== area.width || previous.height !== area.height) {
    for (const p of run.pieces) {
      p.anchor ??= { position: p.position, size: p.size, area: previous }
    }
    furnish(spec, run.pieces.slice(), random, area, true)
  }
  run.area = area
}

// Mesh heights are invariant across colour variants. Stack in room units,
// then move or scale the entire group together when the viewport changes.
const heights = new Map()
export function height(p) {
  const key = p.k + (p.side ? 1000 : 0)
  if (!heights.has(key)) {
    let h = 0
    for (const [, ...face] of pieceMesh(names[p.k], p))
      for (const point of face) h = Math.max(h, point[2])
    heights.set(key, h)
  }
  return heights.get(key)
}
function arrange(group, random) {
  const fork = group[1]?.layer === 0
  const required = group.some((p) => p.required)
  let rise = 0,
    forward = 0
  const sign = random() < 0.5 ? 1 : -1
  for (const [i, p] of group.entries()) {
    if (
      (required &&
        p.cover != null &&
        (height(p) > 1.1 || names[p.k] === 'Glasses') &&
        !roundItems.has(names[p.k])) ||
      height(p) > 3.4
    )
      p.side = true
    const base = height(p)
    p.a = -45 + (random() - 0.5) * (base > 1 ? 72 : 132)
    p.size = (1.09 + random() * 0.13) * Math.min(1, 2.4 / base)
    if (fork && i === 1) p.size = group[0].size
    const r = contactRadius(p)
    const spread =
      fork && !p.layer
        ? (i ? 1 : -1) * r * 1.43
        : !p.layer
          ? 0
          : sign * (p.layer % 2 ? 1 : -0.55) * (random() * 0.36 + 0.28) * r
    const x = required ? spread : spread * 1.38
    p.offset = [forward + x / 2, forward - x / 2, rise, p.size]
    if (fork && !i) continue
    const h = base * r
    rise += h
    forward += Math.min(0.22 * r, h * 0.3)
  }
  if (group.length > 1 && !dropPile(group, group.map(contactRadius), required)) return false
  for (const p of group) delete p.required
  return true
}
export function settlePiles(pieces, random) {
  const groups = new Map()
  for (const p of pieces)
    if (p.pile != null) {
      if (!groups.has(p.pile)) groups.set(p.pile, [])
      groups.get(p.pile).push(p)
    }
  for (const group of groups.values()) {
    group.sort((a, b) => a.layer - b.layer || a.id - b.id)
    if (!arrange(group, random)) return false
  }
  return true
}
function furnish(spec, pieces, random, area = defaultArea, resizing = false, firstGoal) {
  const { floor, tops } = roomSpots(spec, area),
    boxes = roomGeometry(spec)
  const allSpots = floor.concat(tops)
  const placed = []
  const piles = new Map()
  const display = resizing
    ? pieces.find((p) => p.anchor.position.support === 'hero')?.id
    : placeDisplayItem(spec, pieces, firstGoal)
  for (const p of pieces) {
    if (p.id === display) {
      if (resizing) {
        p.position = p.anchor.position
        p.size = p.anchor.size
      }
      const [x, y, size] = piecePose(spec, p)
      placed.push({ x, y, size, spot: p.position, shape: footprint(p) })
      continue
    }
    const key = p.pile ?? p.id
    if (!piles.has(key)) piles.set(key, [])
    piles.get(key).push(p)
  }
  const groups = [...piles.values()]
  for (const group of groups) {
    group.sort((a, b) => a.layer - b.layer || a.id - b.id)
    if (!resizing && !group[0].offset) arrange(group, random)
  }
  function extent(group) {
    return group.length * 40 + Math.max(...group.map((p) => contactRadius(p)))
  }
  groups.sort((a, b) => extent(b) - extent(a))
  // Give each wing a share of the stacks and keep a loose opening match
  // near the center. This preference yields to visibility and safe support.
  const preferred = new Map()
  if (!resizing) {
    const opening = groups.find((g) => g.length === 1 && g[0].k === firstGoal)
    if (opening) {
      groups.splice(groups.indexOf(opening), 1)
      groups.unshift(opening)
      preferred.set(opening, 0)
    }
    let i = 0
    for (const g of groups) if (g !== opening) preferred.set(g, [-1, 1, 0, 0][i++ % 4])
  }
  // A dense deal may run out of floor before the last item. Try the
  // whole board again a little smaller instead of making that item tiny.
  const reserved = placed.length
  for (const scale of [1, 0.92, 0.84, 0.76]) {
    placed.length = reserved
    if (!groups.every((group) => placeGroup(group, scale))) continue
    for (const p of pieces) delete p.offset
    if (!resizing) pieces.sort((a, b) => a.position.z - b.position.z)
    return
  }
  throw Error('No clear support in ' + spec.title)

  function placeGroup(group, scale) {
    const first = group[0],
      fragile = group.some((p) => fragileItems.has(names[p.k]))
    const soft = group.some((p) => softItems.has(names[p.k]))
    let selected, targetX, targetY
    if (resizing) {
      const { position, area: from } = first.anchor
      const [x, y] = projectPoint(position.u, position.v, position.z)
      targetX = position.z ? x : 720 + ((x - 720) * area.width) / from.width
      targetY = position.z ? y : ((y + 60) * area.height) / from.height - 60
    }
    for (let attempt = 0; attempt < 8 && !selected; attempt++) {
      const factor = scale * 0.89 ** attempt
      const parts = group.map((p) => {
        const [u, v, z, size] = p.offset ?? [0, 0, 0, p.anchor.size]
        p.size = resizing ? p.anchor.size * factor : size * factor
        const shape = footprint(p)
        const [, y, side] = piecePose(spec, { ...p, position: { u: 0, v: 0, z: 0 } })
        return { p, u: u * factor, v: v * factor, z: z * factor, shape, dy: y, size: side }
      })
      // Use the original relative offsets on resize, including separated
      // lower items that remain after removing a shared cover.
      if (resizing)
        for (const part of parts) {
          for (const axis of ['u', 'v', 'z'])
            part[axis] = (part.p.anchor.position[axis] - first.anchor.position[axis]) * factor
        }
      function candidate(spot) {
        if (fragile && (spot.kind === 'seat' || spot.kind === 'bed')) return
        let clearance = 1.5
        const next = []
        for (const part of parts) {
          const { shape, size, dy } = part
          const u = spot.u + part.u,
            v = spot.v + part.v,
            z = spot.z + part.z
          const x = 720 + u - v,
            y = (u + v) / 2 - z + dy
          if (!inPlayArea(area, x, y, size) || !fitsSupport(boxes, { ...spot, u, v, z }, shape.r)) return
          if ((part.u || part.v) && surfaceAt(boxes, x, y - dy + part.z)?.support !== spot.support)
            return
          for (const q of placed) {
            if (spot.support === q.spot.support && !separate(shape, q.shape, u - q.spot.u, v - q.spot.v))
              return
            // A large object on a raised surface can hide a small one
            // behind it even when their average spacing looks sufficient.
            const distance2 = (x - q.x) ** 2 + (y - q.y) ** 2
            if (distance2 < (0.46 * Math.max(size, q.size)) ** 2) return
            const dist = distance2 / ((size + q.size) * 0.5) ** 2
            if (dist < 0.27) return
            clearance = Math.min(clearance, dist)
          }
          next.push({ spot: { ...spot, u, v, z }, shape, x, y, size })
        }
        return { next, clearance }
      }
      if (resizing) {
        if (
          !attempt &&
          group.every((p) => p.anchor.area.width === area.width && p.anchor.area.height === area.height)
        ) {
          selected = {
            next: group.map((p, i) => {
              const [x, y, size] = piecePose(spec, { ...p, position: p.anchor.position })
              return { spot: p.anchor.position, x, y, size, shape: parts[i].shape }
            }),
          }
          break
        }
        let best = Infinity
        for (const spot of allSpots) {
          const distance =
            (720 + spot.u - spot.v - targetX) ** 2 + ((spot.u + spot.v) / 2 - spot.z - targetY) ** 2
          if (distance >= best) continue
          const entry = candidate(spot)
          if (entry) {
            selected = entry
            best = distance
          }
        }
        continue
      }
      let best = -1
      for (let trial = 0; trial < 120; trial++) {
        const pool = trial % 5 && tops.length ? tops : floor
        const spot = pool[Math.floor(random() * pool.length)]
        const entry = candidate(spot)
        if (!entry) continue
        const priority =
          spot.kind === 'floor'
            ? 1
            : soft && ['seat', 'bed'].includes(spot.kind)
              ? 10
              : group.length > 1
                ? 8
                : 4
        const offset = spot.u - spot.v
        const zone = Math.abs(offset) < area.width * 0.255 ? 0 : Math.sign(offset)
        const weight =
          group === groups[0] && preferred.get(group) === 0 && Math.abs(offset) < 395
            ? 50
            : zone === preferred.get(group)
              ? zone
                ? 5
                : 3
              : 1
        // Prefer neighbors close enough to form clusters. The candidate
        // checks still protect the hit area and each physical footprint.
        const cluster = 1 / (1 + Math.abs(entry.clearance - 0.57))
        const score = cluster * priority * weight * (0.8 + random() * 0.4)
        if (score > best) {
          best = score
          selected = entry
        }
      }
      if (!selected)
        for (const spot of allSpots) {
          selected = candidate(spot)
          if (selected) break
        }
    }
    if (!selected) return false
    for (const [i, p] of group.entries()) p.position = selected.next[i].spot
    placed.push(...selected.next)
    return true
  }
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
  furnish,
  piecePose,
  smallItems,
  flatItems,
}
