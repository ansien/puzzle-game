import { modelNames as names } from '../game/collectibles.js'
import { meshBuilder, addPieceMesh } from './mesh.js'
import { pieceMesh } from './models.js'
import { buildInterior } from './interior.js'
import { projectPoint, contactRadius } from '../game/placement.js'
// Software rasterization keeps the standalone game independent of GPU support.
// For a fixed pixel the ray is (u0+t,v0+t,t), so interpolated height is depth.
function roomRenderer(canvas, camera, spec, pieces, density, samples = 2) {
  // A null canvas requests only visible IDs for a tiny touch region.
  const ctx = canvas?.getContext('2d', { alpha: !!spec.preview })
  // Four independent color, depth and object samples per output pixel.
  // Resolve only after shading and outlining, including on partial redraws.
  const W = Math.ceil(camera.width * density),
    H = Math.ceil(camera.height * density)
  if (canvas) {
    canvas.width = W
    canvas.height = H
  }
  density *= samples
  const stride = W * samples,
    rows = H * samples
  const frame = ctx?.createImageData(W, H),
    pixels = frame && new Uint32Array(frame.data.buffer)
  const depth = new Float32Array(stride * rows).fill(-1e6),
    color = new Uint32Array(stride * rows),
    ids = new Int16Array(stride * rows)
  const X = (x) => (x - camera.left) * density,
    Y = (y) => (y - camera.upper) * density
  const clamp = (v) => Math.min(255, Math.max(0, v)) | 0
  const rgb = (r, g, b) => 0xff000000 | (clamp(b) << 16) | (clamp(g) << 8) | clamp(r)
  function light(p, f, k = 0) {
    return rgb((p & 255) * f + k, ((p >> 8) & 255) * f + k * 0.7, ((p >> 16) & 255) * f + k * 0.5)
  }
  function pigment(hex) {
    return rgb(
      parseInt(hex.slice(1, 3), 16),
      parseInt(hex.slice(3, 5), 16),
      parseInt(hex.slice(5, 7), 16),
    )
  }
  let left = 0,
    right = stride,
    top = 0,
    bottom = rows,
    id = 0,
    casting = false
  const shade = new Uint8Array(stride * rows)
  let lamp = null,
    normalU,
    normalV,
    normalZ
  function illuminate(paint, x, y, z) {
    // Invert the isometric projection at this sample's actual surface height.
    const halfX = (camera.left + x / density - 720) / 2
    const mid = camera.upper + y / density + z
    const du = lamp.u - mid - halfX,
      dv = lamp.v - mid + halfX,
      dz = lamp.z - z
    const d2 = du * du + dv * dv + dz * dz
    const fade = 1 - d2 / (lamp.radius * lamp.radius)
    if (fade <= 0) return paint
    const facing = Math.max(0, (normalU * du + normalV * dv + normalZ * dz) / Math.sqrt(d2 + 6400))
    const warmth = fade * fade * (0.32 + 0.68 * facing)
    // Approximate the GPU's linear-light addition in the packed sRGB buffer.
    const r = paint & 255,
      g = (paint >> 8) & 255,
      b = (paint >> 16) & 255
    return rgb(r + (r * 0.7 + 67) * warmth, g + (g * 0.36 + 32) * warmth, b + (b * 0.1 + 8) * warmth)
  }
  function triangle(ax, ay, az, bx, by, bz, cx, cy, cz, paint) {
    const x0 = Math.max(left, Math.ceil(Math.min(ax, bx, cx))),
      x1 = Math.min(right - 1, Math.floor(Math.max(ax, bx, cx)))
    const y0 = Math.max(top, Math.ceil(Math.min(ay, by, cy))),
      y1 = Math.min(bottom - 1, Math.floor(Math.max(ay, by, cy)))
    if (x1 < x0 || y1 < y0) return
    bx -= ax
    by -= ay
    cx -= ax
    cy -= ay
    const det = bx * cy - cx * by
    if (Math.abs(det) < 1e-7) return
    const ux = cy / det,
      uy = -cx / det,
      vx = -by / det,
      vy = bx / det
    for (let y = y0; y <= y1; y++) {
      let u = (x0 - ax) * ux + (y - ay) * uy,
        v = (x0 - ax) * vx + (y - ay) * vy,
        i = y * stride + x0
      for (let x = x0; x <= x1; x++, i++, u += ux, v += vx) {
        if (u < -0.00001 || v < -0.00001 || u + v > 1.00001) continue
        const z = az + (bz - az) * u + (cz - az) * v
        if (casting) {
          if (!shade[i] && Math.abs(z - depth[i]) < (ids[i] ? 6 : 0.51)) {
            shade[i] = 1
            color[i] = light(color[i], 0.78, 4)
          }
          continue
        }
        if (Math.fround(z) < depth[i]) continue
        color[i] = lamp ? illuminate(paint, x, y, z) : paint
        depth[i] = z
        ids[i] = id
      }
    }
  }
  function mesh(faces) {
    for (const [hex, a, b, c, d] of faces) {
      let paint = 0
      if (canvas) {
        const u = b[0] - a[0],
          v = b[1] - a[1],
          w = b[2] - a[2]
        const j = c[0] - a[0],
          k = c[1] - a[1],
          l = c[2] - a[2]
        let nx = v * l - w * k,
          ny = w * j - u * l,
          nz = u * k - v * j
        // Collapsed profile rings at poles are single triangles.
        if (!nx && !ny && !nz && d) {
          nx = k * (d[2] - a[2]) - l * (d[1] - a[1])
          ny = l * (d[0] - a[0]) - j * (d[2] - a[2])
          nz = j * (d[1] - a[1]) - k * (d[0] - a[0])
        }
        const norm = Math.hypot(nx, ny, nz)
        if (!norm) continue
        const dir = Math.sign(nx + ny + nz) / norm
        if (lamp) {
          normalU = nx * dir
          normalV = ny * dir
          normalZ = nz * dir
        }
        const sun = (-nx * 0.19 + ny * 0.46 + nz * 0.83) * dir
        if (spec.shiny) {
          const shine = Math.max(0, (-nx * 0.12 + ny * 0.61 + nz * 0.78) * dir) ** 16
          paint = light(pigment(hex), 0.72 + 0.45 * sun, 8 + 130 * shine)
        } else {
          paint = light(pigment(hex), 0.82 + 0.29 * sun, 6 + Math.max(0, sun - 0.74) * 39)
        }
      }
      const ax = X(720 + a[0] - a[1]),
        ay = Y((a[0] + a[1]) / 2 - a[2])
      const cx = X(720 + c[0] - c[1]),
        cy = Y((c[0] + c[1]) / 2 - c[2])
      triangle(
        ax,
        ay,
        a[2],
        X(720 + b[0] - b[1]),
        Y((b[0] + b[1]) / 2 - b[2]),
        b[2],
        cx,
        cy,
        c[2],
        paint,
      )
      if (d)
        triangle(
          ax,
          ay,
          a[2],
          cx,
          cy,
          c[2],
          X(720 + d[0] - d[1]),
          Y((d[0] + d[1]) / 2 - d[2]),
          d[2],
          paint,
        )
    }
  }
  function shadow(u, v, z, w, d, strength) {
    const x = X(720 + u - v),
      y = Y((u + v) / 2 - z),
      r = (w + d) * density
    for (let j = Math.max(top, Math.floor(y - r / 2)); j < Math.min(bottom, y + r / 2); j++) {
      for (let i = Math.max(left, Math.floor(x - r)); i < Math.min(right, x + r); i++) {
        const n = j * stride + i
        if (Math.abs(depth[n] - z) > 1) continue
        const a = (j - y) / density,
          b = (i - x) / density / 2
        const t = 1 - ((a + b) / w) ** 2 - ((a - b) / d) ** 2
        if (t > 0) color[n] = light(color[n], 1 - strength * t * t)
      }
    }
  }
  if (!canvas) {
    mesh(spec.faces)
    for (const p of pieces) {
      id = p.id + 1
      mesh(makeModel(p).faces)
    }
    return ids
  }
  const room = spec.preview ? { faces: spec.preview, shadows: [] } : buildInterior(spec)
  if (spec.preview) id = 1
  lamp = room.lamp
  mesh(room.faces)
  lamp = null
  for (const args of room.shadows) shadow(...args)
  const base = color.slice(),
    ground = depth.slice()
  function makeModel(p) {
    const { u, v, z } = p.position,
      [x, y] = projectPoint(u, v, z)
    const model = meshBuilder(),
      r = contactRadius(p)
    addPieceMesh(model, pieceMesh(names[p.k], p), p, u, v, z, r)
    return {
      id: p.id + 1,
      x: X(x),
      y: Y(y),
      faces: model.faces,
      shadow: [u, v, z, 1.18 * r, 1.17 * r, 0.29],
    }
  }
  const models = pieces.map(makeModel)
  let decorations
  function decorate(faces) {
    decorations = faces
    render(null)
  }
  function render(removed, added) {
    const index = removed == null ? -1 : models.findIndex((m) => m.id === removed + 1)
    const pad = Math.ceil(245 * density)
    if (removed === null) {
      left = top = 0
      right = stride
      bottom = rows
    }
    if (index >= 0 || added) {
      const m = added || models.splice(index, 1)[0]
      if (added) models.push(m)
      left = Math.max(0, Math.floor((m.x - pad) / samples) * samples)
      right = Math.min(stride, Math.ceil((m.x + pad) / samples) * samples)
      top = Math.max(0, Math.floor((m.y - pad) / samples) * samples)
      bottom = Math.min(rows, Math.ceil((m.y + pad) / samples) * samples)
    }
    if (removed === null || index >= 0 || added) {
      for (let y = top; y < bottom; y++) {
        const a = y * stride + left,
          b = y * stride + right
        color.set(base.subarray(a, b), a)
        depth.set(ground.subarray(a, b), a)
        ids.fill(0, a, b)
      }
    }
    if (decorations) {
      id = 0
      mesh(decorations)
    }
    shade.fill(0)
    for (const m of models) {
      if (m.x + pad < left || m.x - pad > right || m.y + pad < top || m.y - pad > bottom) continue
      id = m.id
      shadow(...m.shadow)
      // Project each face along the light ray onto its supporting plane.
      const z = m.shadow[2]
      function cast([x, y, h]) {
        const t = h - z
        return [X(720 + x - y + t * 0.52), Y((x + y) / 2 - z + t * 0.06), z]
      }
      casting = true
      for (const [, a, b, c, d] of m.faces) {
        const p = cast(a),
          q = cast(c)
        triangle(...p, ...cast(b), ...q, 0)
        if (d) triangle(...p, ...q, ...cast(d), 0)
      }
      casting = false
      mesh(m.faces)
    }
    // At icon scale a single pixel can span several units on a sloped face.
    // Scale the depth cutoff so a continuous surface doesn't become ink.
    const depthCutoff = spec.preview ? Math.max(4, 1.5 / density) : 4
    const edge = Math.max(1, Math.round(density * 1.6)),
      ink = rgb(72, 40, 37)
    function outlined(i) {
      const z = depth[i],
        p = color[i],
        item = ids[i]
      const r = item ? edge : Math.max(1, Math.round(density))
      const step = r * stride
      const boundary =
        item &&
        (ids[i - r] !== item || ids[i + r] !== item || ids[i - step] !== item || ids[i + step] !== item)
      const jump = Math.max(z - depth[i - r], z - depth[i + r], z - depth[i - step], z - depth[i + step])
      if (spec.preview && !item) return 0
      return boundary ? ink : jump > depthCutoff ? light(p, 0.39, 23) : p
    }
    for (let y = top; y < bottom; y += samples)
      for (let x = left; x < right; x += samples) {
        const i = y * stride + x,
          n = (y * W + x) / samples
        if (samples === 1) {
          pixels[n] = outlined(i)
          continue
        }
        const a = outlined(i),
          b = outlined(i + 1),
          c = outlined(i + stride),
          d = outlined(i + stride + 1)
        if (spec.preview && (!a || !b || !c || !d)) {
          const count = Number(!!a) + Number(!!b) + Number(!!c) + Number(!!d)
          if (!count) {
            pixels[n] = 0
            continue
          }
          const ch = (t) =>
            (((a >> t) & 255) + ((b >> t) & 255) + ((c >> t) & 255) + ((d >> t) & 255)) / count
          pixels[n] = (rgb(ch(0), ch(8), ch(16)) & 0xffffff) | (Math.round((255 * count) / 4) << 24)
          continue
        }
        const rb = ((a & 0xff00ff) + (b & 0xff00ff) + (c & 0xff00ff) + (d & 0xff00ff) + 0x20002) >>> 2
        const green = ((a & 0xff00) + (b & 0xff00) + (c & 0xff00) + (d & 0xff00) + 512) >>> 2
        pixels[n] = 0xff000000 | (rb & 0xff00ff) | (green & 0xff00)
      }
    ctx.putImageData(
      frame,
      0,
      0,
      left / samples,
      top / samples,
      (right - left) / samples,
      (bottom - top) / samples,
    )
  }
  render()
  function pick(x, y, b = canvas.getBoundingClientRect()) {
    const i = Math.floor(((x - b.left) * stride) / b.width),
      j = Math.floor(((y - b.top) * rows) / b.height)
    return i >= 0 && i < stride && j >= 0 && j < rows ? ids[j * stride + i] - 1 : -1
  }
  function touchPatch(x, y) {
    const b = canvas.getBoundingClientRect()
    return (dx, dy) => pick(x + dx, y + dy, b)
  }
  return {
    pick,
    touchPatch,
    decorate,
    render,
    ids,
    W,
    H,
    animate(pieces) {
      for (const p of pieces) {
        const index = models.findIndex((m) => m.id === p.id + 1)
        if (index !== -1) models[index] = makeModel(p)
      }
      render(null)
    },
    restore(p) {
      render(undefined, makeModel(p))
    },
  }
}

export { roomRenderer }
