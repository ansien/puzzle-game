import { homeFurniture } from './rooms.js'
import { floorPoint, projectPoint, fitsSupport, surfaceAt } from './placement.js'

// A positive quarter turn is clockwise in the room's floor projection.
export function turnOffset(u, v, turns) {
  if (turns === 1) return [-v, u]
  if (turns === 2) return [-u, -v]
  if (turns === 3) return [v, -u]
  return [u, v]
}
export function boxesAt(item, [u, v], turns = 0) {
  const anchor = item.parts[0]
  return item.parts.map((b) => {
    const [du, dv] = turnOffset(b.u - anchor.u, b.v - anchor.v, turns)
    const box = { ...b, u: u + du, v: v + dv }
    if (turns) box.turns = turns
    if (turns % 2) [box.w, box.d] = [b.d, b.w]
    return box
  })
}
export function furnitureBoxes(layout, wins, turns = {}) {
  return homeFurniture.flatMap((item) => {
    const point = layout[item.key]
    return point && item.wins <= wins ? boxesAt(item, point, turns[item.key]) : []
  })
}

function fitsRoom(parts, others) {
  const { u, v, z } = parts[0]
  if (Math.abs(u - v) > 1140 || (u + v) / 2 > 1280 || (u + v) / 2 < Math.max(145, z / 2)) return false
  return parts.every(
    (b) =>
      b.u >= b.w / 2 + 12 &&
      b.v >= b.d / 2 + 12 &&
      others.every((q) => {
        // The starting stool tucks just under the curved edge of the coffee table.
        const gap =
          (b.id === 'coffee' && q.id === 'stool') || (b.id === 'stool' && q.id === 'coffee') ? 12 : 0
        return (
          Math.abs(b.u - q.u) + gap >= (b.w + q.w) / 2 || Math.abs(b.v - q.v) + gap >= (b.d + q.d) / 2
        )
      }),
  )
}

// Check the final arrangement as a whole. Two tables can trade places.
export function restoreLayout(saved, wins, turns = {}) {
  const layout = {}
  const boxes = []
  for (const item of homeFurniture) {
    if (item.wins > wins) continue
    const {
      key,
      parts: [anchor],
    } = item
    const point = saved?.[key]
    if (key !== 'coffee' && (point === null || (item.wins && !point))) continue
    const valid = Array.isArray(point) && point.length === 2 && point.every(Number.isSafeInteger)
    if (!valid && item.wins) continue
    const pos = valid ? point : [anchor.u, anchor.v]
    const parts = boxesAt(item, pos, turns[key])
    if (saved && !fitsRoom(parts, boxes)) {
      for (const id of Object.keys(turns)) delete turns[id]
      return restoreLayout(null, wins)
    }
    layout[key] = pos
    boxes.push(...parts)
  }
  // An explicit null distinguishes packed starter furniture from older saves.
  for (const item of homeFurniture) if (!item.wins) layout[item.key] ??= null
  return layout
}

export function cargo(scene, key) {
  return scene.pieces.filter((p) => p.position.support === key)
}

// Keep all collectible silhouettes reachable and on the same support.
// Coordinates move by whole projected pixels, including half-unit tabletops.
export function findMove(scene, item, x, y, limit = 180, turns = scene.spec.turns?.[item.key] ?? 0) {
  if (item.wins > scene.spec.wins) return
  const boxes = scene.spec.furniture
  const old = boxes.find((b) => b.id === item.key)
  const others = boxes.filter((b) => b.key !== item.key)
  const [u0, v0] = floorPoint(x, y)
  const carried = cargo(scene, item.key)
  const delta = (turns - (old?.turns ?? 0) + 4) % 4
  const fixed = scene.pieces.filter((p) => p.position.support !== item.key)
  for (let distance = 0; distance <= limit; distance += distance < 180 ? 18 : 36) {
    const steps = Math.max(1, Math.ceil(distance * (distance < 180 ? 0.28 : 0.16)))
    for (let i = 0; i < steps; i++) {
      const angle = (i * 2 * Math.PI) / steps
      const u = Math.round(u0 + distance * Math.cos(angle))
      let v = Math.round(v0 + distance * Math.sin(angle))
      if (old && (u + v - old.u - old.v) % 2) v++
      if (old && limit > 180 && Math.hypot(u - old.u, v - old.v) < 100) continue
      const parts = boxesAt(item, [u, v], turns)
      if (!fitsRoom(parts, others)) continue
      const next = others.concat(parts)
      function clear({ position: p }, du = 0, dv = 0) {
        const [px, py] = projectPoint(p.u + du, p.v + dv, p.z)
        if (px < -380 || px > 1820 || py < 125 || py > 1320) return false
        const hit = surfaceAt(next, px, py)
        return hit?.support === p.support && fitsSupport(next, hit, 65)
      }
      if (!fixed.every((p) => clear(p))) continue
      const positions = {}
      const occupied = fixed.slice()
      if (
        !carried.every((p) => {
          const [du, dv] = turnOffset(p.position.u - old.u, p.position.v - old.v, delta)
          const a = u + du,
            b = v + dv
          if (!clear(p, a - p.position.u, b - p.position.v)) return false
          const [px, py] = (positions[p.id] = projectPoint(a, b, p.position.z))
          const fits = occupied.every(({ position: q }) => {
            const [sx, sy] = projectPoint(q.u, q.v, q.z)
            return Math.hypot(a - q.u, b - q.v) >= 134 && Math.hypot(px - sx, py - sy) >= 142
          })
          occupied.push({ position: { u: a, v: b, z: p.position.z } })
          return fits
        })
      )
        continue
      return { point: [u, v], positions, turns }
    }
  }
}
