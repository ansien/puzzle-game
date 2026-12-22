import { Body, Box, Plane, Quaternion, Sphere, Vec3, World } from 'cannon-es'
import { pieceMesh } from '../render/models.js'
import { names } from './collectibles.js'

// Simulate in metres with Z up. Each pile has its own support plane at
// the furniture height. Packing keeps neighbouring piles out of its volume.
const unit = 220
const step = 1 / 90
const tracks = new WeakMap()
export const roundItems = new Set(['Balls', 'Yarn', 'Balloons', 'Apples', 'Limes'])
const shapes = new Map()
function shapeFor(p) {
  const key = p.k + ':' + !!p.side
  if (shapes.has(key)) return shapes.get(key)
  const verts = pieceMesh(names[p.k], p).flatMap((f) => f.slice(1))
  let w = 0,
    d = 0,
    h = 0
  for (const [x, y, z] of verts) {
    w = Math.max(w, Math.abs(x))
    d = Math.max(d, Math.abs(y))
    h = Math.max(h, z)
  }
  const round = roundItems.has(names[p.k])
  const result = { w, d, h, round }
  shapes.set(key, result)
  return result
}

function rigidBody(p, r, locked) {
  const { w, d, h, round } = shapeFor(p)
  const [u, v, z] = p.offset
  const radius = r / unit
  const center = (h * radius) / 2
  const q = new Quaternion().setFromEuler(0, 0, (p.a * Math.PI) / 180)
  const body = new Body({
    mass: Math.max(0.09, Math.min(0.5, w * d * h * 0.55)),
    position: new Vec3(u / unit, v / unit, z / unit + center + 0.075 + 0.048 * p.layer),
    quaternion: q,
    angularDamping: 0.94,
    linearDamping: 0.69,
    fixedRotation: locked,
    linearFactor: locked ? new Vec3(0, 0, 1) : new Vec3(1, 1, 1),
    sleepSpeedLimit: 0.09,
    sleepTimeLimit: 0.12,
  })
  if (round) {
    const ball = Math.min(radius, center)
    body.addShape(new Sphere(ball), new Vec3(0, 0, ball - center))
  } else if (['Socks', 'Shoes', 'Glasses'].includes(names[p.k])) {
    for (const sign of [-1, 1])
      body.addShape(
        new Box(new Vec3(w * radius * 0.4, d * radius * 0.88, center)),
        new Vec3(sign * w * radius * 0.51, 0, 0),
      )
  } else {
    const trim = h < 0.55 ? 0.97 : 0.82
    body.addShape(new Box(new Vec3(w * radius * trim, d * radius * trim, center)))
  }
  return { body, center }
}
function frame({ body, center }) {
  const q = body.quaternion
  const offset = q.vmult(new Vec3(0, 0, center))
  const { x, y, z } = body.position.vsub(offset)
  return { u: x * unit, v: y * unit, z: z * unit, rotation: q.toArray() }
}

function simulate(group, radii, locked) {
  const world = new World({ gravity: new Vec3(0, 0, -9.81), allowSleep: true })
  world.defaultContactMaterial.friction = 0.72
  world.defaultContactMaterial.restitution = 0.065
  world.solver.iterations = 16
  world.addBody(new Body({ mass: 0, shape: new Plane() }))
  const parts = group.map((p, i) => rigidBody(p, radii[i], locked || !p.layer))
  for (const { body } of parts) world.addBody(body)
  const frames = parts.map((part) => [frame(part)])
  for (let i = 1; i <= 72; i++) {
    world.step(step)
    if (i % 3 === 0) parts.forEach((part, j) => frames[j].push(frame(part)))
    if (i % 3 === 0 && parts.every(({ body }) => body.sleepState === Body.SLEEPING)) break
  }
  return frames
}

