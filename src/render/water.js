// Flat ribbons follow a moving-width curve. Keep every decal below the
// playable plane so ray picking and the fallback depth buffer agree.
function ribbon(m, color, steps, point) {
  let prev = point(0)
  for (let i = 1; i <= steps; i++) {
    const next = point(i / steps)
    m.faces.push([color, prev[0], next[0], next[1], prev[1]])
    prev = next
  }
}
function arc(m, u, v, z, a, b, start, length, width, color) {
  ribbon(m, color, 18, (t) => {
    const angle = start + length * t
    const r = width * Math.sin(t * Math.PI)
    return [0, r].map((s) => [u + (a + s) * Math.cos(angle), v + (b + s) * Math.sin(angle), z])
  })
}
function gleam(m, u, v, z, r) {
  for (const s of [-1, 1]) {
    ribbon(m, '#edffff', 8, (t) => {
      const x = (2 * t - 1) * r
      const w = r * 0.23 * (1 - Math.abs(x / r)) ** 2
      return [
        [u + x - w, v + s * (x + w), z],
        [u + x + w, v + s * (x - w), z],
      ]
    })
  }
}

// A distorted grid of refracted light. Neighboring cells share their
// boundaries, and the light collects where several curves meet.
function caustics(m, x, y, z, step, n, inside, color) {
  function warp(i, j) {
    return [
      x + step * (i + 0.22 * Math.sin(1.7 * j + i) + 0.09 * Math.sin(i * 3 - j)),
      y + step * (j + 0.21 * Math.cos(1.3 * i - j) + 0.1 * Math.sin(j * 3 + i)),
    ]
  }
  for (let i = -n; i <= n; i++)
    for (let j = -n; j <= n; j++) {
      const [u, v] = warp(i, j)
      if (!inside(u, v)) continue
      for (const axis of [0, 1]) {
        const [a, b] = warp(i + axis, j + 1 - axis)
        const phase = i * 9 + j * 41 + axis * 4
        if (!inside(a, b) || Math.sin(phase) > 0.78) continue
        ribbon(m, color, 5, (t) => {
          const [p, q] = warp(i + t * axis, j + t * (1 - axis))
          const w = step * (0.026 + 0.059 * (2 * t - 1) ** 2) * (0.68 + 0.32 * Math.sin(phase + t * 4))
          return [
            [p - w * (1 - axis), q - w * axis, z],
            [p + w * (1 - axis), q + w * axis, z],
          ]
        })
      }
    }
}

export function basin(m, u, v, z, a, b) {
  const r = Math.min(a, b)
  for (const [i, c] of ['#31b5ce', '#43c9dc', '#60d8df'].entries()) {
    const k = 1 - i * 0.13
    m.profile(
      u,
      v,
      z - 0.32 + i * 0.06,
      c,
      [
        [0, 0],
        [0, a * k, b * k],
      ],
      64,
    )
  }
  caustics(
    m,
    u,
    v,
    z - 0.14,
    r * 0.36,
    Math.ceil((3 * Math.max(a, b)) / r),
    (x, y) => ((x - u) / a) ** 2 + ((y - v) / b) ** 2 < 0.87,
    '#8de6e7',
  )
  for (const t of [0.4, 2.1, 4.4]) {
    arc(m, u, v, z - 0.08, a * 0.89, b * 0.89, t, 0.91, r * 0.043, '#d0faf4')
    arc(m, u, v, z - 0.08, a * 0.79, b * 0.79, t + 0.45, 0.76, r * 0.026, '#b3f6f1')
  }
  gleam(m, u + a * 0.44, v - b * 0.35, z - 0.04, r * 0.105)
  gleam(m, u - a * 0.48, v + b * 0.2, z - 0.04, r * 0.07)
}

