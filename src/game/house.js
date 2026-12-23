import { decor, placeGift, originalSpot } from './keepsakes.js'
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

// Use room coordinates so drops stay put across zoom, resize and reload.
export function findSpot(scene, id, x, y, limit = 135) {
  const boxes = roomGeometry(scene.spec)
  const occupied = scene.pieces.filter((p) => p.id !== id)
  for (let distance = 0; distance <= limit; distance += 15) {
    const steps = Math.max(1, Math.ceil(distance * 0.36))
    for (let i = 0; i < steps; i++) {
      const angle = (i * 2 * Math.PI) / steps
      const a = limit === 0 ? x : Math.round(x + distance * Math.cos(angle)),
        b = limit === 0 ? y : Math.round(y + distance * Math.sin(angle))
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
export function decoration(id, position = { u: 0, v: 0, z: 0 }, turns = {}) {
  return { ...decor(id), id, position, a: -40 + 90 * (turns[position.support] ?? 0), size: 1.16 }
}
export function homeScene({ house, best }, party = false, lit = false) {
  const wins = Object.keys(best).length
  const scene = {
    spec: {
      index: 60,
      layout: 'house',
      furniture: furnitureBoxes(house.furniture, wins, house.turns),
      turns: house.turns,
      tone: homeTone(house),
      view: 'day',
      wins,
      outfit: house.outfit,
      party,
      lit,
    },
    pieces: [],
  }
  for (const [slot, id] of house.slots.entries()) {
    if (!id) continue
    const saved = house.positions[id]
    const position =
      (saved && findSpot(scene, id, ...saved, 0)) ||
      findSpot(scene, id, ...(originalSpot(id) ?? legacy[slot] ?? legacy[4]), 600)
    if (position) scene.pieces.push(decoration(id, position, house.turns))
  }
  // The birthday cake temporarily takes the coffee table.
  if (party) scene.pieces = scene.pieces.filter((p) => p.position.support !== 'coffee')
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
  return decoration(id, position, house.turns)
}
