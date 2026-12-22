import { basin } from './water.js'
// All decorative edging finishes level with (or below) the playable top.
export function furnishing(m, b, { layout }, { accent, detail, wood, oak, cream, trim, ink }) {
  const { box: B, disc: D, egg: E } = m
  const { u, v, w, d, z, kind, style } = b
  const gold = '#efb644',
    steel = '#adc5d3'
  if (kind === 'round') {
    const a = w / 2,
      c = d / 2
    function oval(bottom, h, color, inset = 0, taper = 0, n = 48) {
      m.profile(
        u,
        v,
        0,
        color,
        [
          [bottom, 0],
          [bottom, a - inset - taper, c - inset - taper],
          [h, a - inset, c - inset],
          [h, 0],
        ],
        n,
      )
    }
    if (style === 'rock') {
      // Layer irregular stone faces around a level ledge for the collectibles.
      const reef = layout === 'reef'
      const ring = (h, scale) =>
        Array.from({ length: 13 }, (_, i) => {
          const t = (i * Math.PI * 2) / 13
          const radius = scale * (0.95 + 0.05 * Math.sin(i * 17 + u))
          return [u + a * radius * Math.cos(t), v + c * radius * Math.sin(t), h]
        })
      const rows = [ring(0, 0.91), ring(z * 0.32, 1), ring(z * 0.79, 0.94), ring(z, 0.82)]
      const tones = reef
        ? ['#c27563', '#ed9377', '#ffab88', '#ffc796']
        : ['#767b8d', '#898ca0', '#a2a3b2', '#b9b8c2']
      for (let i = 0; i < 13; i++) {
        const j = (i + 1) % 13
        for (let k = 0; k < 3; k++) {
          const lo = rows[k],
            hi = rows[k + 1]
          m.faces.push([tones[k], lo[i], lo[j], hi[j], hi[i]])
        }
        m.faces.push([tones[3], [u, v, z], rows[3][i], rows[3][j]])
      }
      for (let i = 0; i < 6; i++)
        D(
          u + a * 0.61 * Math.cos(i * 2.4),
          v + c * 0.61 * Math.sin(i * 2.4),
          z - 0.1,
          4 + (i % 3) * 3,
          0.6,
          tones[2],
          4 + (i % 3) * 3,
          6,
        )
    } else if (['pool', 'float', 'brew'].includes(style)) {
      const brew = style === 'brew'
      oval(0, z - 13, brew ? ink : accent, 0, Math.min(43, z * 0.38))
      oval(z - 13, z - 0.3, brew ? trim : cream)
      if (!brew) basin(m, u, v, z, a - 20, c - 20)
      else {
        oval(z - 5, z, '#7ecc85', 20)
        oval(z - 0.25, z + 0.15, '#a5e16e', 42)
        for (const s of [-1, 1]) {
          m.hoop(u + s * (a - 7), v, z * 0.61, 26, 32, 7, gold, 'yz')
          E(u + s * (a - 12), v, z * 0.76, 13, 16, 15, gold)
        }
        for (const h of [z * 0.18, z * 0.69])
          oval(h - 6, h + 6, '#665171', Math.max(0, 43 * (1 - h / z) - 3))
        for (let i = 0; i < 8; i++) {
          const angle = (i * Math.PI) / 4
          D(
            u + (a - 49) * Math.cos(angle),
            v + (c - 49) * Math.sin(angle),
            z,
            6 + (i % 3) * 3,
            0.65,
            '#dcff99',
          )
        }
      }
    } else if (style === 'cloud') {
      oval(0, z - 10, '#b4d7f0', a * 0.25, 16)
      for (let i = 0; i < 13; i++) {
        const t = (i * Math.PI * 2) / 13,
          r = a * (0.31 + 0.045 * Math.cos(5 * t))
        E(
          u + (a - r) * Math.cos(t),
          v + (c - r) * Math.sin(t),
          z * 0.49,
          r,
          r,
          z * (0.48 + 0.02 * Math.sin(t * 4)),
          i % 2 ? '#e1f3ff' : '#ceeafb',
          14,
        )
      }
      oval(z * 0.5, z, '#effaff', a * 0.16, 22)
    } else {
      const drum = style === 'drum',
        stripe = style === 'stripe'
      if (drum || stripe || style === 'metal') {
        oval(0, z - 12, drum ? accent : stripe ? detail : steel, 6)
        oval(6, 23, drum ? ink : accent)
        if (drum)
          for (let i = 0; i < 12; i++) {
            const t = (i * Math.PI) / 6
            B(u + (a - 5) * Math.cos(t), v + (c - 5) * Math.sin(t), z / 2, 11, 11, z - 27, cream, 3)
          }
        if (style === 'metal') {
          oval(z * 0.34, z * 0.58, ink, 4)
          for (let i = 0; i < 12; i++) {
            const t = (i * Math.PI) / 6
            B(
              u + (a - 4) * Math.cos(t),
              v + (c - 4) * Math.sin(t),
              z * 0.46,
              9,
              24,
              10,
              i % 3 ? accent : cream,
              2,
              t,
            )
          }
        }
        if (stripe) oval(z * 0.42, z * 0.62, cream, 4)
      } else if (Math.max(a, c) > z * 1.45) {
        for (const x of [-1, 1])
          for (const y of [-1, 1]) {
            const px = u + x * (a - 24) * 0.68,
              py = v + y * (c - 24) * 0.68
            D(px, py, (z - 18) / 2, 15, z - 18, wood, 21, 12)
            D(px, py, 7, 16, 14, trim, 17, 12)
          }
      } else {
        const base = Math.min(87, a * 0.8)
        D(u, v, 10, base, 20, trim, base - 7, 24)
        D(u, v, 21, base - 10, 7, oak, base - 16, 24)
        D(u, v, z / 2, 43, z - 38, wood, 32)
        D(u, v, z - 23, 49, 11, trim, 61)
      }
      oval(z - 21, z - 0.5, drum || style === 'metal' ? ink : stripe ? accent : wood)
      const face =
        style === 'vinyl' ? ink : style === 'metal' ? steel : style === 'pedestal' ? oak : cream
      oval(z - 5, z, face, 8)
      if (style === 'pedestal') {
        oval(z - 0.25, z + 0.15, layout === 'tea' ? trim : '#ce8341', 13)
        oval(z - 0.22, z + 0.28, layout === 'tea' ? '#f2cd88' : oak, 17)
      }
      if (style === 'stripe') {
        oval(z - 0.32, z + 0.14, detail, 19)
        oval(z - 0.27, z + 0.27, cream, 23)
        for (let i = 0; i < 16; i++) {
          const t = (i * Math.PI) / 8
          D(u + (a - 15) * Math.cos(t), v + (c - 15) * Math.sin(t), z, 4, 0.65, accent, 4, 8)
        }
      }
      if (style === 'chess') {
        const s = a * 0.16
        for (let i = -4; i < 4; i++)
          for (let j = -4; j < 4; j++)
            if ((i + j) % 2 === 0) B(u + (i + 0.5) * s, v + (j + 0.5) * s, z, s, s, 0.4, trim)
      } else if (style === 'clock') {
        for (let i = 0; i < 12; i++) {
          const t = (i * Math.PI) / 6
          B(u + (a - 38) * Math.cos(t), v + (c - 38) * Math.sin(t), z, 28, 8, 0.4, trim, 0, t)
        }
        B(u + 41, v, z, 109, 9, 0.5, ink)
        B(u, v - 51, z, 9, 136, 0.5, ink)
      } else if (style === 'vinyl' || style === 'wheel') {
        for (const r of [0.88, 0.73, 0.58, 0.43])
          D(
            u,
            v,
            z,
            r * a,
            0.6 - r * 0.4,
            style === 'vinyl' ? (r > 0.7 ? '#554764' : ink) : r > 0.7 ? oak : cream,
          )
        D(u, v, z, a * 0.27, 0.65, accent, a * 0.27, 40)
        D(u, v, z, 9, 0.82, ink)
        if (style === 'vinyl')
          for (const s of [-1, 1]) B(u, v + s * a * 0.145, z + 0.28, a * 0.24, 6, 0.22, cream)
      }
    }
    return
  }
  if (kind === 'seat') {
    const bench = ['camp', 'picnic', 'kennel', 'tennis', 'gym', 'beach'].includes(layout)
    for (const i of [-1, 1])
      for (const j of [-1, 1])
        B(u + i * (w / 2 - 31), v + j * (d / 2 - 31), 36, 27, 27, 72, bench ? trim : ink, 4)
    B(u, v, 68, w - 12, d - 12, 22, bench ? wood : trim, 6)
    if (bench) {
      const cross = w > d
      for (let i = -2; i <= 2; i++)
        B(
          u + (cross ? 0 : (i * w) / 5),
          v + (cross ? (i * d) / 5 : 0),
          87,
          cross ? w : w / 5 - 3,
          cross ? d / 5 - 3 : d,
          22,
          layout === 'beach' ? (i % 2 ? cream : accent) : layout === 'gym' ? ink : oak,
          4,
        )
    } else {
      B(u, v, 85, w, d, 26, accent, 12)
      B(u, v, 83, w - 6, d - 6, 9, detail, 4)
      for (const s of [-1, 1]) {
        B(u, v + s * (d / 2 - 2), 83, w - 28, 6, 5, detail, 2)
        B(u + s * (w / 2 - 2), v, 83, 6, d - 28, 5, detail, 2)
        for (const t of [-1, 1]) D(u + s * w * 0.23, v + t * d * 0.23, z - 0.25, 6, 1, detail, 6, 10)
      }
    }
    return
  }
  if (kind === 'platform') {
    const boards = ['pier', 'hide', 'band'].includes(layout)
    const base = boards ? z - 12 : layout === 'picnic' ? z - 2 : z - 5
    B(u, v, base / 2, w, d, base, boards ? trim : accent, 4)
    if (boards) {
      for (const s of [-1, 1])
        for (const t of [-1, 1]) {
          const x = u + s * (w / 2 - 26),
            y = v + t * (d / 2 - 26)
          D(x, y, z - 0.3, 7, 1, trim, 7, 10)
          if (layout === 'pier' || layout === 'hide') B(x, y, (z - 12) / 2, 58, 58, z - 12, wood, 5)
        }
      const n = Math.ceil(d / 76)
      for (let i = 0; i < n; i++)
        B(u, v + ((i + 0.5) / n - 0.5) * d, z - 6, w, d / n - 3, 12, i % 2 ? oak : '#e6a462', 2)
    } else if (layout === 'picnic') {
      for (let x = 0; x < 10; x++)
        for (let y = 0; y < 8; y++)
          B(
            u + ((x - 4.5) * w) / 10,
            v + ((y - 3.5) * d) / 8,
            z - 1,
            w / 10,
            d / 8,
            2,
            x % 2 && y % 2 ? cream : x % 2 || y % 2 ? '#f4aea1' : '#df625c',
          )
    } else {
      B(u, v, z - 4, w - 2, d - 2, 4, cream, 2)
      B(u, v, z - 1, w - 34, d - 34, 2, layout === 'gym' ? ink : detail)
    }
    return
  }
  if (kind === 'crate') {
    const block = layout === 'fort'
    B(u, v, z / 2, w - 12, d - 12, z - 4, block ? accent : wood, 7)
    for (const h of [11, z - 11]) B(u, v, h, w, d, 22, block ? detail : oak, 4)
    for (const i of [-1, 1])
      for (const j of [-1, 1])
        B(u + i * (w / 2 - 13), v + j * (d / 2 - 13), z / 2, 24, 24, z - 12, block ? cream : oak, 4)
    if (!block || z <= 145) {
      B(u, v + d / 2 - 4, z / 2, w * 0.39, 8, 18, trim, 4)
      B(u + w / 2 - 4, v, z / 2, 8, d * 0.39, 18, trim, 4)
    }
    if (block) {
      const paint = [accent, detail, cream][Math.round(u + v) % 3]
      B(u, v, z - 2, w - 23, d - 23, 4.4, paint)
      const r = Math.min(w, d) * 0.27
      if (z > 145) {
        const sides = [3, 4, 6, 16][Math.round(u + v) % 4]
        for (const side of [0, 1]) {
          const x = u + (side * w) / 2,
            y = v + ((1 - side) * d) / 2
          m.rod(
            x,
            y,
            z / 2,
            x + side * 2,
            y + (1 - side) * 2,
            z / 2,
            Math.min(r, z * 0.29),
            cream,
            sides,
          )
          m.rod(
            x + side * 2,
            y + (1 - side) * 2,
            z / 2,
            x + side * 4,
            y + (1 - side) * 4,
            z / 2,
            Math.min(r, z * 0.22),
            paint === cream ? accent : paint,
            sides,
          )
        }
      }
    } else {
      for (let i = -1; i <= 1; i++) B(u + (i * w) / 4, v, z - 0.25, 3, d - 22, 1, wood)
      for (const s of [-1, 1])
        for (const t of [-1, 1]) D(u + s * (w / 2 - 15), v + t * (d / 2 - 15), z - 0.2, 5, 1, trim, 5, 8)
    }
    return
  }
  const gift = style === 'gift',
    chest = style === 'chest'
  if (gift) {
    // Separate bands hug the recessed paper and the overhanging lid.
    const [paper, lid, ribbon] = [
      [accent, accent, cream],
      [detail, detail, '#ffce61'],
      ['#9866ad', '#b98ac9', cream],
      ['#f39c54', '#f4ac59', cream],
    ][Math.floor(z / 21) % 4]
    const band = Math.min(w, d) * 0.15
    B(u, v, (z - 21) / 2, w - 14, d - 14, z - 21, paper, 8)
    B(u, v, z - 12, w, d, 24, lid, 5)
    for (const vertical of [true, false]) {
      B(u, v, (z - 22) / 2, vertical ? band : w - 9, vertical ? d - 9 : band, z - 22, ribbon, 2)
      B(u, v, z - 12, vertical ? band : w + 1, vertical ? d + 1 : band, 24.3, ribbon, 1)
    }
    for (const s of [-1, 1]) {
      B(u + s * band * 0.34, v, z, 3, d - 6, 0.5, gold)
      B(u, v + s * band * 0.34, z, w - 6, 3, 0.5, gold)
      for (const t of [-1, 1]) {
        const x = u + s * w * 0.29,
          y = v + t * d * 0.29
        if (z % 2) B(x, y, z, 17, 17, 0.42, cream, 0, Math.PI / 4)
        else D(x, y, z, 9, 0.44, cream, 9, 12)
      }
    }
    // The seal lies flush so a collectible can rest on any part of the box.
    D(u, v, z, band * 0.54, 0.64, gold, band * 0.54, 20)
    D(u, v, z, band * 0.38, 0.86, accent, band * 0.38, 20)
    return
  }
  B(u, v, z / 2, w - 14, d - 14, z - 7, chest ? trim : accent, 10)
  B(u, v, z - 12, w, d, 24, chest ? wood : cream, 6)
  if (chest) {
    for (const s of [-1, 1]) {
      const x = u + s * w * 0.32
      B(x, v, z / 2, 26, d - 10, z - 5, gold, 3)
      B(x, v, z - 12, 26, d + 2, 24.4, gold, 3)
      for (const h of [25, z - 37]) E(x, v + d / 2 - 4, h, 6, 4, 6, trim, 8)
    }
    B(u, v + d / 2, z * 0.56, 49, 11, 52, gold, 4)
    E(u, v + d / 2 + 6, z * 0.56, 7, 3, 11, ink)
  } else {
    const side = d > w
    function front(x, h, width, height, color, depth = 5) {
      B(
        u + (side ? w / 2 - depth : x),
        v + (side ? x : d / 2 - depth),
        h,
        side ? 9 : width,
        side ? width : 9,
        height,
        color,
        4,
      )
    }
    const length = side ? d : w
    if (style === 'case') {
      front(0, z * 0.46, length - 44, z - 56, '#5892a9')
      // Two shelves of stock behind a glazed front.
      for (let i = 0; i < 4; i++)
        for (let row = 0; row < 2; row++) {
          const x = ((i - 1.5) * (length - 44)) / 4,
            h = z * 0.46 + (row ? 1 : -1) * (z - 56) * 0.25
          const span = Math.min(64, (length - 44) / 6)
          front(x, h, span, 20, [cream, '#f1ab6f', accent, '#abdcd0'][(i + row) % 4], 2)
          front(x, h + 11, span * 0.7, 6, cream, 1)
        }
      for (let i = -1; i <= 1; i++) front(i * (length - 44) * 0.25, z * 0.46, 9, z - 56, cream, -2)
      front(0, z * 0.46, length - 44, 7, cream, -2)
    } else {
      for (const i of [-1, 1]) {
        front((i * length) / 4, z * 0.46, length / 2 - 24, z - 54, detail)
        front((i * length) / 4, z * 0.62, 55, 10, layout === 'hotel' ? gold : ink, 0)
      }
    }
    if (style === 'game') B(u, v, z - 2, w - 42, d - 42, 5, ink, 2)
  }
}