export function waterfront(m, view) {
  const { box: B, egg: E, rod: R } = m
  const pool = view === 'pool',
    reef = view === 'reef',
    sea = view === 'sea' || view === 'ocean'
  // Project the coastline along both room edges with a rounded corner.
  // The foam falls just short of the nearest playable floor positions.
  const coast = (x) => Math.sqrt(x * x + 12000) * 0.5
  const wave = (x, i) =>
    Math.sin(x * 0.009 + i * 1.7) * 21 + Math.cos(x * 0.023 + i) * 8 + Math.sin(x * 0.004) * 26
  const edge = (x, i) => coast(x) + 45 - 90 * i + wave(x, i)
  if (sea) {
    for (const [i, c] of ['#edc68d', '#fff8dc', '#8fe4d9', '#43caca', '#2eacc8', '#2884b5'].entries()) {
      ribbon(m, c, 250, (t) => {
        const x = (t - 0.5) * 5000
        const height =
          i === 0
            ? edge(x, 0) + 23
            : i === 1
              ? edge(x, 0)
              : i === 2
                ? edge(x, 0) - 14 - 6 * Math.cos(x * 0.035)
                : edge(x, i - 2)
        return [height, -2200].map((y) => [y + x / 2, y - x / 2, -0.44 + i * 0.046])
      })
    }
    for (let i = -35; i <= 35; i++) {
      const x = i * 56 + 14 * Math.sin(i),
        y = edge(x, 0) - 27
      m.disc(y + x / 2, y - x / 2, -0.22, 5 + 4 * Math.sin(i * 13), 0.2, '#e1fff6')
    }
  } else {
    // The pier and reef sit on open water. The tiled pool deck meets
    // a deeper swimming lane, with a ceramic lip and alternating tiles.
    if (!pool) B(0, 0, -1.44, 9000, 9000, 2, reef ? '#50bcb9' : '#339dbe')
    for (let j = 0; j < 4; j++) {
      const c = (
        pool
          ? ['#63dbdf', '#44c4d9', '#2daecc', '#278fb7']
          : ['#63cdca', '#54c3c6', '#48b8c5', '#3baabd']
      )[j]
      ribbon(m, c, 130, (t) => {
        const x = (t - 0.5) * 4900
        const y = coast(x) + (pool ? -33 : 765) - j * 224 + wave(x, j) * 1.6
        return [y, -2000].map((h) => [h + x / 2, h - x / 2, pool ? -2.8 + j * 0.15 : -0.4 + j * 0.045])
      })
    }
    if (pool) {
      for (const side of [0, 1]) {
        for (let i = 0; i < 32; i++) {
          const x = i * 87 + 43
          B(side ? x : 0, side ? 0 : x, 4, side ? 85 : 63, side ? 63 : 85, 10, '#fff1c8', 3)
          B(
            side ? x : -32,
            side ? -32 : x,
            3,
            side ? 86 : 14,
            side ? 14 : 86,
            7,
            i % 2 ? '#2888b8' : '#87e6ef',
          )
        }
      }
      for (const x of [330, 492]) {
        m.hoop(x, -32, 41, 69, 76, 9, '#d3e6ee', 'yz', Math.PI)
        for (const y of [-101, 37]) R(x, y, 0, x, y, 42, 9, '#739ab7')
      }
      R(330, -101, 22, 492, -101, 22, 9, '#b9d1da')
    }
  }
  if (!sea)
    caustics(
      m,
      429,
      430,
      pool ? -1.35 : -0.21,
      132,
      11,
      (u, v) => Math.abs(u - v) < 2150 && u + v < 3150 && (!pool || Math.min(u, v) < -30),
      pool ? '#83e3ec' : reef ? '#7bd6cc' : '#65c5d6',
    )
  for (let i = 0; i < 53; i++) {
    const x = ((i * 1009) % 3620) - 1810
    const y = sea || pool ? coast(x) - 96 - ((i * 83) % 442) : 80 + ((i * 379) % 1380)
    const u = y + x / 2,
      v = y - x / 2,
      z = pool ? -1 : -0.09
    const r = 51 + 32 * Math.cos(i * 13)
    arc(m, u, v, z, r, r, 0.28, 1.22, 7, '#adf4f2')
    if (i % 3 === 0) gleam(m, u - 32, v + 17, z + 0.03, 14)
  }
  if (reef) {
    for (let i = 0; i < 14; i++) {
      const x = 75 + i * 123
      for (const [u, v] of [
        [x, -73],
        [-73, x],
      ]) {
        E(u, v, 6, 79, 73, 36, '#438e99', 8)
        for (let j = -2; j <= 2; j++) {
          const h = 87 + 49 * Math.sin(i + j * 3)
          ribbon(m, j % 2 ? '#228e87' : '#4cba94', 8, (t) => {
            const p = u + 16 * j + 19 * Math.sin(6 * t + i) + 13 * t * j
            return [-1, 1].map((s) => [p + s * 11 * (1 - t * t), v + j * 12, h * t + 20])
          })
        }
        for (let j = 0; j < 3; j++) {
          const r = 11 - j * 2
          ribbon(m, '#acf5ec', 12, (t) =>
            [r, r - 3].map((d) => [
              u + 31 * Math.cos(i + j) + d * Math.cos(t * 2 * Math.PI),
              v,
              143 + j * 34 + d * Math.sin(t * 2 * Math.PI),
            ]),
          )
        }
      }
    }
  }
}
