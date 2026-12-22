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
      oval(0, z - 14, '#86889d', 0, 17, 10)
      oval(z - 14, z, layout === 'reef' ? '#ffbf95' : '#adb0bf', 10, -10, 10)
    } else if (['pool', 'float', 'brew'].includes(style)) {
      const brew = style === 'brew'
      oval(0, z - 13, brew ? ink : accent, 0, Math.min(43, z * 0.38))
      oval(z - 13, z - 0.3, brew ? trim : cream)
      if (!brew) basin(m, u, v, z, a - 20, c - 20)
      else {
        oval(z - 5, z, '#7ecc85', 20)
        for (let i = 0; i < 8; i++) {
          const angle = (i * Math.PI) / 4
          D(
            u + (a - 49) * Math.cos(angle),
            v + (c - 49) * Math.sin(angle),
            z,
            6 + (i % 3) * 3,
            0.3,
            '#c3ef79',
          )
        }
      }
    } else if (style === 'cloud') {
      oval(0, z - 9, '#b4d7f0', 11)
      for (let i = 0; i < 10; i++) {
        const t = (i * Math.PI) / 5
        E(u + (a - 48) * Math.cos(t), v + (c - 48) * Math.sin(t), z * 0.49, 48, 48, z * 0.5, '#e1f3ff')
      }
      oval(z - 24, z, '#effaff', 11, 20)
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
        if (stripe) oval(z * 0.42, z * 0.62, cream, 4)
      } else {
        D(u, v, 9, Math.min(87, a * 0.8), 18, trim)
        D(u, v, z / 2 - 5, 46, z - 30, wood, 32)
      }
      oval(z - 21, z - 0.5, drum ? ink : stripe ? accent : wood)
      const face =
        style === 'vinyl' ? ink : style === 'metal' ? steel : style === 'pedestal' ? oak : cream
      oval(z - 5, z, face, 8)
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
        D(u, v, z, a * 0.27, 0.65, accent)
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
      B(u, v, 83, w + 1, d + 1, 4, detail, 2)
    }
    return
  }
  if (kind === 'platform') {
    const boards = ['pier', 'hide', 'band'].includes(layout)
    B(u, v, z / 2, w, d, z, boards ? trim : accent, 4)
    if (boards) {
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
      B(u, v, z - 2, w - 19, d - 19, 4, cream, 2)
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
    B(u, v + d / 2 - 4, z / 2, w * 0.39, 8, 18, trim, 4)
    B(u + w / 2 - 4, v, z / 2, 8, d * 0.39, 18, trim, 4)
    if (block) B(u, v, z - 2, w - 23, d - 23, 4, accent)
    return
  }
  const gift = style === 'gift',
    chest = style === 'chest'
  B(u, v, z / 2, w - 14, d - 14, z - 7, chest ? trim : accent, 10)
  B(u, v, z - 12, w, d, 24, gift ? detail : chest ? wood : cream, 6)
  if (gift) {
    B(u, v, z / 2, 49, d + 1, z + 0.3, cream)
    B(u, v, z / 2, w + 1, 49, z + 0.3, cream)
  } else if (chest) {
    for (const s of [-1, 1]) B(u + s * w * 0.32, v, z / 2, 26, d + 2, z + 0.4, gold, 5)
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
      front(0, z * 0.46, length - 44, z - 56, '#83cbd6')
      for (let i = -1; i <= 1; i++) front(i * length * 0.25, z * 0.46, 9, z - 56, cream, 0)
      front(0, z * 0.46, length - 44, 7, cream, 0)
    } else {
      for (const i of [-1, 1]) {
        front((i * length) / 4, z * 0.46, length / 2 - 24, z - 54, detail)
        front((i * length) / 4, z * 0.62, 55, 10, layout === 'hotel' ? gold : ink, 0)
      }
    }
    if (style === 'game') B(u, v, z - 2, w - 42, d - 42, 5, ink, 2)
  }
}
