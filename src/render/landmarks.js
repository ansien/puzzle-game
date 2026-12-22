import { meshBuilder } from './mesh.js'

// Each landmark is modeled inside a 300-unit cube facing the long edge.
// Stretch it to the reserved footprint so the same model can face either aisle.
export function landmark(
  m,
  { style, u, v, w, d, z },
  { layout },
  { wood, oak, trim, cream, ink, accent, detail },
) {
  const part = meshBuilder(),
    { box: B, egg: E, disc: D, rod: R, hoop: H } = part
  const gold = '#f5b740',
    red = '#d84f45',
    aqua = '#8edbed',
    green = '#429e66',
    steel = '#a7c3d6'
  const signs = [-1, 1]
  function dial(x, y, h, r, c) {
    R(x, y, h, x, y + 7, h, r, c, 28)
  }
  function tripod() {
    for (const s of signs) R(0, 0, 165, 102 * s, 73, 4, 10, trim)
    R(0, 0, 165, 0, -98, 4, 10, wood)
  }
  switch (style) {
    case 'tree':
      D(0, 0, 85, 32, 170, '#935739', 18)
      for (const sign of signs) R(0, 0, 85, sign * 67, sign * 31, 169, 14, '#995833')
      for (let i = 0; i < 5; i++) {
        const a = i * 1.257,
          x = 69 * Math.cos(a),
          y = 69 * Math.sin(a)
        E(x, y, 164 + 12 * Math.sin(i * 3.5), 74, 69, 61, i % 2 ? '#409553' : '#54a455')
      }
      E(-34, 27, 220, 88, 84, 67, '#72b94c')
      E(43, -31, 214, 78, 87, 72, '#66af50')
      E(24, 36, 246, 63, 64, 54, '#88c752')
      break
    case 'plant':
    case 'palm': {
      const palm = style === 'palm'
      if (palm) {
        // A tapered, gently leaning trunk with overlapping leaf scars.
        for (let i = 0; i < 8; i++) {
          const x = 21 * (1 - i / 8) ** 2
          D(x, -x, 14 + i * 27, 28 - i * 1.45, 32, i % 2 ? '#bb753c' : '#d18a48', 23 - i * 1.45, 12)
        }
        for (const [x, y, h] of [
          [-21, 22, 203],
          [23, 18, 195],
          [13, -22, 211],
        ])
          E(x, y, h, 19, 19, 22, '#89512c')
      } else {
        D(0, 0, 57, 69, 114, cream, 97)
        D(0, 0, 111, 104, 18, accent)
        D(0, 0, 121, 91, 5, trim)
      }
      // Two folded halves share a raised central vein. Cut into the
      // margins of each palm leaflet without interrupting the spine.
      for (let i = 0; i < 10; i++) {
        const upper = i >= 6
        const angle = upper ? ((i - 6) * Math.PI) / 2 + 0.63 : (i * Math.PI) / 3 + 0.12
        const length = (upper ? 92 : 143) + 6 * Math.sin(i * 3.7)
        const rise = (palm ? (upper ? 35 : -58) : upper ? 157 : 60) + 11 * Math.cos(i * 4)
        const arch = palm ? 48 : 36
        const point = (t, side) => {
          const width = Math.sin(Math.PI * t) ** 0.72 * (upper ? 30 : 37)
          const x = length * t,
            y = width * side + 11 * Math.sin(t * Math.PI + i) * t
          const h =
            (palm ? 216 : 123) + rise * t + 4 * t * (1 - t) * arch - Math.abs(side) * width * 0.36
          return [
            x * Math.cos(angle) - y * Math.sin(angle),
            x * Math.sin(angle) + y * Math.cos(angle),
            h,
          ]
        }
        for (const side of signs) {
          const color = upper ? (side > 0 ? '#99ce48' : '#70b83e') : side > 0 ? '#53b852' : '#239455'
          const stops = palm
            ? [0, 0.2, 0.39, 0.42, 0.46, 0.63, 0.66, 0.7, 0.84, 1]
            : [0, 0.2, 0.4, 0.6, 0.8, 1]
          let center = point(0, 0),
            edge = center
          for (const t of stops.slice(1)) {
            const end = point(t, 0),
              outer = point(t, side * (t === 0.42 || t === 0.66 ? 0.42 : 1))
            const face = [center, end]
            if (t < 1) face.push(outer)
            if (edge !== center) face.push(edge)
            part.faces.push([color, ...(side > 0 ? face : face.reverse())])
            center = end
            edge = outer
          }
        }
      }
      break
    }
    case 'fountain':
      D(0, 0, 26, 118, 52, steel, 145, 32)
      D(0, 0, 55, 146, 16, cream, 146, 32)
      D(0, 0, 64, 127, 7, aqua, 127, 32)
      D(0, 0, 118, 35, 111, cream, 19)
      D(0, 0, 172, 46, 36, steel, 87, 28)
      D(0, 0, 191, 85, 11, cream, 85, 28)
      D(0, 0, 197, 72, 5, aqua, 72, 28)
      D(0, 0, 232, 18, 78, aqua, 7)
      E(0, 0, 279, 12, 12, 17, aqua)
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4,
          x = Math.cos(a),
          y = Math.sin(a)
        R(x * 72, y * 72, 195, x * 103, y * 103, 155, 6, aqua)
        R(x * 103, y * 103, 155, x * 112, y * 112, 68, 6, aqua)
      }
      break
    case 'fire':
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6
        E(118 * Math.cos(a), 118 * Math.sin(a), 31, 31, 31, 31, i % 2 ? '#837778' : '#a59587')
      }
      for (const s of signs) {
        R(-87, s * 66, 25, 87, -s * 66, 24, 24, trim)
        R(77, -s * 58, 24, 90, -s * 68, 24, 18, '#dfa46b')
      }
      for (const [x, y, h, r, color] of [
        [0, 0, 234, 68, '#ff762e'],
        [-55, 20, 127, 36, red],
        [43, -24, 145, 35, '#f65423'],
        [34, 37, 133, 44, '#ffd344'],
        [56, 57, 79, 22, '#fff093'],
      ]) {
        part.profile(
          x,
          y,
          36,
          color,
          [
            [0, r * 0.5],
            [h * 0.19, r],
            [h * 0.4, r * 0.89],
            [h * 0.64, r * 0.46],
            [h, 0],
          ],
          12,
        )
      }
      for (const s of signs) E(50 * s, 22, 242 + s * 22, 6, 6, 13, gold, 8)
      break
    case 'coral':
      for (let i = -1; i <= 1; i++) {
        const x = i * 76,
          y = i * 49,
          c = ['#f38865', '#dc5570', '#f9a369'][i + 1]
        E(x, y, 21, 65, 56, 28, '#549da3', 10)
        const branch = (start, end, r) => {
          R(...start, ...end, r, c, 9)
          E(...end, r, r, r, c, 8)
        }
        const root = [x, y, 24],
          fork = [x + 16 * i, y - 9, 102],
          tip = [x - 20 * i, y, 236 - 42 * Math.abs(i)]
        branch(root, fork, 20)
        branch(fork, tip, 15)
        for (const s of signs) {
          const elbow = [x + s * 45, y + 22 * s, 131 + s * i * 23]
          const end = [x + s * 54, y + 31 * s, elbow[2] + 53]
          branch(fork, elbow, 13)
          branch(elbow, end, 11)
          branch(end, [end[0] - 19 * s, end[1], end[2] + 25], 8)
        }
        branch(tip, [tip[0] + 22, tip[1], tip[2] + 38], 11)
        branch(tip, [tip[0] - 20, tip[1], tip[2] + 25], 10)
      }
      break
    case 'parasol':
      D(0, 0, 8, 47, 16, cream)
      D(0, 0, 143, 6, 282, wood)
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6,
          t = a + Math.PI / 6,
          c = i % 2 ? cream : accent
        part.faces.push([
          c,
          [0, 0, 292],
          [147 * Math.cos(a), 147 * Math.sin(a), 208],
          [147 * Math.cos(t), 147 * Math.sin(t), 208],
        ])
        R(143 * Math.cos(a), 143 * Math.sin(a), 207, 143 * Math.cos(t), 143 * Math.sin(t), 207, 7, c, 10)
      }
      E(0, 0, 294, 10, 10, 6, gold)
      break
    case 'buoy':
      D(0, 0, 50, 128, 100, red, 96)
      D(0, 0, 122, 96, 44, cream, 77)
      D(0, 0, 181, 77, 74, red, 52)
      H(0, 0, 253, 45, 33, 11, ink, 'xz')
      break
    case 'kennel':
      B(0, 0, 91, 246, 236, 182, oak, 6)
      for (const h of [46, 91, 136]) B(0, 0, h, 248, 238, 4, wood)
      for (const [i, c] of [cream, '#522e2c'].entries()) {
        const radius = 60 - 11 * i
        const y = 122 + i * 8
        R(0, y - 4, 94, 0, y + 4, 94, radius, c, 32)
        B(0, y, 47, 2 * radius, 8, 94, c)
      }
      B(0, 129, 193, 66, 9, 13, cream, 4)
      for (const s of signs) for (const h of [186, 200]) dial(s * 31, 127, h, 11, cream)
      for (const s of signs) {
        R(0, 126, 262, s * 138, 126, 163, 13, cream)
        part.faces.push([wood, [0, 119, 270], [s * 132, 119, 176], [0, 119, 176]])
        part.faces.push([red, [0, -142, 278], [s * 147, -142, 164], [s * 147, 142, 164], [0, 142, 278]])
      }
      break
    case 'flag':
      D(0, 0, 145, 13, 290, trim)
      E(0, 0, 284, 25, 25, 15, gold)
      D(0, 0, 9, 73, 18, ink, 52)
      for (let i = 0; i < 8; i++) {
        const edge = (n) => [n * 17, 24 * Math.sin(n * 0.84), 253 + 9 * Math.sin(n * 0.79)]
        const low = (n) => {
          const [x, y, z] = edge(n)
          return [x, y, z - 84 + 5 * n]
        }
        part.faces.push([i % 2 ? red : '#ed6148', edge(i), edge(i + 1), low(i + 1), low(i)])
      }
      break
    case 'net':
      for (const s of signs) B(s * 145, 0, 150, 9, 221, 300, ink)
      for (let i = -13; i <= 13; i++) B(i * 10, 0, 148, 1, 16, 249, ink)
      for (let i = 1; i <= 6; i++) B(0, 0, i * 40, 284, 16, 5, ink)
      B(0, 0, 274, 290, 42, 23, cream)
      break
    case 'weights':
      for (const s of signs) B(s * 122, -10, 120, 21, 163, 240, ink, 7)
      for (const h of [61, 163, 265]) {
        B(0, 8, h - 31, 277, 113, 18, steel)
        R(-145, 35, h, 145, 35, h, 11, ink)
        for (const s of signs)
          for (const i of [68, 104])
            R(s * i, 35, h, s * (i + 27), 35, h, 34, h === 163 ? accent : ink, 12)
      }
      break
    case 'tires':
      for (let i = 0; i < 3; i++) {
        const h = 49 + i * 98
        part.profile(
          0,
          0,
          h,
          ink,
          [
            [-49, 78],
            [-48, 123],
            [-31, 144],
            [31, 144],
            [47, 123],
            [49, 78],
            [35, 66],
            [-39, 66],
            [-49, 78],
          ],
          32,
        )
        for (let j = 0; j < 20; j++) {
          const a = (j * Math.PI) / 10 + i * 0.18
          B(143 * Math.cos(a), 143 * Math.sin(a), h, 9, 26, 57, '#544b63', 3, a)
        }
      }
      D(0, 0, 280, 84, 17, steel, 84, 28)
      for (let i = 0; i < 6; i++) D(58 * Math.cos(i * 1.047), 58 * Math.sin(i * 1.047), 289, 12, 4, ink)
      D(0, 0, 290, 29, 12, ink)
      break
    case 'awning':
    case 'cart':
      B(0, 0, 50, 279, 215, 34, accent, 10)
      for (const s of signs) {
        for (const t of signs) {
          dial(s * 101, 101 * t, 27, 26, ink)
          dial(s * 101, 101 * t + 7, 27, 13, gold)
        }
        B(s * 122, -10, 157, 12, 16, 202, gold)
      }
      if (['hotel', 'airport', 'backstage'].includes(layout)) {
        for (const s of signs) E(s * 122, -10, 255, 11, 11, 11, gold)
        R(-122, -10, 255, 122, -10, 255, 9, gold)
        E(0, -10, 277, 19, 19, 19, gold)
        for (let i = 0; i < 2; i++) {
          B(0, 9, 97 + i * 62, 195 - i * 37, 142 - i * 32, 61, i ? detail : trim, 12)
          for (const s of signs) B(s * 48, 9, 97 + i * 62, 13, 145 - i * 32, 64, cream, 6)
        }
        H(0, 12, 194, 26, 15, 5, ink, 'xz')
      } else {
        B(0, 0, 92, 265, 215, 68, wood)
        B(0, 0, 132, 279, 223, 18, oak)
        for (let i = -4; i <= 4; i++) {
          const c = i % 2 ? cream : accent
          for (const s of signs) {
            part.faces.push([
              c,
              [i * 32 - 16, 0, 297],
              [i * 32 + 16, 0, 297],
              [i * 32 + 16, s * 132, 256],
              [i * 32 - 16, s * 132, 256],
            ])
            B(i * 32, s * 132, 246, 32, 12, 24, c, 3)
            R(i * 32, s * 132 - 6, 237, i * 32, s * 132 + 6, 237, 16, c, 12)
          }
        }
        R(-139, 0, 291, 139, 0, 291, 6, gold)
        for (const s of signs) B(s * 122, 0, 267, 12, 16, 52, gold)
        for (let i = -2; i <= 2; i++) {
          const x = i * 47
          if (layout === 'flowers') {
            D(x, 42, 158, 13, 34, trim, 21)
            for (let k = 0; k < 5; k++)
              E(
                x + 13 * Math.cos(k * 1.257),
                49,
                189 + 13 * Math.sin(k * 1.257),
                9,
                12,
                10,
                i % 2 ? cream : accent,
                8,
              )
            E(x, 59, 189, 8, 7, 9, gold, 8)
          } else {
            for (const y of [0, 56]) E(x, y, 163, 22, 25, 23, i % 2 ? gold : red, 10)
            E(x, 56, 186, 8, 16, 6, green)
          }
        }
      }
      break
    case 'gate':
      for (const s of signs) {
        B(s * 103, 0, 125, 17, 121, 250, red)
        B(s * 103, 0, 19, 28, 149, 38, ink)
        E(s * 67, 0, 160, 20, 74, 43, gold)
        B(s * 67, 0, 196, 14, 29, 51, ink)
      }
      B(0, 0, 218, 269, 133, 16, red)
      B(0, 0, 265, 285, 188, 28, red)
      B(0, 0, 286, 300, 244, 16, ink)
      break
    case 'throne':
      B(0, -90, 141, 239, 72, 282, gold, 26)
      B(0, -55, 163, 202, 45, 210, red, 21)
      B(0, 0, 57, 242, 242, 114, gold, 14)
      B(0, 25, 112, 204, 205, 36, red, 17)
      for (const s of signs) {
        B(119 * s, 21, 87, 38, 210, 174, gold, 13)
        E(116 * s, -86, 277, 22, 22, 22, gold)
      }
      for (const x of [-55, 0, 55]) for (const h of [168, 216]) dial(x, -33, h, 6, gold)
      for (const s of signs) {
        B(s * 117, 120, 87, 26, 14, 130, wood, 5)
        E(s * 117, 116, 172, 18, 18, 17, gold)
      }
      B(0, 0, 14, 268, 268, 28, wood, 6)
      break
    case 'oven':
    case 'stove':
    case 'hearth': {
      const stove = style === 'stove'
      B(0, 0, 133, 275, 236, 266, stove ? cream : trim, 12)
      B(0, 119, 107, 208, 15, 143, ink, 7)
      B(0, 0, 266, 295, 250, 21, stove ? steel : oak, 6)
      if (stove) {
        for (const s of signs)
          for (const t of signs) {
            D(s * 72, t * 61, 280, 48, 9, ink)
            D(s * 72, t * 61, 285, 29, 4, '#667180')
          }
        B(0, 128, 95, 177, 7, 89, '#53627a', 5)
        for (const h of [67, 92]) B(0, 133, h, 166, 4, 5, steel)
        B(0, 136, 161, 177, 22, 12, steel)
        for (let i = -2; i <= 2; i++) dial(i * 47, 119, 225, 12, red)
      } else {
        for (const s of signs)
          for (let k = 0; k < 4; k++) B(119 * s, 115, 53 + k * 45, 27, 35, 41, k % 2 ? wood : oak, 3)
        if (style === 'oven') {
          B(0, 132, 67, 201, 18, 10, steel, 3)
          for (const x of [-60, 0, 60]) {
            E(x, 137, 88, 28, 12, 19, '#eb973a')
            for (const dx of [-11, 0, 11]) B(x + dx, 148, 93, 4, 3, 14, cream)
          }
          B(0, 134, 141, 148, 13, 11, steel, 4)
        } else {
          for (const s of signs) R(70 * s, 130, 44, -61 * s, 130, 66, 13, wood)
          // Overlapping flame silhouettes with wind-bent tips.
          for (const [x, y, h, r, c] of [
            [-45, 134, 85, 32, red],
            [43, 135, 73, 35, red],
            [0, 138, 117, 43, '#ff872b'],
            [-15, 143, 69, 26, gold],
            [18, 144, 45, 19, '#fff093'],
          ]) {
            const rows = [
              [0, 0.64, 0],
              [0.21, 1, 0.04],
              [0.48, 0.77, -0.12],
              [0.72, 0.38, 0.16],
              [1, 0, -0.17],
            ]
            let prev
            for (const [t, width, dx] of rows) {
              const points = signs.map((s) => [x + r * (dx + width * s), y, 49 + h * t])
              if (prev) part.faces.push([c, ...prev, points[1], points[0]])
              prev = points
            }
          }
        }
        B(0, 0, 19, 299, 273, 38, oak)
        B(0, 127, 201, 246, 18, 26, wood)
      }
      break
    }
    case 'machine':
      B(0, 0, 37, 278, 167, 74, wood, 12)
      B(82, 0, 157, 80, 113, 197, cream, 18)
      B(0, 0, 230, 246, 115, 73, cream, 21)
      B(-88, 0, 185, 69, 101, 85, accent, 14)
      D(-88, 0, 108, 5, 71, steel)
      dial(64, 58, 208, 31, detail)
      dial(64, 66, 208, 21, cream)
      B(64, 76, 219, 5, 4, 16, ink)
      D(41, 0, 280, 20, 27, accent)
      for (const h of [269, 295]) D(41, 0, h, 23, 6, wood)
      B(-86, 0, 76, 76, 73, 5, steel)
      B(-88, 5, 88, 14, 32, 6, ink)
      R(42, 0, 295, -88, 0, 266, 2, accent)
      for (let i = 0; i < 4; i++) B(-21 + i * 12, 59, 216, 6, 5, 11, trim)
      break
    case 'flask':
      D(0, 0, 25, 131, 50, ink)
      D(0, 0, 114, 124, 128, accent, 59)
      D(0, 0, 210, 59, 64, aqua, 39)
      D(0, 0, 265, 39, 46, cream)
      D(0, 0, 292, 51, 13, steel)
      D(0, 0, 299, 36, 2, ink)
      D(0, 0, 179, 60, 8, cream, 58)
      for (let i = 0; i < 4; i++) {
        const h = 70 + i * 26,
          y = 124 - (h - 50) * 0.51
        B(0, y, h, i % 2 ? 34 : 63, 6, 6, cream)
        E(-45 + i * 6, y - 9, h, 7, 5, 8, aqua)
      }
      break
    case 'clock':
      B(0, 0, 133, 197, 179, 266, trim, 14)
      B(0, 92, 107, 131, 9, 146, ink)
      R(0, 99, 167, 0, 99, 76, 6, gold)
      dial(0, 106, 65, 32, gold)
      dial(0, 99, 219, 80, gold)
      dial(0, 107, 219, 69, cream)
      for (let i = 0; i < 12; i++) {
        const t = (i * Math.PI) / 6
        dial(56 * Math.cos(t), 115, 219 + 56 * Math.sin(t), i % 3 ? 3 : 6, trim)
      }
      dial(0, 118, 219, 9, gold)
      B(0, 0, 11, 221, 201, 22, wood, 5)
      B(0, 0, 179, 214, 188, 11, wood, 4)
      R(0, 116, 219, -27, 116, 250, 5, ink)
      R(0, 116, 219, 44, 116, 229, 4, ink)
      break
    case 'postbox':
      D(0, 0, 21, 111, 42, ink)
      D(0, 0, 144, 99, 224, red)
      D(0, 0, 253, 118, 23, trim)
      E(0, 0, 263, 115, 115, 35, red)
      B(0, 99, 202, 127, 18, 26, ink, 8)
      B(0, 102, 124, 79, 12, 70, cream, 4)
      for (const s of signs) R(0, 111, 115, s * 36, 111, 149, 3, red)
      break
    case 'speaker':
      B(0, 0, 150, 254, 214, 300, ink, 13)
      for (const h of [98, 231]) {
        const r = h === 98 ? 78 : 45
        dial(0, 107, h, r, detail)
        dial(0, 116, h, r * 0.82, '#645a77')
        dial(0, 125, h, r * 0.45, ink)
      }
      break
    case 'camera':
    case 'scope':
      tripod()
      if (style === 'scope') {
        D(0, 0, 170, 28, 34, ink)
        dial(0, 40, 194, 20, gold)
        R(111, 0, 147, -100, 0, 247, 42, accent)
        R(-95, 0, 244, -120, 0, 255, 49, gold)
        R(50, 0, 171, 135, 0, 128, 19, ink)
        R(129, 0, 131, 144, 0, 124, 23, gold)
        R(144, 0, 124, 147, 0, 123, 16, ink)
        for (const x of [-66, 63]) R(x, 0, 200 - x * 0.47, x + 11, 0, 195 - x * 0.47, 44, steel)
        R(-58, 0, 263, 7, 0, 231, 10, ink)
        R(-26, 0, 231, -26, 0, 249, 6, gold)
      } else {
        B(0, -17, 198, 242, 154, 123, ink, 14)
        B(0, -13, 272, 117, 91, 53, steel, 4)
        R(0, 54, 201, 0, 124, 201, 61, steel, 32)
        dial(0, 125, 201, 51, ink)
        dial(0, 133, 201, 28, '#718fbb')
        E(-9, 141, 211, 8, 3, 7, cream)
        B(0, 34, 272, 95, 8, 33, cream, 4)
        D(87, 0, 261, 17, 13, red)
        dial(-86, 61, 227, 10, gold)
      }
      break
    case 'rocket':
      D(0, 0, 42, 60, 55, ink, 45, 24)
      D(0, 0, 144, 78, 180, cream, 78, 32)
      D(0, 0, 69, 79, 22, red, 79, 32)
      part.profile(
        0,
        0,
        234,
        red,
        [
          [0, 78],
          [21, 71],
          [44, 53],
          [60, 31],
          [66, 0],
        ],
        32,
      )
      for (const s of signs) {
        D(s * 82, 0, 56, 40, 107, red, 12)
        D(s * 82, 0, 8, 42, 16, ink)
        B(s * 72, 0, 78, 31, 37, 95, red, 7)
      }
      dial(0, 65, 161, 49, ink)
      dial(0, 73, 161, 40, steel)
      dial(0, 81, 161, 33, aqua)
      E(-10, 90, 173, 10, 3, 7, cream)
      for (let i = 0; i < 8; i++)
        dial(44 * Math.cos(i * 0.785), 73, 161 + 44 * Math.sin(i * 0.785), 3, cream)
      break
    case 'arcade':
      B(0, -39, 149, 258, 169, 298, ink, 15)
      B(0, 44, 201, 218, 14, 104, accent, 7)
      B(0, 55, 201, 196, 14, 88, '#403864')
      B(0, 42, 272, 259, 40, 41, detail, 8)
      // A tiny pixel landscape behind the joystick and buttons.
      for (let i = -4; i <= 4; i++) {
        const h = 14 + 12 * Math.sin(i * 1.35)
        B(i * 20, 64, 158 + h / 2, 20, 5, h, detail)
      }
      dial(55, 63, 218, 14, gold)
      for (const s of signs) {
        B(-33 + s * 21, 64, 207, 16, 5, 14, cream)
        B(-33 + s * 9, 64, 202, 9, 5, 12, cream)
        B(s * 102, 126, 69, 11, 7, 79, detail)
      }
      B(0, 126, 70, 62, 7, 54, ink, 4)
      B(0, 131, 78, 38, 5, 8, gold)
      B(0, 55, 61, 257, 142, 122, accent, 10)
      B(0, 68, 124, 268, 156, 22, ink, 8)
      D(-65, 98, 148, 6, 31, steel)
      E(-65, 98, 165, 18, 18, 16, red)
      for (const s of signs) D(62 + s * 19, 97, 139, 14, 12, s > 0 ? red : gold)
      break
    case 'easel':
      tripod()
      B(0, 0, 186, 259, 25, 210, wood, 8)
      B(0, 16, 187, 227, 11, 179, cream)
      B(0, 24, 188, 204, 8, 157, aqua)
      dial(53, 28, 220, 32, gold)
      E(-33, 33, 153, 67, 7, 44, green)
      E(38, 33, 137, 64, 9, 28, '#96c65e')
      B(0, 29, 79, 279, 62, 18, oak)
      break
    case 'mirror':
    case 'monitor':
    case 'screen':
    case 'sign': {
      const mirror = style === 'mirror',
        sign = style === 'sign'
      B(0, 0, 19, 254, 157, 38, mirror ? oak : ink, 9)
      B(0, 0, 91, 36, 43, 161, mirror ? trim : ink)
      B(0, 0, 185, 297, 43, 227, mirror ? accent : ink, 16)
      B(0, 22, 185, 260, 8, 189, sign ? ink : mirror ? aqua : style === 'screen' ? cream : '#6193bd', 3)
      if (mirror) {
        for (const s of signs) for (let i = 0; i < 5; i++) dial(132 * s, 27, 102 + i * 42, 9, cream)
        for (const x of [-77, -42]) {
          const a = x === -77 ? 15 : 6
          part.faces.push([
            '#c7f5fa',
            [x - a, 28, 95],
            [x + a, 28, 95],
            [x + a + 66, 28, 276],
            [x - a + 66, 28, 276],
          ])
        }
      } else if (sign) {
        for (let i = 0; i < 4; i++) {
          B(-31, 28, 122 + i * 41, 148, 5, 12, i ? cream : gold)
          B(91, 28, 122 + i * 41, 41, 5, 12, i ? green : red)
        }
      } else if (style === 'monitor') {
        B(-44, 28, 190, 126, 5, 121, cream)
        for (let i = 0; i < 3; i++) B(-44, 32, 211 - i * 21, 88, 5, 9, i ? steel : accent)
        for (let i = 0; i < 3; i++)
          B(47 + i * 24, 28, 144 + i * 17, 13, 5, 52 + i * 34, i ? detail : accent)
      } else {
        dial(0, 29, 188, 66, accent)
        part.faces.push([cream, [-16, 40, 145], [-16, 40, 231], [40, 40, 188]])
      }
      break
    }
    default:
      throw Error('Unknown landmark ' + style)
  }
  const turned = d > w
  const transform = ([x, y, h]) => [
    u + ((turned ? y : x) * w) / 300,
    v + ((turned ? -x : y) * d) / 300,
    (h * z) / 300,
  ]
  for (const [color, ...points] of part.faces) m.faces.push([color, ...points.map(transform)])
}