// Sample the actual triangles from above and below. A collision box around a
// soft toy or a pair of socks can contain air. Close that gap only where
// the rendered surfaces overlap, without changing the solved rotation.
function surfaces(p, r, pose) {
  const q = new Quaternion(...pose.rotation)
  const grid = new Map()
  const point = ([x, y, z]) => {
    const v = q.vmult(new Vec3(x * r, y * r, z * r))
    return [(v.x + pose.u) / 3, (v.y + pose.v) / 3, v.z]
  }
  function triangle([x, y, h], [a, b, c], [d, e, f]) {
    a -= x
    b -= y
    d -= x
    e -= y
    const det = a * e - b * d
    if (Math.abs(det) < 1e-7) return
    for (let i = Math.ceil(x + Math.min(0, a, d)); i <= x + Math.max(0, a, d); i++)
      for (let j = Math.ceil(y + Math.min(0, b, e)); j <= y + Math.max(0, b, e); j++) {
        const s = ((i - x) * e - (j - y) * d) / det,
          t = ((j - y) * a - (i - x) * b) / det
        if (s < 0 || t < 0 || s + t > 1) continue
        const z = h + s * (c - h) + t * (f - h)
        const key = i * 1024 + j
        const cell = grid.get(key)
        if (cell) {
          cell.lo = Math.min(cell.lo, z)
          cell.hi = Math.max(cell.hi, z)
        } else grid.set(key, { lo: z, hi: z })
      }
  }
  for (const [, a, b, c, d] of pieceMesh(names[p.k], p)) {
    const x = point(a),
      y = point(c)
    triangle(x, point(b), y)
    if (d) triangle(x, y, point(d))
  }
  return grid
}
function seat(group, radii, frames, retry = false) {
  const table = new Map()
  for (const [i, p] of group.entries()) {
    const pose = frames[i].at(-1)
    const grid = surfaces(p, radii[i], pose)
    let z = 0,
      below = -Infinity,
      shift = 0
    for (const [key, { lo }] of grid) {
      const other = table.get(key)
      if (other?.cover === p.id) below = Math.max(below, other.z - lo)
      z = Math.max(z, (other?.z ?? 0) - lo)
    }
    const previous = frames[i - 1]?.at(-1).z
    if (p.layer && (below < z - 0.1 || z <= previous + 0.1)) {
      if (!retry) return false
      // Thin parts can slip through each other (e.g. glasses). Align
      // an actual low point with a high point of the intended support.
      let high = -Infinity,
        low = Infinity,
        from,
        to
      for (const [key, cell] of table)
        if (cell.cover === p.id && cell.z > high) {
          high = cell.z
          to = key
        }
      for (const [key, cell] of grid)
        if (cell.lo < low) {
          low = cell.lo
          from = key
        }
      shift = to - from
      const du = Math.round(shift / 1024)
      for (const frame of frames[i]) {
        frame.u += du * 3
        frame.v += (shift - du * 1024) * 3
      }
      z = high - low
      for (const [key, { lo }] of grid) z = Math.max(z, (table.get(key + shift)?.z ?? 0) - lo)
    }
    const correction = (p.layer ? z : 0) - pose.z
    // Spread the mesh contact correction over the approach to impact.
    const track = frames[i]
    for (const [j, f] of track.entries()) f.z += correction * Math.min(1, j / 6)
    pose.z = p.layer ? z : 0
    for (const [key, { hi }] of grid) table.set(key + shift, { z: hi + pose.z, cover: p.cover })
  }
  return true
}

// On pickup the contacted pieces can rebound a little. On a cancelled
// drag the held piece falls back onto the support it came from.
export function release(p, radius, height, velocity = 0) {
  const world = new World({ gravity: new Vec3(0, 0, -9.81) })
  world.defaultContactMaterial.restitution = 0.22
  world.addBody(new Body({ shape: new Plane() }))
  const { body } = rigidBody({ ...p, offset: [0, 0, 0], layer: 0 }, radius, true)
  if (p.rotation) body.quaternion.set(...p.rotation)
  body.updateAABB()
  const rest = body.position.z - body.aabb.lowerBound.z
  body.position.z = rest + height / unit
  body.velocity.z = velocity
  world.addBody(body)
  const track = []
  for (let i = 0; i < 45; i++) {
    if (i % 3 === 0)
      track.push({
        ...p.position,
        z: p.position.z + Math.max(0, body.position.z - rest) * unit,
        rotation: p.rotation,
      })
    world.step(step)
    if (i > 4 && body.position.z < rest + 0.001 && Math.abs(body.velocity.z) < 0.06) break
  }
  track.push({ ...p.position, rotation: p.rotation })
  tracks.set(p, { track, size: p.size })
}

export function dropPile(group, radii) {
  if (group.length < 2) return
  let frames = simulate(group, radii, false)
  const unstable = frames.some((track, i) => {
    const {
      u,
      v,
      rotation: [x, y],
    } = track.at(-1)
    const [a, b] = group[i].offset
    return Math.hypot(u - a, v - b) > 0.33 * radii[i] || Math.hypot(x, y) > 0.28
  })
  if (unstable || !seat(group, radii, frames)) {
    // Retry an unstable deal with a tighter footprint. Constrain lateral
    // motion in narrow piles so a rolling item can't leave its puzzle.
    for (const p of group)
      if (p.layer) {
        p.offset[0] *= 0.4
        p.offset[1] *= 0.4
      }
    frames = simulate(group, radii, true)
    seat(group, radii, frames, true)
  }
  for (const [i, p] of group.entries()) {
    const track = frames[i]
    const { u, v, z, rotation } = track.at(-1)
    p.offset = [u, v, z, p.size]
    p.rotation = rotation
    tracks.set(p, { track, size: p.size })
  }
}

// Trajectories are transient. Saves, Undo and picking use the final poses.
export function takeFall(p) {
  const entry = tracks.get(p)
  tracks.delete(p)
  if (!entry) return
  const last = entry.track.at(-1)
  const scale = p.size / entry.size
  return entry.track.map(({ u, v, z, rotation }) => ({
    ...p,
    rotation,
    position: {
      ...p.position,
      u: p.position.u + (u - last.u) * scale,
      v: p.position.v + (v - last.v) * scale,
      z: p.position.z + (z - last.z) * scale,
    },
  }))
}
