import { decor, placeGift } from './keepsakes.js'
import { furnitureBoxes } from './furniture.js'
import { fitsSupport, projectPoint, roomGeometry, surfaceAt } from './placement.js'

export const papers = ['Honey', 'Lagoon', 'Rose', 'Midnight']
const tones = ['honey', 'sea', 'rose', 'plum']
export const homeTone = (house) => tones[house.wall]
const legacy = [
  [440, 360],
  [973, 264],
  [387, 809],
  [1096, 674],
  [693, 537],
]
const milestones = [
  [4, 'Plants', 272, 132, 1],
  [9, 'Pip', 502, 815, 0],
  [12, 'Ducks', 648, 897, 0],
  [20, 'Balloons', 1045, 232, 3],
  [30, 'Gifts', 1100, 675, 5],
  [40, 'Teddies', 921, 928, 0],
]

// Use room coordinates so drops stay put across zoom, resize and reload.
export function findSpot(scene, id, x, y, limit = 135) {
  const boxes = roomGeometry(scene.spec)
  const occupied = [...scene.pieces, ...scene.spec.ornaments].filter((p) => p.id !== id)
  for (let distance = 0; distance <= limit; distance += 15) {
    const steps = Math.max(1, Math.ceil(distance * 0.36))
    for (let i = 0; i < steps; i++) {
      const angle = (i * 2 * Math.PI) / steps
      const a = Math.round(x + distance * Math.cos(angle)),
        b = Math.round(y + distance * Math.sin(angle))
      if (a < -380 || a > 1820 || b < 125 || b > 1320) continue
      const spot = surfaceAt(boxes, a, b)
      if (!spot || !fitsSupport(boxes, spot, 65)) continue
      if (
        occupied.every(({ position: { u, v, z } }) => {
          const [px, py] = projectPoint(u, v, z)
          return Math.hypot(u - spot.u, v - spot.v) >= 134 && Math.hypot(px - a, py - b) >= 142
        })
      )
        return spot
    }
  }
}
export function decoration(id, position = { u: 0, v: 0, z: 0 }) {
  return { ...decor(id), id, position, a: -40, size: 1.16 }
}
export function homeScene({ house, best }, party = false, lit = false) {
  const wins = Object.keys(best).length
  const scene = {
    spec: {
      index: 60,
      layout: 'house',
      furniture: furnitureBoxes(house.furniture, wins),
      tone: homeTone(house),
      view: 'day',
      wins,
      outfit: house.outfit,
      party,
      lit,
      ornaments: [],
    },
    pieces: [],
  }
  for (const [slot, id] of house.slots.entries()) {
    if (!id) continue
    const saved = house.positions[id]
    const position =
      (saved && findSpot(scene, id, ...saved, 0)) ||
      findSpot(scene, id, ...(legacy[slot] ?? legacy[4]), 600)
    if (position) scene.pieces.push(decoration(id, position))
  }
  // The birthday cake temporarily takes the coffee table.
  if (party) scene.pieces = scene.pieces.filter((p) => p.position.support !== 'coffee')
  for (const [at, name, x, y, variant] of milestones) {
    if (wins < at) continue
    const position = findSpot(scene, null, x, y, 410)
    if (position && !(party && position.support === 'coffee'))
      scene.spec.ornaments.push({ name, variant, position })
  }
  return scene
}
export function setDecoration(house, id, position) {
  const slot = house.slots.indexOf(id)
  if (!position) {
    if (slot >= 0) placeGift(house, null, slot)
    delete house.positions[id]
    return
  }
  const empty = house.slots.indexOf(null)
  if (slot < 0) placeGift(house, id, empty < 0 ? house.slots.length : empty)
  house.positions[id] = projectPoint(position.u, position.v, position.z)
  return decoration(id, position)
}
