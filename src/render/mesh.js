// Mesh coordinates are in room units. Shapes use centers, including height.
// A face carries its base pigment. Lighting is evaluated after world rotation.
function meshBuilder() {
  const faces = [],
    tau = Math.PI * 2
  function rings(color, rows) {
    for (let i = 1; i < rows.length; i++) {
      const a = rows[i - 1],
        b = rows[i]
      for (let j = 0; j < a.length; j++) {
        const k = (j + 1) % a.length
        faces.push([color, a[j], a[k], b[k], b[j]])
      }
    }
  }
  function profile(x, y, z, c, sections, n = 16) {
    rings(
      c,
      sections.map(([h, w, d = w]) =>
        Array.from({ length: n }, (_, i) => {
          const a = (tau * i) / n
          return [x + w * Math.cos(a), y + d * Math.sin(a), z + h]
        }),
      ),
    )
  }
  function egg(x, y, z, w, d, h, c, n = 12) {
    const m = Math.ceil(n * 0.6)
    profile(
      x,
      y,
      z,
      c,
      Array.from({ length: m + 1 }, (_, i) => {
        const a = Math.PI * (i / m - 0.5)
        return [h * Math.sin(a), w * Math.cos(a), d * Math.cos(a)]
      }),
      n,
    )
  }
  function disc(x, y, z, r, h, c, top = r, n = 16) {
    profile(
      x,
      y,
      z,
      c,
      [
        [-h / 2, 0],
        [-h / 2, r],
        [h / 2, top],
        [h / 2, 0],
      ],
      n,
    )
  }
  function box(x, y, z, w, d, h, c, r = 0, a = 0) {
    r = Math.min(w / 2, d / 2, h / 2, r)
    const cs = Math.cos(a),
      sn = Math.sin(a)
    function rim(lift, inset) {
      const row = []
      for (let i = 0; i < 4; i++)
        for (let j = 0; j <= (r ? 3 : 0); j++) {
          const t = (tau * (i + j / 3)) / 4
          const u = (i === 0 || i === 3 ? 1 : -1) * (w / 2 - r) + (r - inset) * Math.cos(t)
          const v = (i < 2 ? 1 : -1) * (d / 2 - r) + (r - inset) * Math.sin(t)
          row.push([x + u * cs - v * sn, y + v * cs + u * sn, z + lift])
        }
      return row
    }
    const b = h / 2
    const rows = r
      ? [
          rim(-b, r),
          rim(-b + r * 0.3, r * 0.3),
          rim(-b + r, 0),
          rim(b - r, 0),
          rim(b - r * 0.3, r * 0.3),
          rim(b, r),
        ]
      : [rim(-b, 0), rim(b, 0)]
    rings(c, rows)
    const cap = rows.at(-1)
    for (let i = 1; i < cap.length - 1; i++) faces.push([c, cap[0], cap[i], cap[i + 1]])
  }
  function rod(x, y, z, X, Y, Z, r, c, n = 8) {
    const a = X - x,
      b = Y - y,
      h = Z - z,
      l = Math.hypot(a, b) || 1,
      m = Math.hypot(a, b, h)
    if (!m) return
    const u = a || b ? -b / l : 1,
      v = a / l
    function loop(x, y, z, R) {
      return Array.from({ length: n }, (_, i) => {
        const s = (R * Math.sin((tau * i) / n)) / m,
          t = R * Math.cos((tau * i) / n)
        return [x + t * u - s * h * v, y + t * v + s * h * u, z + s * (a * v - b * u)]
      })
    }
    rings(c, [loop(x, y, z, 0), loop(x, y, z, r), loop(X, Y, Z, r), loop(X, Y, Z, 0)])
  }
  function hoop(x, y, z, w, h, r, c, axis = 'xy', arc = tau, start = 0) {
    // Sweep one continuous tube. Capped individual segments produced
    // radial seams, especially on icing, glasses and handle bends.
    const n = Math.max(4, Math.ceil((32 * arc) / tau)),
      rows = []
    function ring(a, radius) {
      const u = Math.cos(a),
        v = Math.sin(a)
      return Array.from({ length: 10 }, (_, i) => {
        const t = (tau * i) / 10,
          p = (w + radius * Math.cos(t)) * u,
          q = (h + radius * Math.cos(t)) * v,
          s = radius * Math.sin(t)
        return axis === 'xy'
          ? [x + p, y + q, z + s]
          : axis === 'xz'
            ? [x + p, y + s, z + q]
            : [x + s, y + p, z + q]
      })
    }
    if (arc < tau) rows.push(ring(start, 0))
    for (let i = 0; i <= n; i++) rows.push(ring(start + (arc * i) / n, r))
    if (arc < tau) rows.push(ring(start + arc, 0))
    rings(c, rows)
  }
  function add(source, x, y, z, angle = 0, scale = 1, pitch = 0) {
    const c = Math.cos(angle) * scale,
      s = Math.sin(angle) * scale
    const cp = Math.cos(pitch),
      sp = Math.sin(pitch)
    const pt = ([a, b, h]) => {
      const v = b * cp - h * sp
      return [x + a * c - v * s, y + v * c + a * s, z + (h * cp + b * sp) * scale]
    }
    for (const [color, a, b, d, e] of source)
      faces.push(e ? [color, pt(a), pt(b), pt(d), pt(e)] : [color, pt(a), pt(b), pt(d)])
  }
  return { faces, box, rod, egg, disc, profile, hoop, add }
}

export { meshBuilder }
// Quaternion in the same right-handed U,V,Z space as the physics world.
export function addPieceMesh(model, source, p, u, v, z, r) {
  if (!p.rotation) {
    model.add(source, u, v, z, (p.a * Math.PI) / 180, r)
    return
  }
  const [du, dv, dz] = p.origin ?? [0, 0, 0]
  u += r * du
  v += r * dv
  z += r * dz
  const [a, b, c, w] = p.rotation
  const rotate = ([x, y, h]) => {
    const i = 2 * (b * h - c * y),
      j = 2 * (c * x - a * h),
      k = 2 * (a * y - b * x)
    return [
      u + r * (x + w * i + b * k - c * j),
      v + r * (y + w * j + c * i - a * k),
      z + r * (h + w * k + a * j - b * i),
    ]
  }
  for (const [color, x, y, t, d] of source) {
    const face = [color, rotate(x), rotate(y), rotate(t)]
    if (d) face.push(rotate(d))
    model.faces.push(face)
  }
}
