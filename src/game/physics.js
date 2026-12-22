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

function rigidBody(p, r, releaseOnly = false) {
  const { w, d, h, round } = shapeFor(p)
  const [u, v, z] = p.offset
  const radius = r / unit
  const center = (h * radius) / 2
  const q = new Quaternion().setFromEuler(0, 0, (p.a * Math.PI) / 180)
  const body = new Body({
    mass: Math.max(0.09, Math.min(0.5, w * d * h * 0.55)),
    position: new Vec3(u / unit, v / unit, z / unit + center + 0.075 + 0.048 * p.layer),
    quaternion: q,
    angularDamping: 0.78,
    linearDamping: 0.69,
    fixedRotation: releaseOnly,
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

function simulate(group, radii, required, trial) {
  const world = new World({ gravity: new Vec3(0, 0, -9.81), allowSleep: true })
  world.defaultContactMaterial.friction = 0.72
  world.defaultContactMaterial.restitution = 0.065
  world.solver.iterations = 16
  world.addBody(new Body({ mass: 0, shape: new Plane() }))
  const parts = group.map((p, i) => {
    const part = rigidBody(p, radii[i])
    const b = part.body
    if (trial) {
      b.position.z -= 0.071 + 0.044 * p.layer
    } else if (!required && p.layer) {
      const sign = p.id % 2 ? 1 : -1
      b.angularVelocity.set(sign * 2.7, 1.3, -1.2)
      b.velocity.set(0.24 * sign, -0.12 * sign, 0)
    }
    return part
  })
  for (const { body } of parts) world.addBody(body)
  const frames = parts.map((part) => [frame(part)])
  for (let i = 1; i <= 165; i++) {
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
  let min = Infinity,
    max = -Infinity
  const point = ([x, y, z]) => {
    const v = q.vmult(new Vec3(x * r, y * r, z * r))
    min = Math.min(min, v.z)
    max = Math.max(max, v.z)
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
  return { grid, min, max }
}
// The engine decides which items topple. Refine the clearance of the
// collision proxies against the visible triangles and derive the actual
// cover relationships from the settled pile, never from the launch order.
function seat(group, radii, frames, required) {
  const table = new Map(),
    poses = []
  for (const [i, p] of group.entries()) {
    const track = frames[i],
      pose = track.at(-1),
      r = radii[i]
    const { grid, min, max } = surfaces(p, r, pose)
    let z = -min,
      base = null
    const contacts = new Map()
    for (const [key, { lo }] of grid) {
      const other = table.get(key)
      if (!other) continue
      const contact = other.z - lo
      contacts.set(other.index, Math.max(contacts.get(other.index) ?? -Infinity, contact))
      if (contact > z) {
        z = contact
        base = other.index
      }
    }
    const supports = []
    if (base != null && z + min > 1) {
      for (const [index, contact] of contacts)
        if (z - contact < 2.5 && poses[index].cover == null) supports.push(index)
    }
    if (required && p.layer && !supports.some((index) => group[index].cover === p.id)) return false
    // A landing leaning on the ground is still free to be picked up.
    if (!supports.length && z + min > 1) return false
    if (!supports.length) z = -min
    const layer = supports.length ? 1 + Math.max(...supports.map((j) => poses[j].layer)) : 0
    if (layer > p.layer) return false
    for (const j of supports) if (poses[j].layer === layer - 1) poses[j].cover = p.id
    const delta = z - pose.z
    for (const [j, f] of track.entries()) f.z += delta * Math.min(1, j / 9)
    const center = new Quaternion(...pose.rotation).vmult(new Vec3(0, 0, shapeFor(p).h * 0.5))
    const origin = [-center.x, -center.y, -min / r]
    const u = pose.u + center.x * r,
      v = pose.v + center.y * r
    poses.push({
      offset: [u, v, Math.max(0, z + min), p.size],
      origin,
      span: (max - min) / r,
      rotation: pose.rotation,
      layer,
    })
    for (const [key, { hi }] of grid) table.set(key, { z: hi + z, index: i })
  }
  // Orient the entire landing (including its flight) for the camera.
  // Bodies that rolled apart must not hide one another in projection.
  function root(i) {
    const above = poses[i].cover
    return above == null ? i : root(group.findIndex((p) => p.id === above))
  }
  const roots = poses.map((_, i) => root(i))
  let best = -1,
    turn = 0
  for (let a = 0; a < Math.PI * 2; a += Math.PI / 8) {
    const c = Math.cos(a),
      s = Math.sin(a)
    const centers = poses.map(({ offset: [u, v, z], span }, i) => [
      (c - s) * u - (s + c) * v,
      ((c + s) * u + (c - s) * v) * 0.5 - z - span * radii[i] * 0.5,
    ])
    let clearance = 1
    for (let i = 0; i < poses.length; i++)
      for (let j = 0; j < i; j++) {
        if (roots[i] === roots[j]) continue
        clearance = Math.min(
          clearance,
          Math.hypot(centers[i][0] - centers[j][0], centers[i][1] - centers[j][1]) /
            (radii[i] + radii[j]),
        )
      }
    if (clearance > best) {
      best = clearance
      turn = a
    }
    if (best === 1) break
  }
  if (turn) {
    const rot = new Quaternion().setFromEuler(0, 0, turn)
    function spin(x, y) {
      return [x * Math.cos(turn) - y * Math.sin(turn), x * Math.sin(turn) + y * Math.cos(turn)]
    }
    for (const [i, p] of poses.entries()) {
      for (const f of frames[i]) {
        ;[f.u, f.v] = spin(f.u, f.v)
        f.rotation = rot.mult(new Quaternion(...f.rotation)).toArray()
      }
      p.rotation = frames[i].at(-1).rotation
      ;[p.origin[0], p.origin[1]] = spin(...p.origin)
      ;[p.offset[0], p.offset[1]] = spin(...p.offset)
    }
  }
  for (const [i, p] of group.entries()) {
    delete p.cover
    Object.assign(p, poses[i])
    tracks.set(p, { track: frames[i], size: p.size })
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

export function dropPile(group, radii, required) {
  const launch = group.map((p) => p.offset.slice())
  for (let trial = 0; trial < 5; trial++) {
    if (trial) {
      // Try a new starting configuration, never pin or rotate a landed body.
      for (const [i, p] of group.entries()) {
        const [u, v, z] = launch[i]
        const scale = p.layer ? 0.65 - trial * 0.13 : 1
        p.offset = [u * scale, v * scale, z, p.size]
        p.a = -45 + (trial % 2 ? i * 4 : 0)
      }
    }
    const frames = simulate(group, radii, required, trial)
    if (seat(group, radii, frames, required)) return true
  }
  return false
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
