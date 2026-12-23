import { meshBuilder } from './mesh.js'
// Model a collectible around its footprint, then normalize to a unit
// enclosing circle. The same radius drives packing, shadows and rendering.
const modelPalette = [
  '#f45c45',
  '#4389ef',
  '#ffae20',
  '#20c1aa',
  '#e66d99',
  '#9872e9',
  '#80bf4a',
  '#ef7941',
]
const modelCache = new Map()
function itemMesh(name, variant) {
  const key = name + variant
  if (modelCache.has(key)) return modelCache.get(key)
  const m = meshBuilder(),
    { box: B, egg: E, disc: D, hoop: H, rod: R, profile: P } = m
  const c = modelPalette[variant % 8],
    d = modelPalette[(variant + 2) % 8],
    w = '#fff2d6',
    k = '#33304a',
    g = '#ffb629',
    l = '#59b74d',
    br = '#a35329',
    a = '#c3d6e0'
  const sides = [-1, 1],
    pi = Math.PI
  const pair = (fn) => sides.forEach(fn)
  const around = (n, r, fn) => {
    for (let i = 0; i < n; i++)
      fn(Math.cos((i * 2 * pi) / n) * r, Math.sin((i * 2 * pi) / n) * r, (i * 2 * pi) / n)
  }
  function flower(x, y, z, r) {
    around(5, r * 0.61, (u, v) => E(x + u, y + v, z, r * 0.44, r * 0.44, 2, w, 8))
    D(x, y, z + 1, r * 0.4, 3, g)
  }
  const eyes = (y, z, s = 1) => pair((i) => E(7 * i * s, y, z, 2 * s, 2 * s, 3 * s, k, 8))
  const wheels = () => pair((i) => pair((j) => R(i * 16, j * 13, 8, i * 16, j * 21, 8, 8, k, 12)))
  switch (name) {
    case 'Pip':
      puppy(m, 0, 0, 0)
      break
    case 'Maps':
      for (let i = -1; i <= 1; i++) B(i * 21, 0, 3, 21, 51, 6, i === 0 ? w : '#ffe1a2', 1)
      E(-14, 0, 7, 10, 14, 2, l)
      E(12, -10, 7, 14, 9, 2, '#53bfea')
      pair((i) => R(11, -1 + i * 7, 9, 25, -1 - i * 7, 9, 2, '#d3422c'))
      break
    case 'Books':
    case 'Notebooks':
      B(0, 0, 6, 47, 60, 10, w, 2)
      pair((i) => B(0, 0, 6 + i * 5, 52, 63, 3, c, 1))
      B(-23, 0, 6, 7, 63, 13, d, 2)
      if (name === 'Notebooks') for (let i = -24; i <= 24; i += 8) H(-24, i, 6, 6, 8, 1.6, k, 'xz')
      if (name === 'Books') {
        B(1, 0, 13, 34, 48, 2, g, 1)
        B(1, 0, 14, 28, 42, 2, '#443061', 1)
        B(1, 0, 15, 16, 16, 2, g, 1, pi / 4)
        pair((i) => B(-23, 20 * i, 7, 9, 6, 14, g, 1))
        B(14, 33, 5, 9, 15, 2, '#ed314a')
      } else {
        B(2, -9, 13, 30, 17, 2, w, 1)
        B(2, -9, 14, 20, 3, 1, k)
        flower(10, 13, 14, 8)
      }
      break
    case 'Stamps':
      B(0, 0, 2, 47, 56, 4, w, 2)
      B(0, 0, 4, 38, 47, 2, c)
      flower(0, 0, 6, 14)
      for (let i = -21; i <= 21; i += 7) pair((j) => D(j * 21, i, 5, 1.6, 1, br))
      break
    case 'Photos':
      B(0, 0, 2, 64, 52, 4, w, 2)
      B(0, -3, 4, 55, 36, 2, '#56bbeb')
      D(12, -10, 5, 7, 2, g)
      E(-9, 6, 5, 18, 8, 2, l)
      E(12, 9, 5, 15, 6, 2, '#a4d958')
      break
    case 'Film':
      B(0, 0, 2, 72, 36, 4, k, 1)
      pair((i) => {
        B(17 * i, 0, 4, 29, 21, 2, '#ac593c')
        D(17 * i, -2, 5, 7, 2, '#ffd288')
        for (let x = -30; x <= 30; x += 10) B(x, i * 14, 4, 5, 4, 2, w)
      })
      break
    case 'Letters':
      B(0, 0, 2, 44, 60, 4, w, 1)
      B(-15, 0, 4, 2, 57, 1, '#fb8172')
      for (let y = -20; y <= 12; y += 8) B(3, y, 4, y === 12 ? 16 : 28, 3, 1, '#546899')
      D(12, 19, 5, 7, 3, '#e13450')
      break
    case 'Envelopes':
      B(0, 0, 2, 63, 44, 4, w, 2)
      pair((i) => R(30 * i, -20, 4, 0, 5, 4, 1.5, br))
      D(0, 4, 6, 6, 3, c)
      break
    case 'Cards':
      B(-7, -3, 2, 40, 55, 4, k, 2, -0.31)
      B(-7, -3, 4, 35, 50, 2, c, 1, -0.31)
      B(6, 3, 6, 40, 55, 4, w, 2, 0.12)
      pair((i) => D(6 + i * 6, -1, 8, 7, 2, '#e72d56'))
      B(6, 5, 8, 17, 17, 2, '#e72d56', 1, pi / 4)
      pair((i) => D(6 + i * 10, 3 + i * 20, 8, 3, 2, k))
      break
    case 'Tickets':
      B(0, 0, 2, 58, 33, 4, g)
      pair((i) => {
        pair((j) => B(i * 31, j * 11, 2, 9, 11, 4, g, 1))
        B(i * 22, 0, 4, 3, 28, 2, br)
      })
      B(0, 0, 4, 35, 20, 2, '#9b3933', 1)
      for (let x = -11; x <= 11; x += 11) D(x, 0, 6, 4, 2, w)
      break
    case 'Seeds':
      B(0, 0, 5, 44, 55, 10, '#ffc56a', 4)
      pair((i) => B(0, i * 25, 5, 49, 9, 10, '#298552', 2))
      R(0, 14, 10, 0, -6, 10, 2, '#298552')
      pair((i) => E(i * 8, -6 + i * 3, 11, 9, 6, 3, l))
      E(0, 12, 11, 8, 5, 3, br)
      break
    case 'Cameras':
      B(0, 0, 20, 59, 29, 40, c, 6)
      B(0, 0, 35, 60, 30, 12, w, 4)
      B(0, 0, 43, 20, 18, 10, k, 3)
      D(-19, 0, 43, 5, 6, c)
      B(20, 15, 33, 10, 3, 7, g)
      R(0, 13, 19, 0, 23, 19, 17, k, 18)
      R(0, 22, 19, 0, 26, 19, 14, a, 18)
      E(0, 26, 19, 11, 5, 11, '#293058')
      E(-4, 30, 23, 3, 2, 3, w)
      break
    case 'Goggles':
      // One broad diving visor and a continuous strap.
      H(0, -5, 9, 30, 18, 4, c)
      B(0, 12, 13, 64, 16, 26, c, 7)
      B(0, 19, 13, 55, 7, 20, '#78e6ff', 3)
      B(0, 20, 5, 13, 10, 11, k, 3)
      pair((i) => B(i * 16, 23, 16, 5, 2, 9, w, 1))
      break
    case 'Glasses':
    case 'Binoculars':
      pair((i) => {
        if (name === 'Binoculars') {
          R(i * 15, -26, 14, i * 15, 23, 14, 14, k)
          R(i * 15, 16, 14, i * 15, 20, 14, 15, g)
        } else {
          R(i * 31, 9, 4, -i * 14, -11, 4, 2, k)
          R(i * 31, 10, 5, i * 31, 10, 17, 2, k)
        }
        E(i * 17, 12, 14, 14, 4, 11, '#467199')
        H(i * 17, 15, 14, 14, 12, 3, name === 'Glasses' ? k : c, 'xz')
        E(i * 17 - 4, 16, 18, 4, 1, 2, w)
      })
      R(-5, 12, 16, 5, 12, 16, 3, k)
      break
    case 'Tea':
      // The saucer and wide white bowl read differently from the tall mugs
      // even when a tiny tea tag would be hidden on the far side.
      D(0, 0, 2, 34, 4, c, 34, 28)
      H(0, 0, 4, 32, 32, 2, w)
      P(
        0,
        0,
        4,
        w,
        [
          [0, 0],
          [0, 13],
          [4, 14],
          [10, 23],
          [24, 26],
          [24, 23],
          [18, 21],
          [18, 0],
        ],
        28,
      )
      D(0, 0, 25, 23, 1, '#c5721a', 23, 24)
      H(0, 0, 28, 25, 25, 2, c)
      H(22, 0, 17, 11, 8, 2.8, w, 'xz', pi, -pi / 2)
      E(-4, 1, 27, 10, 5, 1, l)
      E(4, -5, 27, 5, 8, 1, '#a4de42')
      break
    case 'Mugs':
      P(
        -4,
        0,
        0,
        c,
        [
          [0, 0],
          [0, 17],
          [4, 20],
          [40, 23],
          [40, 20],
          [32, 19],
          [32, 0],
        ],
        24,
      )
      H(-4, 0, 40, 22, 22, 2, w)
      D(-4, 0, 35, 19.5, 1, br, 19.5, 24)
      // End the C-shaped handle at the outside of the tapered wall.
      H(19, 0, 20, 13, 12, 3.3, c, 'xz', pi, -pi / 2)
      R(15, 0, 8, 19, 0, 8, 3.3, c)
      R(17, 0, 32, 19, 0, 32, 3.3, c)
      E(-4, 21, 21, 7, 2, 7, w)
      E(-4, 23, 21, 4, 2, 4, g)
      break
    case 'Paintbrushes':
      R(0, 1, 7, 0, 33, 7, 6, br)
      B(0, -19, 7, 31, 31, 13, '#edb75d', 3)
      B(0, -5, 7, 33, 13, 15, a, 2)
      B(0, -30, 7, 32, 12, 14, c, 3)
      pair((i) => E(i * 9, -26, 13, 5, 7 + i * 3, 2, c))
      break
    case 'Pencils':
    case 'Breadsticks':
      for (let i = -1; i <= 1; i++) {
        const x = 14 * i
        R(x, -24 + 4 * i, 6, x, 30 + 4 * i, 6, 6, name === 'Breadsticks' ? g : i ? (i < 0 ? c : d) : g)
        if (name === 'Pencils') {
          R(x, -24 + 4 * i, 6, x, -32 + 4 * i, 6, 4, w)
          R(x, -31 + 4 * i, 6, x, -36 + 4 * i, 6, 2, k)
          R(x, 22 + 4 * i, 6, x, 26 + 4 * i, 6, 6, a)
        }
      }
      break
    case 'Headsets':
      H(0, 0, 10, 30, 29, 5, c, 'xy', pi, pi)
      pair((i) => {
        B(i * 30, 9, 12, 15, 29, 24, c, 6)
        B(i * 20, 9, 12, 11, 27, 25, k, 5)
      })
      break
    case 'Keys':
    case 'Wrenches':
      H(
        0,
        -19,
        4,
        13,
        13,
        4,
        name === 'Keys' ? g : a,
        'xy',
        name === 'Keys' ? 2 * pi : 1.55 * pi,
        -0.27 * pi,
      )
      B(0, 13, 4, 9, 40, 8, name === 'Keys' ? g : a, 2)
      if (name === 'Keys') {
        pair((i) => B(6, 23 + i * 7, 4, 13, 6, 8, g))
        B(-14, -10, 10, 17, 14, 6, c, 2)
      } else H(0, 30, 4, 8, 8, 4, a)
      break
    case 'Bags':
      B(0, 0, 22, 57, 29, 44, c, 6)
      pair((i) => {
        H(0, 10 * i, 41, 15, 17, 3, br, 'xz', pi)
        B(0, 15 * i, 36, 53, 4, 8, br, 1)
      })
      B(0, 16, 18, 30, 6, 22, d, 3)
      E(0, 20, 22, 4, 2, 4, g)
      break
    case 'Robots':
      B(0, 0, 22, 32, 28, 30, c, 4)
      B(0, 0, 48, 48, 35, 29, a, 5)
      B(0, 17, 48, 38, 5, 17, k, 2)
      R(0, 0, 61, 0, 0, 73, 2, k)
      E(0, 0, 74, 6, 6, 6, c)
      pair((i) => {
        B(i * 24, 0, 22, 11, 18, 24, a, 3)
        B(i * 10, 3, 6, 16, 30, 12, k, 3)
        B(i * 9, 20, 48, 6, 2, 9, '#52ffed')
      })
      B(0, 14, 22, 19, 3, 7, g)
      break
    case 'Teddies':
      E(0, 0, 20, 19, 15, 22, c)
      E(0, 0, 49, 23, 18, 20, c)
      pair((i) => {
        E(i * 18, 0, 63, 9, 7, 9, d)
        E(i * 21, 3, 25, 7, 8, 13, c)
        E(i * 14, 10, 7, 10, 13, 9, d)
      })
      E(0, 16, 44, 10, 6, 7, w)
      eyes(17, 52)
      E(0, 22, 46, 3, 2, 2, k)
      E(0, 14, 21, 10, 3, 11, w)
      break
    case 'Flowers':
      // Wrapped bouquet with the blooms above the paper cone.
      D(0, 0, 19, 7, 38, '#ffdea6', 23)
      D(0, 0, 13, 12, 8, c, 15)
      around(3, 13, (x, y) => {
        R(0, 0, 29, x, y, 49, 3, l)
        around(5, 8, (u, v) => E(x + u, y + v, 49, 6, 6, 6, c, 8))
        D(x, y, 54, 6, 6, w)
      })
      break
    case 'Plants':
      D(0, 0, 14, 15, 28, c, 20)
      D(0, 0, 27, 22, 7, c)
      D(0, 0, 31, 18, 1, br)
      around(6, 12, (x, y) => {
        R(0, 0, 30, x, y, 45, 4, l)
        E(x, y, 45, 8, 8, 12, l, 8)
      })
      E(0, 0, 50, 10, 10, 21, '#89cd44')
      break
    case 'Hats':
      D(0, 0, 3, 34, 6, c, 34, 32)
      P(
        0,
        0,
        6,
        c,
        [
          [0, 23],
          [9, 22],
          [16, 19],
          [22, 14],
          [25, 8],
          [26, 0],
        ],
        28,
      )
      D(0, 0, 10, 24, 8, w, 23, 28)
      E(0, 23, 12, 7, 3, 7, g)
      break
    case 'Mittens':
      pair((i) => {
        E(i * 15, -5, 7, 12, 20, 7, c)
        E(i * 27, 1, 7, 7, 11, 6, c)
        B(i * 15, 16, 7, 23, 12, 13, w, 4)
        flower(i * 15, -7, 14, 7)
      })
      break
    case 'Scarves':
      pair((i) => {
        B(i * 12, 2, 6, 18, 53, 10, c, 4, -i * 0.26)
        pair((j) => B(i * 18, 23 + j * 4, 11, 17, 3, 2, w, 0, -i * 0.26))
        for (let x = -6; x <= 6; x += 6) R(i * 18 + x, 26, 6, i * 21 + x, 36, 6, 2, d)
      })
      B(0, -18, 12, 44, 21, 15, d, 6)
      break
    case 'Towels':
      pair((i) => B(0, 0, 11 + i * 5, 60, 42, 10, c, 4))
      B(0, 0, 11, 57, 38, 3, w, 1)
      pair((i) => B(i * 20, 0, 21, 5, 36, 2, w))
      flower(0, 0, 22, 7)
      break
    case 'Shirts':
    case 'Shorts':
    case 'Socks':
      if (name === 'Shirts') {
        B(0, 2, 5, 43, 55, 10, c, 4)
        pair((i) => B(i * 24, -16, 5, 22, 21, 10, c, 4, i * 0.4))
        E(0, -24, 9, 10, 7, 2, w)
        flower(0, 1, 10, 10)
      } else if (name === 'Shorts') {
        B(0, -13, 6, 55, 27, 12, c, 4)
        B(0, -22, 11, 53, 7, 4, w)
        pair((i) => {
          B(i * 16, 12, 6, 25, 32, 12, c, 4, -i * 0.12)
          R(0, -22, 14, i * 7, -9, 14, 2, k)
        })
      } else
        pair((i) => {
          B(i * 15, -3, 6, 20, 47, 10, c, 5)
          E(i * 20, 15, 6, 14, 11, 6, d)
          B(i * 15, -22, 6, 22, 9, 12, d, 3)
        })
      break
    case 'Flippers':
      pair((i) => {
        B(i * 15, 9, 3, 28, 42, 6, c, 3)
        E(i * 15, -14, 6, 11, 17, 6, k)
        E(i * 15, -19, 11, 6, 8, 2, a)
        pair((j) => R(i * 15 + j * 6, -9, 6, i * 15 + j * 11, 27, 6, 2, w))
      })
      break
    case 'Shoes':
    case 'Boots':
      pair((i) => {
        B(i * 14, 0, 4, 24, 53, 8, name === 'Boots' ? k : w, 4)
        E(i * 14, 5, 10, 12, 22, 10, c)
        if (name === 'Boots') {
          B(i * 14, -12, 24, 23, 26, 39, c, 5)
          B(i * 14, -12, 40, 26, 28, 11, '#ffcf47', 3)
          E(i * 14, -12, 46, 9, 10, 2, k)
        } else {
          B(i * 14, -12, 16, 23, 26, 23, c, 6)
          E(i * 14, -12, 28, 8, 9, 2, k)
          pair((j) => B(i * 14, 8 + j * 4, 20, 17, 4, 3, w, 1))
        }
      })
      break
    case 'Remotes':
    case 'Tapes':
      B(0, 0, 6, name === 'Tapes' ? 44 : 26, 64, 12, k, 5)
      if (name === 'Tapes') {
        B(0, 0, 12, 36, 50, 2, c)
        pair((i) => D(0, i * 12, 14, 8, 3, w))
      } else {
        D(0, -14, 14, 9, 4, c)
        pair((i) => {
          for (let j = 0; j < 4; j++) B(i * 6, 7 * j, 13, 7, 4, 3, w, 1)
        })
      }
      break
    case 'Milk':
      B(0, 0, 22, 32, 32, 44, w, 2)
      B(0, 0, 8, 33, 33, 13, '#469de5', 1)
      pair((i) => {
        m.faces.push(['#469de5', [-16, i * 16, 43], [16, i * 16, 43], [16, 0, 57], [-16, 0, 57]])
        m.faces.push([w, [i * 16, -16, 43], [i * 16, 16, 43], [i * 16, 0, 57]])
        E(0, i * 16, 28, 8, 1, 9, '#469de5')
      })
      B(0, 0, 59, 32, 4, 7, w, 1)
      break
    case 'Soap':
      E(0, 0, 10, 29, 21, 11, '#ffadd5')
      E(0, 0, 17, 20, 14, 5, '#ffdeef')
      for (const [x, y, r] of [
        [17, -12, 9],
        [7, -17, 6],
        [24, 0, 5],
      ]) {
        E(x, y, 18, r, r, r, '#79daff')
        E(x - 2, y + 2, 18 + r - 1, 2, 2, 2, w)
      }
      break
    case 'Perfume':
      // Vintage atomizer with a squeeze bulb.
      D(-7, 0, 3, 16, 6, g)
      E(-7, 0, 20, 22, 17, 20, c)
      D(-7, 0, 40, 9, 10, g)
      B(-7, 0, 47, 19, 15, 9, '#ffde89', 3)
      R(0, 0, 47, 18, 0, 47, 2, k)
      E(22, 0, 44, 10, 9, 8, '#ec4f98')
      E(-7, 16, 21, 10, 2, 10, w)
      E(-7, 18, 21, 6, 2, 6, g)
      break
    case 'Jars':
      // Square glass storage jar with a cork stopper.
      B(0, 0, 18, 40, 40, 36, '#98dcd8', 7)
      D(0, 0, 35, 18, 8, '#62b9bc')
      D(0, 0, 42, 15, 9, '#bb6c3e', 17)
      pair((i) => {
        B(0, 20 * i, 18, 23, 2, 15, w, 1)
        B(0, 21 * i, 18, 14, 2, 4, '#48858d')
      })
      break
    case 'Jam':
      D(0, 0, 17, 19, 34, '#b51c50', 21)
      D(0, 0, 32, 26, 10, w, 21)
      around(10, 21, (x, y, t) => B(x, y, 32, 8, 7, 10, '#ee3855', 1, t))
      D(0, 0, 39, 21, 6, '#ee3855')
      for (let i = -1; i <= 1; i++) {
        B(0, i * 11, 42, i ? 32 : 40, 4, 1, w)
        B(i * 11, 0, 42, i ? 4 : 5, i ? 32 : 40, 1, w)
      }
      flower(0, 0, 43, 9)
      E(0, 19, 14, 11, 2, 10, w)
      E(0, 21, 14, 6, 2, 6, '#ed334d')
      break
    case 'Paint':
      D(0, 0, 18, 19, 36, a, 23)
      D(0, 0, 35, 24, 5, k)
      D(0, 0, 38, 21, 2, c)
      H(0, 0, 31, 25, 22, 2, k, 'xz', pi)
      R(-10, 0, 52, 10, 0, 52, 3, br)
      around(7, 22, (x, y, t) => {
        const drip = 9 + 4 * Math.cos(t * 3)
        E(x, y, 39 - drip, 5, 5, drip, c, 8)
      })
      break
    case 'Flasks':
      D(0, 0, 3, 26, 6, '#52d4ed')
      D(0, 0, 17, 26, 22, '#6152d9', 14)
      D(0, 0, 34, 14, 12, '#98ecff', 7)
      D(0, 0, 48, 7, 17, '#98ecff')
      D(0, 0, 57, 11, 6, '#47b9da')
      D(0, 0, 60, 6, 1, k)
      pair((i) => E(i * 8, 18 - i * 3, 15 + i * 5, 4, 4, 4, w))
      break
    case 'Candles':
      D(0, 0, 3, 24, 6, g)
      D(0, 0, 24, 17, 42, c)
      D(0, 0, 45, 18, 6, w)
      around(5, 15, (x, y, t) => E(x, y, 42, 4, 4, 9 + 4 * Math.sin(t), w, 8))
      R(0, 0, 47, 0, 0, 55, 2, k)
      E(0, 0, 60, 7, 7, 9, '#ff7218')
      D(0, 0, 69, 6, 13, g, 0)
      E(0, 5, 59, 4, 3, 6, '#ffed68')
      break
    case 'Tubes':
      D(0, 0, 5, 10, 10, k)
      D(0, 0, 15, 8, 11, a, 16)
      P(0, 0, 20, w, [
        [0, 16],
        [22, 18, 11],
        [39, 21, 3],
        [39, 0],
      ])
      P(0, 0, 20, c, [
        [2, 17],
        [18, 19, 13],
      ])
      B(0, 0, 59, 44, 7, 6, a, 1)
      break
    case 'Bottles':
    case 'Cans':
    case 'Lanterns':
      {
        const h = name === 'Cans' ? 33 : 47
        P(0, 0, 0, name === 'Lanterns' ? g : c, [
          [0, 0],
          [0, 17],
          [4, 19],
          [h - 13, 19],
          [h, name === 'Cans' ? 19 : 9],
          [h, 0],
        ])
        D(0, 0, 17, 19.4, 12, w)
        if (name === 'Cans') {
          H(20, 0, 17, 12, 12, 3, c, 'xz', pi, -pi / 2)
          R(-14, 0, 12, -36, 0, 40, 5, c)
          H(0, 0, h, 14, 18, 3, c, 'xz', pi)
        } else if (name === 'Lanterns') {
          D(0, 0, 3, 22, 6, k)
          D(0, 0, h, 22, 13, k, 9)
          H(0, 0, h + 10, 9, 10, 2, k, 'xz')
        } else D(0, 0, h + 4, 10, 9, d)
      }
      break
    case 'Bowls':
    case 'Popcorn':
      P(0, 0, 0, c, [
        [0, 0],
        [0, 15],
        [7, 20],
        [30, 31],
        [30, 27],
        [6, 12],
        [6, 0],
      ])
      H(0, 0, 30, 29, 29, 2, w)
      if (name === 'Popcorn') {
        around(9, 18, (x, y) => E(x, y, 32, 9, 9, 9, w))
        E(0, 0, 36, 14, 14, 12, g)
      }
      break
    case 'Badges':
      pair((i) => B(10 * i, 17, 3, 14, 32, 6, '#365398', 1, -i * 0.36))
      around(10, 18, (x, y) => D(x, y - 6, 7, 8, 7, c, 8, 8))
      D(0, -6, 10, 19, 6, w)
      D(0, -6, 14, 15, 4, '#365398')
      pair((i) => R(-4, 1, 17, i < 0 ? -11 : 10, i < 0 ? -6 : -14, 17, 3, w))
      break
    case 'Cookies':
      D(0, 0, 5, 26, 10, '#c8732e')
      around(10, 22, (x, y) => E(x, y, 6, 8, 8, 6, '#da893c', 8))
      D(0, 0, 9, 23, 6, '#da893c')
      around(5, 16, (x, y, t) => B(x, y, 12, 9, 9, 4, '#663330', 1, t))
      B(0, 0, 12, 9, 9, 4, '#663330', 1, 0.42)
      break
    case 'Donuts':
    case 'Ropes':
    case 'Records':
    case 'Coins':
    case 'Buttons':
    case 'Compasses':
      if (name === 'Donuts') {
        H(0, 0, 10, 20, 20, 10, br)
        H(0, 0, 15, 20, 20, 8, c)
        around(9, 20, (x, y, a) => B(x, y, 23, 7, 2, 2, w, 1, a + 0.6))
        break
      }
      if (name === 'Ropes') {
        for (let i = 0; i < 3; i++) H(0, 0, 4 + i * 8, 22, 22, 4, '#ce8035')
        R(22, 0, 20, 23, 26, 4, 4, br)
        break
      }
      D(0, 0, 4, 29, 8, name === 'Records' ? k : name === 'Coins' ? g : c)
      if (name === 'Buttons') around(4, 9, (x, y) => D(x, y, 9, 4, 2, k))
      else if (name === 'Compasses') {
        D(0, 0, 9, 24, 3, w)
        B(0, 0, 12, 6, 40, 3, c, 1, 0.48)
      } else {
        D(0, 0, 9, name === 'Records' ? 12 : 20, 3, name === 'Records' ? c : g)
        D(0, 0, 11, 5, 2, w)
      }
      break
    case 'Watches':
    case 'Whistles':
    case 'Rolls':
    case 'Spools':
    case 'Bolts':
      if (name === 'Watches') {
        B(0, 0, 3, 18, 67, 6, c, 3)
        D(0, 0, 8, 17, 10, g)
        D(0, 0, 14, 14, 4, w)
        B(0, -5, 17, 3, 12, 2, k)
        B(4, 0, 17, 9, 3, 2, k)
      } else if (name === 'Whistles') {
        B(0, 14, 8, 17, 30, 16, c, 4)
        E(0, -8, 12, 18, 18, 12, c)
        B(0, 1, 22, 10, 5, 2, k)
      } else if (name === 'Rolls') {
        R(0, -32, 12, 0, 32, 12, 12, w)
        R(0, -6, 12, 0, 6, 12, 12.4, c)
      } else {
        D(0, 0, 19, 14, 38, name === 'Bolts' ? a : c)
        D(0, 0, 39, 22, 9, name === 'Bolts' ? k : g, 22, 6)
        D(0, 0, 4, 20, 8, name === 'Bolts' ? a : g)
      }
      break
    case 'Bows':
    case 'Treats':
    case 'Bones':
    case 'Scissors':
      if (name === 'Bows') B(0, 0, 10, 19, 22, 19, d, 6)
      if (name === 'Bones') B(0, 0, 9, 45, 11, 11, w, 5)
      if (name === 'Treats') E(0, 0, 12, 18, 14, 12, c)
      pair((i) => {
        if (name === 'Scissors') {
          H(i * 13, 18, 4, 10, 11, 4, c)
          R(i * 9, 10, 5, -i * 14, -33, 5, 4, a)
        } else if (name === 'Bones') pair((j) => E(i * 23, j * 7, 9, 9, 9, 9, w))
        else if (name === 'Bows') {
          E(i * 19, 0, 9, 13, 17, 9, c)
          B(i * 13, 15, 3, 12, 28, 5, c, 2, -i * 0.45)
        } else B(i * 21, 0, 11, 13, 18, 10, d, 3, i * 0.3)
      })
      break
    // Long handled tools.
    case 'Shovels':
    case 'Brushes':
    case 'Hammers':
    case 'Rackets':
      R(0, 0, 5, 0, 36, 5, 5, br)
      if (name === 'Rackets') {
        H(0, -14, 5, 21, 24, 3, c)
        for (let i = -12; i <= 12; i += 6) {
          R(i, -33, 5, i, 5, 5, 1, w)
          R(-17, i - 14, 5, 17, i - 14, 5, 1, w)
        }
      } else if (name === 'Hammers') {
        B(0, -9, 10, 48, 20, 20, a, 4)
        B(0, 13, 9, 9, 49, 9, br, 2)
      } else {
        B(0, -14, 5, 34, 36, 9, c, 4)
        if (name === 'Brushes') for (let i = -12; i <= 12; i += 6) B(i, -14, 12, 3, 28, 10, w, 1)
      }
      break
    case 'Bread':
    case 'Cakes':
    case 'Sushi':
    case 'Mushrooms':
    case 'Cones':
      if (name === 'Bread') {
        B(0, 0, 14, 40, 58, 28, '#dd8c34', 13)
        for (let i = -1; i <= 1; i++) B(0, i * 14, 28, 24, 4, 2, w, 1, 0.27)
      }
      if (name === 'Cakes') {
        D(0, 0, 10, 27, 20, c)
        D(0, 0, 19, 28, 6, w)
        D(0, 0, 28, 18, 14, c)
        D(0, 0, 36, 19, 6, w)
        around(8, 23, (x, y) => E(x, y, 22, 4, 4, 4, '#ff8595', 8))
        E(0, 0, 44, 8, 8, 8, '#e73641')
      }
      if (name === 'Sushi') {
        B(0, 0, 9, 34, 52, 18, w, 7)
        B(0, 0, 20, 36, 59, 11, '#ff7359', 5)
        B(0, 0, 26, 36, 13, 2, k)
      }
      if (name === 'Mushrooms') {
        D(0, 0, 14, 12, 28, w, 9)
        E(0, 0, 28, 26, 26, 16, c)
        around(6, 17, (x, y) => E(x, y, 39, 5, 5, 3, w))
      }
      if (name === 'Cones') {
        D(0, 0, 18, 4, 36, '#d77f28', 18)
        D(0, 0, 32, 19, 7, '#ffbc51')
        E(0, 0, 42, 22, 22, 14, c)
        E(0, 0, 53, 16, 16, 11, w)
        E(0, 0, 64, 7, 7, 7, '#e8344b')
      }
      break
    case 'Limes':
      // Cut face with pale pith and separated citrus segments.
      P(0, 0, 0, '#2ba853', [
        [0, 0],
        [3, 12],
        [10, 21],
        [19, 25],
        [30, 26],
        [34, 25],
        [34, 0],
      ])
      D(0, 0, 34, 23, 2, '#f3ffc2')
      D(0, 0, 35, 20, 2, '#b9e134')
      around(8, 20, (x, y) => R(0, 0, 36, x, y, 36, 1.5, '#f3ffc2'))
      D(0, 0, 37, 4, 2, w)
      break
    case 'Apples':
    case 'Cherries':
    case 'Balls':
    case 'Yarn':
    case 'Balloons':
      if (name === 'Cherries') {
        pair((i) => {
          E(14 * i, 0, 13, 13, 13, 13, '#ed334d')
          R(14 * i, 0, 24, 0, 0, 51, 2, l)
        })
        break
      }
      E(0, 0, 26, 26, 26, name === 'Balloons' ? 33 : 26, name === 'Apples' ? '#ee432c' : c, 16)
      if (name === 'Apples') {
        R(0, 0, 48, 3, 0, 63, 3, br)
        E(10, 0, 58, 10, 6, 3, l)
      } else if (name === 'Balloons') {
        D(0, 0, -8, 8, 8, c, 2)
        E(-8, 22, 37, 5, 3, 9, w)
      } else if (name === 'Yarn') {
        for (let i = -1; i <= 1; i++) H(i * 8, 0, 26, 25 - i * i, 25 - i * i, 3, d, 'yz')
        R(15, 18, 24, 20, 16, 4, 3, c)
        R(20, 16, 4, 30, 10, 3, 3, c)
      } else {
        H(0, 0, 26, 26, 26, 2, w)
        H(0, 0, 26, 26, 26, 2, k, 'xz')
        H(0, 0, 26, 26, 26, 2, w, 'yz')
      }
      break
    case 'Shells':
      E(0, 0, 7, 27, 22, 10, '#ffb090')
      for (let i = -3; i <= 3; i++) {
        const x = 27 * Math.sin(i * 0.44),
          y = 7 - 27 * Math.cos(i * 0.44)
        R(0, 17, 9, x, y, 10, 6, i % 2 ? w : '#ffb090')
        E(x, y, 10, 6, 6, 6, '#ffd3b3', 8)
      }
      B(0, 19, 6, 29, 10, 10, '#f38a7b', 3)
      break
    case 'Leaves':
    case 'Feathers':
    case 'Carrots':
    case 'Fans':
      if (name === 'Carrots') {
        E(0, 4, 12, 13, 26, 12, '#ff7b13')
        pair((i) => R(0, -15, 11, i * 10, -34, 11, 5, l))
      } else if (name === 'Leaves' || name === 'Feathers') {
        if (name === 'Leaves') E(0, 0, 6, 15, 33, 6, l)
        else
          for (let j = 0; j < 6; j++) pair((i) => R(0, j * 9 - 19, 4, i * (10 + j), j * 9 - 30, 4, 4, c))
        if (name === 'Leaves') {
          R(0, -26, 9, 0, 0, 12, 1.3, '#b3dc55')
          R(0, 0, 12, 0, 27, 9, 1.3, '#b3dc55')
          R(0, 26, 6, 0, 37, 5, 2, l)
        } else R(0, -27, 8, 0, 29, 8, 2, w)
      } else
        for (let i = -4; i <= 4; i++)
          R(0, 19, 5, Math.sin(0.25 * i) * 44, 19 - Math.cos(0.25 * i) * 44, 5, 6, i % 2 ? d : c)
      break
    case 'Trucks':
    case 'Planes':
    case 'Boats':
    case 'Rockets':
      if (name === 'Trucks') {
        wheels()
        B(0, 0, 17, 57, 32, 15, c, 4)
        B(-17, 0, 31, 22, 32, 22, d, 3)
        B(-17, 16, 34, 15, 2, 10, k)
      }
      if (name === 'Planes') {
        E(0, 0, 11, 10, 36, 10, w)
        B(0, 2, 11, 74, 14, 6, c, 3)
        B(0, -27, 13, 29, 9, 6, c, 3)
        E(0, 18, 19, 6, 8, 3, k)
      }
      if (name === 'Boats') {
        B(0, 0, 8, 60, 29, 16, c, 7)
        R(0, 0, 13, 0, 0, 59, 2, k)
        for (let i = 0; i < 8; i++) B(13 - i * 1.5, 0, 19 + i * 5, 26 - i * 3, 3, 5, w)
      }
      if (name === 'Rockets') {
        D(0, 0, 30, 15, 50, w)
        D(0, 0, 64, 15, 20, c, 0)
        E(0, 14, 42, 8, 3, 8, k)
        pair((i) => B(i * 16, 0, 10, 12, 9, 21, c, 3))
      }
      break
    case 'Ducks':
    case 'Fish':
    case 'Paws':
      if (name === 'Ducks') {
        E(0, 0, 14, 22, 27, 15, g)
        E(0, 13, 34, 16, 16, 16, g)
        eyes(27, 38)
        E(0, 29, 32, 13, 10, 4, '#ff641c')
      }
      if (name === 'Fish') {
        E(-4, 0, 10, 25, 15, 10, c)
        pair((i) => E(21, i * 8, 9, 10, 8, 6, d))
        D(-16, 0, 19, 4, 3, k)
      }
      if (name === 'Paws') {
        E(0, 9, 7, 21, 16, 7, c)
        for (let i = -1.5; i < 2; i++) E(i * 14, -14 + 5 * Math.abs(i), 7, 7, 9, 7, c)
      }
      break
    case 'Gifts':
    case 'Dice':
    case 'Blocks':
      B(0, 0, 22, 46, 46, 44, name === 'Dice' ? w : c, 5)
      if (name === 'Gifts') {
        const ribbon = variant === 2 ? '#9652bd' : g
        B(0, 0, 40, 49, 49, 10, c, 2)
        pair((i) => {
          B(0, 0, 23, 10, 51, 46, ribbon, 1, i > 0 ? 0 : pi / 2)
          H(10 * i, 0, 53, 10, 7, 3, ribbon, 'xz')
        })
      } else if (name === 'Blocks') {
        B(0, 0, 44, 36, 36, 2, w, 1)
        B(0, 0, 46, 19, 19, 3, d, 1)
        B(0, 23, 22, 31, 2, 31, w, 1)
        E(0, 24, 22, 11, 2, 11, d)
      } else {
        D(0, 0, 44, 5, 3, k)
        pair((i) => {
          D(i * 12, i * 12, 44, 5, 3, k)
          E(i * 10, 23, 21, 5, 2, 5, k)
          pair((j) => E(23 * i, 11 * j, 22, 2, 5, 5, k))
        })
      }
      break
    case 'Stars':
    case 'Snowflakes':
    case 'Gems':
    case 'Moons':
    case 'Crowns':
      if (name === 'Gems')
        P(
          0,
          0,
          0,
          c,
          [
            [0, 8],
            [17, 28],
            [29, 17],
            [29, 0],
          ],
          7,
        )
      else if (name === 'Moons') H(0, 0, 7, 21, 21, 9, g, 'xy', pi * 1.44, 0.28 * pi)
      else if (name === 'Crowns') {
        D(0, 0, 8, 25, 16, g)
        around(7, 18, (x, y) => {
          D(x, y, 24, 8, 22, g, 1)
          E(x, y, 35, 3, 3, 3, c)
        })
      } else if (name === 'Stars') {
        for (let i = 0; i < 5; i++) {
          const t = i * pi * 0.4,
            p = (a, r) => [r * Math.sin(a), -r * Math.cos(a), 6]
          const tip = p(t, 31),
            left = p(t - pi * 0.2, 13),
            right = p(t + pi * 0.2, 13)
          for (const z of [0, 14]) m.faces.push([g, [0, 0, z], left, tip], [g, [0, 0, z], tip, right])
        }
      } else {
        around(6, 27, (x, y) => R(0, 0, 7, x, y, 7, 4, w))
        D(0, 0, 7, 13, 12, w)
      }
      break
    case 'Notes':
    case 'Masks':
      if (name === 'Notes') {
        pair((i) => {
          E(i * 14 - 4, 17, 6, 11, 8, 6, c)
          B(i * 14 + 3, 0, 6, 6, 39, 9, c)
        })
        B(3, -18, 6, 34, 10, 9, c)
      } else {
        pair((i) => H(i * 14, 0, 7, 13, 10, 6, c))
        E(0, 10, 7, 7, 12, 7, g)
      }
      break
    // Fitness and competition
    case 'Gloves':
      pair((i) => {
        B(i * 16, 15, 9, 20, 19, 17, k, 4)
        B(i * 16, 18, 18, 17, 7, 2, w)
        E(i * 17, -8, 13, 14, 19, 13, c)
        E(i * 8, 3, 10, 7, 11, 9, c)
      })
      break
    case 'Stopwatches':
      B(0, -22, 7, 8, 18, 7, k)
      B(0, -29, 7, 17, 8, 10, c, 2)
      B(19, -15, 6, 10, 10, 10, k, 1, 0.7)
      D(0, 4, 6, 24, 12, c)
      D(0, 4, 12, 19, 2, w)
      around(12, 16, (x, y) => D(x, y + 4, 14, 1.5, 2, k, 1.5, 6))
      R(0, 4, 15, 9, -6, 15, 2, '#e53424')
      D(0, 4, 16, 3, 2, k)
      break
    case 'Dumbbells':
      R(-29, 0, 15, 29, 0, 15, 5, a, 12)
      R(-11, 0, 15, 11, 0, 15, 6, k)
      pair((i) => {
        R(i * 16, 0, 15, i * 27, 0, 15, 16, c)
        R(i * 27, 0, 15, i * 32, 0, 15, 13, k)
        R(i * 32, 0, 15, i * 35, 0, 15, 6, a)
      })
      break
    case 'Kettlebells':
      H(0, 0, 35, 18, 19, 6, k, 'xz')
      D(0, 0, 4, 17, 8, k)
      E(0, 0, 18, 25, 20, 19, c)
      R(0, 18, 18, 0, 21, 18, 10, w)
      R(0, 21, 18, 0, 22, 18, 6, k)
      break
    case 'Medals':
      pair((i) => B(i * 10, -13, 4, 12, 39, 5, c, 1, i * 0.49))
      D(0, 13, 6, 20, 8, g)
      D(0, 13, 10, 16, 2, '#ee7824')
      B(0, 13, 12, 6, 19, 3, w)
      B(-3, 6, 12, 8, 5, 3, w)
      break
    case 'Trophies':
      B(0, 0, 6, 34, 25, 12, k, 3)
      B(0, 13, 6, 21, 2, 7, g)
      D(0, 0, 20, 11, 18, g, 5)
      pair((i) => H(i * 20, 0, 40, 11, 12, 3, g, 'xz'))
      D(0, 0, 40, 8, 26, g, 23)
      D(0, 0, 53, 18, 1, br)
      break
    case 'Mats':
      B(0, 6, 2, 53, 46, 4, c, 2)
      R(-27, -17, 10, 27, -17, 10, 10, c, 16)
      pair((i) => {
        R(i * 27, -17, 10, i * 28, -17, 10, 6, w, 12)
        B(0, 19 + i * 4, 4, 49, 3, 1, w)
      })
      break
    case 'Headbands':
      H(0, 0, 6, 27, 19, 6, c)
      H(0, 0, 10, 27, 19, 3, w)
      B(0, 19, 8, 19, 13, 15, c, 4)
      B(0, 20, 16, 11, 4, 2, w)
      break
    // Kitchen and market
    case 'Pancakes':
      for (let i = 0; i < 3; i++) {
        D(0, 0, 4 + i * 8, 26, 8, '#ffb957')
        D(0, 0, 7 + i * 8, 26.5, 3, '#c5722d')
      }
      E(2, 0, 24, 18, 17, 2, br)
      B(0, 0, 28, 16, 14, 5, '#ffec72', 2, 0.3)
      break
    case 'Eggs':
      E(0, 0, 4, 26, 22, 4, w)
      E(14, 7, 4, 14, 13, 4, w)
      E(-9, -12, 4, 13, 16, 4, w)
      E(-3, 1, 8, 13, 13, 10, g)
      E(0, 4, 17, 4, 2, 2, w)
      break
    case 'Spoons':
      B(0, 16, 5, 10, 36, 9, c, 4)
      E(0, -14, 5, 15, 20, 5, a)
      E(0, -14, 9, 10, 14, 2, '#8095af')
      break
    case 'Pans':
      R(0, 0, 9, 0, 34, 9, 5, c)
      D(0, -10, 6, 19, 12, k, 24)
      D(0, -10, 12, 20, 1, '#68607a')
      break
    case 'Whisks':
      B(0, 20, 9, 13, 32, 14, c, 5)
      for (const r of [6, 15]) H(0, -12, 9, r, 22, 2.5, a)
      H(0, -12, 9, 20, 9, 2.5, a, 'yz')
      break
    case 'Pears':
      E(0, 0, 17, 21, 21, 18, '#b3d641')
      E(0, 0, 31, 14, 14, 16, '#b3d641')
      R(0, 0, 44, 5, 0, 57, 3, br)
      E(-7, 0, 49, 10, 6, 3, l)
      break
    case 'Berries':
      D(0, 0, 14, 5, 27, '#eb274e', 23)
      E(0, 0, 27, 23, 23, 10, '#eb274e')
      around(6, 16, (x, y) => E(x, y, 20, 2, 2, 3, w, 6))
      around(5, 9, (x, y, t) => B(x, y, 36, 19, 9, 5, l, 2, t))
      break
    case 'Grapes':
      for (let i = 0; i < 3; i++)
        for (let j = 0; j <= i; j++) E((j - i / 2) * 18, 16 - i * 17, 10, 11, 11, 10, '#8650cc', 9)
      E(0, -8, 22, 11, 11, 10, '#b659e6')
      E(9, -23, 22, 15, 8, 4, l)
      R(0, -14, 15, -5, -30, 29, 3, br)
      break
    case 'Melons':
      H(0, 0, 6, 28, 28, 6, l, 'xy', pi)
      for (let i = 0; i < 12; i++) {
        const point = (t) => [26 * Math.cos(t), 26 * Math.sin(t), 10]
        m.faces.push(['#ff4855', [0, 0, 10], point((i * pi) / 12), point(((i + 1) * pi) / 12)])
      }
      R(-26, 0, 5, 26, 0, 5, 5, '#ff4855')
      for (let i = -1; i <= 1; i++) E(i * 12, 15 - Math.abs(i) * 6, 11, 2, 3, 1, k, 6)
      break
    case 'Peppers':
      around(3, 9, (x, y) => E(x, y, 24, 12, 12, 24, variant % 2 ? g : '#f44029'))
      D(0, 0, 46, 15, 7, '#26884a', 6)
      R(0, 0, 48, 10, 0, 61, 4, l)
      break
    case 'Macarons':
      D(0, 0, 15, 23, 9, w)
      pair((i) => E(0, 0, 15 + i * 8, 25, 25, 9, c))
      break
    case 'Pretzels':
      pair((i) => {
        H(i * 12, -4, 6, 14, 15, 6, '#cf6421')
        R(-i * 13, -2, 8, i * 12, 17, 8, 5, '#ef8c31')
        pair((j) => D(i * 24, j * 8, 12, 2, 2, w))
      })
      H(0, 0, 6, 23, 19, 5, '#df7626', 'xy', pi)
      break
    case 'Pizzas':
      D(0, 0, 5, 30, 10, '#d9822c')
      D(0, 0, 10, 26, 3, '#ffca4b')
      around(5, 16, (x, y) => D(x, y, 12, 6, 3, '#db372c'))
      D(0, 0, 12, 6, 3, '#db372c')
      break
    case 'Chopsticks':
      pair((i) => {
        R(i * 12, -32, 4, i * 6, 33, 4, 3.5, br)
        R(i * 12, -32, 4, i * 10, -13, 4, 4, c)
        R(i * 11, -25, 4, i * 11, -22, 4, 4.5, g)
      })
      break
    case 'Plates':
      D(0, 0, 4, 20, 8, w, 30)
      H(0, 0, 8, 27, 27, 2, c)
      flower(0, 0, 8, 11)
      break
    case 'Teapots':
      H(22, 0, 19, 13, 14, 4, c, 'xz')
      R(-14, 0, 12, -35, 0, 33, 7, c)
      E(0, 0, 18, 23, 23, 19, c)
      D(0, 0, 35, 18, 5, w, 13)
      E(0, 0, 41, 6, 6, 6, g)
      break
    case 'Bananas':
      for (let i = -1; i <= 1; i++) {
        H(0, -9, 9 + i * 3, 25, 18 + i * 6, 6, '#ffd12d', 'xy', pi)
        R(i * 25, -6, 9, i * 26, -14, 10, 4, br)
      }
      break
    case 'Hotdogs':
      pair((i) => E(i * 9, 0, 11, 11, 30, 11, '#ffad49'))
      R(0, -32, 17, 0, 32, 17, 8, '#be4321', 12)
      for (let i = -3; i < 3; i++) R((i % 2) * 6, i * 8, 25, ((i + 1) % 2) * 6, (i + 1) * 8, 25, 2, g)
      break
    case 'Pies':
      D(0, 0, 8, 22, 16, '#d87932', 29)
      D(0, 0, 16, 25, 2, '#b72e42')
      for (const i of [-14, 0, 14]) {
        B(i, 0, 18, 7, i ? 39 : 50, 4, '#ffbc5b', 2)
        B(0, i, 20, i ? 39 : 50, 7, 4, '#ffbc5b', 2)
      }
      break
    case 'Sandwiches':
      pair((i) => B(0, 0, 16 + i * 11, 45, 38, 10, '#ec9c43', 5))
      B(0, 0, 13, 48, 41, 6, l, 2, -0.23)
      B(0, 0, 19, 46, 40, 6, '#ffdf44', 2, 0.25)
      B(0, 0, 32, 38, 32, 2, w, 1)
      break
    // Home, desk and workshop
    case 'Pillows':
      E(0, 0, 13, 31, 24, 13, c)
      pair((i) => pair((j) => E(i * 21, j * 15, 11, 8, 7, 6, c, 8)))
      H(0, 0, 12, 30, 23, 2, w)
      D(0, 0, 26, 4, 2, d)
      break
    case 'Slippers':
      pair((i) => {
        E(i * 14, 0, 5, 12, 29, 5, w)
        E(i * 14, -10, 11, 13, 18, 11, c)
        E(i * 14, -10, 22, 6, 6, 5, w, 8)
      })
      break
    case 'Hangers':
      H(0, -16, 4, 9, 10, 3, a, 'xy', pi * 1.5, pi)
      pair((i) => R(0, -6, 4, i * 32, 15, 4, 4, c))
      R(-32, 15, 4, 32, 15, 4, 4, c)
      break
    case 'Mirrors':
      B(0, 19, 5, 12, 31, 9, c, 4)
      E(0, -10, 6, 21, 24, 6, c)
      E(0, -10, 10, 17, 20, 4, '#82dbff')
      B(4, -11, 14, 5, 24, 1, w, 0, 0.55)
      break
    case 'Combs':
      B(0, -9, 4, 63, 12, 8, c, 4)
      for (let i = -28; i <= 28; i += 7) B(i, 5, 4, 4, 23, 6, c, 2)
      break
    case 'Toothbrushes':
      B(0, 13, 4, 11, 47, 8, c, 4)
      B(0, -20, 4, 12, 28, 8, w, 4)
      for (let i = 0; i < 5; i++) B(0, -30 + i * 5, 12, 11, 4, 10, i % 2 ? c : w, 1)
      break
    case 'Sponges':
      B(0, 0, 4, 50, 37, 8, '#287e62', 4)
      B(0, 0, 14, 50, 37, 15, '#ffdb3a', 6)
      around(6, 13, (x, y) => D(x, y, 22, 3, 1, g, 3, 7))
      break
    case 'Collars':
      H(0, -6, 6, 25, 18, 6, c)
      B(0, 13, 7, 14, 9, 14, a, 2)
      D(0, 23, 5, 10, 7, g)
      D(0, 23, 9, 4, 1, w)
      break
    case 'Frisbees':
      E(0, 0, 6, 31, 31, 7, c)
      H(0, 0, 9, 22, 22, 2, w)
      D(0, 0, 13, 9, 2, d)
      break
    case 'Calculators':
      B(0, 0, 6, 42, 59, 12, c, 4)
      B(0, -16, 12, 34, 15, 3, k, 1)
      B(0, -16, 14, 28, 10, 2, '#acedd9')
      for (let i = 0; i < 3; i++)
        for (let j = -1; j <= 1; j++) B(j * 12, i * 10 - 1, 13, 9, 7, 4, i === 2 && j === 1 ? g : w, 1)
      break
    case 'Rulers':
      B(0, 0, 3, 69, 21, 6, g, 2)
      for (let i = -5; i <= 5; i++) B(6 * i, -6, 6, 2, i % 2 ? 6 : 10, 1, k)
      break
    case 'Clips':
      H(0, -13, 4, 13, 13, 4, c, 'xy', pi, pi)
      R(-13, -13, 4, -13, 24, 4, 4, c)
      R(13, -13, 4, 13, 17, 4, 4, c)
      H(4, 17, 4, 9, 9, 4, c, 'xy', pi)
      R(-5, 17, 4, -5, -9, 4, 4, c)
      break
    case 'Erasers':
      B(0, 0, 8, 50, 28, 16, '#ff87a2', 5)
      B(-7, 0, 8, 24, 30, 18, w, 2)
      B(-7, 0, 8, 14, 31, 19, c, 2)
      break
    case 'Palettes':
      E(0, 0, 5, 31, 24, 5, '#e5a564')
      around(6, 18, (x, y, t) => D(x * 1.2, y * 0.88, 10, 6, 4, modelPalette[Math.round((t * 3) / pi)]))
      E(-6, 0, 10, 6, 8, 2, br)
      break
    case 'Gears':
      H(0, 0, 6, 16, 16, 7, a)
      around(8, 23, (x, y, t) => B(x, y, 6, 13, 11, 12, a, 1, t))
      H(0, 0, 12, 12, 12, 3, c)
      break
    case 'Batteries':
      pair((i) => {
        R(i * 12, -23, 10, i * 12, 25, 10, 10, k, 12)
        R(i * 12, -25, 10, i * 12, -10, 10, 10.5, c, 12)
        R(i * 12, -29, 10, i * 12, -25, 10, 5, a)
        B(i * 12, 6, 20, 11, 3, 2, w)
        B(i * 12, 6, 20, 3, 11, 2, w)
      })
      break
    case 'Circuits':
      B(0, 0, 3, 52, 47, 6, '#139874', 2)
      for (let i = -1; i <= 1; i++) {
        B(0, i * 8, 6, 43, 3, 2, g)
        B(i * 8, 0, 6, 3, 39, 2, a)
      }
      B(0, 0, 10, 26, 25, 9, k, 2)
      B(0, 0, 15, 13, 12, 2, a)
      break
    case 'Bulbs':
      D(0, 0, 10, 12, 20, k)
      for (let i = 0; i < 3; i++) D(0, 0, 5 + i * 6, 14, 3, a)
      E(0, 0, 36, 23, 23, 24, '#ffda51')
      E(7, 15, 48, 6, 5, 7, w)
      break
    case 'Magnets':
      H(0, 2, 7, 18, 18, 8, '#ef423c', 'xy', pi)
      pair((i) => {
        B(i * 18, -8, 7, 16, 21, 15, '#ef423c', 2)
        B(i * 18, -23, 7, 16, 12, 15, a, 2)
      })
      break
    case 'Torches':
      R(0, 31, 15, 0, -13, 15, 10, c, 12)
      R(0, -10, 15, 0, -27, 15, 17, k, 12)
      R(0, -27, 15, 0, -29, 15, 13, '#fff291', 12)
      D(0, 7, 25, 5, 4, k)
      break
    case 'Scales':
      B(0, 0, 7, 50, 53, 14, c, 6)
      D(0, -10, 15, 13, 3, w)
      B(2, -11, 17, 3, 15, 2, k, 1, 0.5)
      pair((i) => E(i * 13, 10, 14, 7, 11, 2, d))
      break
    case 'Passports':
      B(0, 0, 5, 42, 56, 10, '#2c366b', 3)
      H(0, 3, 10, 12, 12, 2, g)
      H(0, 3, 10, 5, 12, 1, g)
      B(0, 3, 10, 25, 2, 2, g)
      B(0, -18, 10, 27, 4, 2, g)
      break
    case 'Guitars':
      E(0, 17, 7, 19, 17, 7, c)
      E(0, 1, 7, 14, 14, 7, c)
      B(0, -17, 9, 9, 39, 9, br, 2)
      B(0, -33, 10, 14, 13, 9, g, 2)
      D(0, 8, 14, 7, 3, k)
      pair((i) => B(i * 2, 0, 16, 1, 48, 1, w))
      break
    case 'Drums':
      D(0, 0, 17, 26, 32, c)
      around(8, 26, (x, y) => R(x, y, 2, x, y, 32, 2, g))
      pair((i) => D(0, 0, 17 + i * 15, 28, 5, k))
      D(0, 0, 35, 25, 3, w)
      break
    case 'Mics':
      R(0, 32, 13, 0, -11, 13, 8, k)
      R(0, -9, 13, 0, -14, 13, 11, c)
      E(0, -18, 13, 15, 16, 15, a)
      R(0, -19, 13, 0, -16, 13, 16, k, 12)
      B(0, 9, 21, 6, 11, 3, c, 1)
      break
    // Camp and coast
    case 'Tents':
      pair((i) => {
        const peak = (y) => [0, y, 42],
          edge = (y) => [i * 29, y, 0]
        m.faces.push([i < 0 ? d : c, edge(-21), peak(-21), peak(21), edge(21)])
        m.faces.push([i < 0 ? k : c, [-29, i * 21, 0], [29, i * 21, 0], peak(i * 21)])
      })
      m.faces.push([k, [-14, 22, 0], [14, 22, 0], [0, 22, 30]])
      R(0, -24, 42, 0, 24, 42, 3, w)
      break
    case 'Pines':
      D(0, 0, 9, 7, 18, br)
      for (let i = 0; i < 3; i++) D(0, 0, 25 + i * 14, 26 - 4 * i, 28, i === 1 ? l : '#188660', 1, 10)
      break
    case 'Acorns':
      E(0, 0, 17, 19, 19, 21, '#c87931')
      E(0, 0, 33, 23, 23, 12, br)
      R(0, 0, 39, 6, 0, 54, 4, br)
      E(-8, 0, 46, 12, 6, 4, l)
      break
    case 'Butterflies':
      pair((i) => {
        E(i * 16, -9, 8, 15, 16, 7, c)
        E(i * 14, 13, 6, 11, 11, 6, d)
        D(i * 18, -9, 15, 6, 2, w)
        R(i * 2, -10, 9, i * 9, -24, 13, 2, k)
      })
      E(0, 0, 9, 5, 20, 7, k)
      break
    case 'Bees':
      E(0, 0, 13, 16, 24, 13, g)
      pair((i) => {
        E(0, i * 7, 13, 16, 5, 13, k)
        E(i * 17, -4, 23, 13, 9, 4, w)
      })
      eyes(20, 18, 0.8)
      break
    case 'Birds':
      E(0, 0, 16, 18, 23, 16, c)
      pair((i) => E(i * 16, 0, 18, 6, 16, 10, d))
      E(0, 11, 31, 16, 16, 15, c)
      eyes(25, 34)
      E(0, 28, 29, 7, 9, 4, g)
      B(0, -20, 17, 16, 22, 6, d, 2)
      break
    case 'Buoys':
      H(0, 0, 8, 22, 22, 9, '#fe482b')
      for (let i = 0; i < 4; i++) H(0, 0, 8, 22, 22, 9.5, w, 'xy', 0.52, (i * pi) / 2 - 0.26)
      break
    case 'Anchors':
      H(0, -24, 5, 8, 8, 4, a)
      R(0, -17, 5, 0, 25, 5, 5, k)
      R(-17, -9, 5, 17, -9, 5, 4, a)
      H(0, 5, 5, 24, 20, 5, k, 'xy', pi)
      pair((i) => B(i * 25, 6, 6, 13, 12, 10, k, 2, pi / 4))
      break
    case 'Crabs':
      pair((i) => {
        for (let j = 0; j < 3; j++) R(i * 12, j * 8 - 4, 9, i * 30, j * 9 - 6, 4, 3, '#ec4429')
        E(i * 23, -17, 11, 10, 10, 9, '#ff553b')
      })
      E(0, 3, 11, 21, 16, 11, '#ff553b')
      pair((i) => E(i * 8, -6, 20, 5, 5, 6, w))
      pair((i) => D(i * 8, -6, 26, 3, 2, k))
      break
    case 'Starfish':
      around(5, 28, (x, y) => {
        R(0, 0, 7, x, y, 6, 7, '#ff7925')
        E(x, y, 6, 7, 7, 7, '#ff7925', 8)
        D(x * 0.68, y * 0.68, 14, 3, 2, w)
      })
      E(0, 0, 8, 16, 16, 9, '#ff7925')
      break
    case 'Pearls':
      around(12, 21, (x, y) => E(x, y, 6, 6, 6, 6, '#ffe5f3', 8))
      E(0, 22, 7, 9, 9, 8, g)
      E(0, 22, 13, 6, 6, 6, c)
      break
    case 'Coral':
      R(0, 0, 3, 0, 0, 53, 6, '#ff5868')
      pair((i) => {
        const h = i > 0 ? 13 : 24
        R(0, 0, h, i * 21, 0, h + 6, 5, '#ff5868')
        R(i * 21, 0, h + 6, i * 21, 0, h + 22, 5, '#ff5868')
        E(i * 21, 0, h + 22, 5, 5, 5, '#ff5868', 8)
      })
      D(0, 0, 4, 18, 8, '#e89d69')
      break
    // Arcade and cinema
    case 'Joysticks':
      B(0, 0, 7, 47, 41, 14, k, 5)
      D(-6, 0, 24, 4, 26, a)
      E(-6, 0, 39, 13, 13, 13, c)
      D(13, 7, 15, 6, 5, g)
      break
    case 'Gamepads':
      B(0, 0, 8, 61, 24, 16, k, 7)
      pair((i) => E(i * 21, 7, 8, 12, 17, 8, k))
      B(-17, 0, 16, 16, 5, 4, w)
      B(-17, 0, 16, 5, 16, 4, w)
      D(12, 4, 17, 4, 4, c)
      D(22, -4, 17, 4, 4, g)
      break
    case 'Pawns':
      D(0, 0, 6, 22, 12, c, 20)
      D(0, 0, 22, 18, 23, c, 8)
      D(0, 0, 30, 15, 5, w)
      E(0, 0, 44, 14, 14, 14, c)
      break
    case 'Dominoes':
      B(0, 0, 6, 30, 59, 12, k, 3)
      B(0, 0, 12, 26, 2, 1, w)
      pair((i) => {
        D(i * 6, 15 + i * 6, 12, 3, 2, w)
        pair((j) => D(i * 6, -15 + j * 6, 12, 3, 2, w))
      })
      break
    case 'Reels':
      D(0, 0, 6, 28, 12, k)
      D(0, 0, 13, 30, 4, a)
      around(5, 17, (x, y) => D(x, y, 15, 7, 1, k))
      D(0, 0, 16, 4, 2, k)
      break
    case 'Clappers':
      B(0, 6, 4, 58, 36, 8, k, 2)
      B(0, -20, 4, 58, 10, 8, k, 1, -0.23)
      for (let i = -2; i <= 2; i++) {
        B(i * 11, -20 - i * 2.6, 8, 6, 10, 1, w, 0, 0.3)
        B(i * 11, -7, 8, 6, 9, 1, w, 0, -0.5)
      }
      pair((i) => B(0, 10 + i * 5, 8, 41, 2, 1, w))
      break
    case 'Pumpkins':
      around(8, 17, (x, y) => E(x, y, 16, 13, 12, 16, '#fc721b', 9))
      R(0, 0, 22, 5, 0, 42, 6, '#547328')
      E(-10, 0, 34, 13, 7, 4, l)
      break
    case 'Bells':
      H(0, 0, 42, 7, 8, 3, br, 'xz')
      D(0, 0, 17, 25, 28, g, 14)
      E(0, 0, 30, 14, 14, 11, g)
      D(0, 0, 5, 28, 7, g)
      D(0, 0, 11, 23, 4, c)
      break
    case 'Rings':
      H(0, 0, 5, 21, 21, 5, g)
      D(0, -19, 10, 7, 12, c, 14, 7)
      D(0, -19, 19, 14, 6, c, 8, 7)
      D(4, -17, 23, 4, 2, w)
      break
    case 'Wands':
      R(0, 34, 6, 0, -16, 6, 5, c)
      around(5, 14, (x, y) => R(0, -17, 7, x, y - 17, 7, 5, g))
      D(0, -17, 13, 6, 3, w)
      break
    case 'Scrolls':
      B(0, 0, 4, 44, 48, 5, '#ffdf97')
      pair((i) => R(-26, i * 21, 7, 26, i * 21, 7, 7, w))
      for (let i = -1; i <= 1; i++) B(0, i * 7, 7, 27, 2, 2, br)
      D(12, 9, 9, 7, 5, c)
      break
    case 'Hourglasses':
      pair((i) => {
        D(0, 0, 29 + i * 26, 21, 6, br)
        R(17 * i, 0, 4, 17 * i, 0, 53, 2, g)
      })
      D(0, 0, 17, 16, 23, g, 3)
      D(0, 0, 40, 3, 23, '#7cdaff', 16)
      D(0, 0, 34, 3.5, 12, g, 11)
      break
    case 'Telescopes':
      pair((i) => R(0, 0, 26, 18 * i, 9, 2, 3, br))
      R(0, 0, 26, 0, -16, 2, 3, br)
      R(-33, 0, 22, 22, 0, 43, 8, k, 12)
      R(-12, 0, 30, 25, 0, 44, 12, c, 12)
      R(21, 0, 43, 29, 0, 46, 14, g, 12)
      R(29, 0, 46, 30, 0, 46.4, 11, '#253357', 12)
      break
    case 'Planets':
      E(0, 0, 20, 20, 20, 20, c)
      H(0, 0, 20, 31, 31, 4, g)
      H(0, 0, 25, 18, 18, 3, d)
      break
    case 'Satellites':
      B(0, 0, 12, 21, 24, 24, a, 2)
      pair((i) => {
        B(i * 24, 0, 12, 25, 29, 5, '#344490', 1)
        for (let j = -1; j <= 1; j++) B(i * 24, j * 9, 15, 24, 2, 1, '#6cbdff')
      })
      D(0, 0, 28, 5, 12, w, 16)
      D(0, 0, 36, 3, 11, g)
      break
    case 'Aliens':
      E(0, 0, 19, 25, 19, 20, '#97df4e')
      pair((i) => {
        E(i * 10, 16, 20, 7, 5, 10, k)
        E(i * 10, 20, 24, 3, 2, 3, w)
        R(i * 10, 0, 33, i * 17, 0, 45, 2, l)
        E(i * 17, 0, 46, 5, 5, 5, c)
      })
      break
    case 'Flags':
      R(-19, -28, 4, -19, 33, 4, 3, br)
      B(2, -13, 5, 41, 28, 5, c, 2)
      B(2, -13, 8, 8, 28, 1, w)
      E(-19, -29, 5, 5, 5, 5, g)
      break
    case 'Chests':
      B(0, 0, 14, 52, 36, 28, br, 3)
      R(-26, 0, 26, 26, 0, 26, 18, br, 14)
      pair((i) => {
        B(i * 17, 0, 14, 6, 39, 28, g)
        R(i * 14, 0, 26, i * 20, 0, 26, 19, g, 14)
      })
      B(0, 19, 22, 14, 4, 15, g, 2)
      R(0, 21, 23, 0, 22, 23, 3, k)
      break
    case 'Swords':
      B(0, 20, 5, 9, 26, 10, br, 2)
      B(0, -10, 5, 13, 40, 8, a, 2)
      B(0, 10, 6, 39, 8, 10, g, 2)
      B(0, -12, 9, 3, 35, 2, w)
      D(0, 10, 12, 6, 4, c)
      break
    case 'Goblets':
      D(0, 0, 3, 17, 6, g)
      D(0, 0, 16, 5, 23, g)
      D(0, 0, 35, 9, 25, g, 22)
      D(0, 0, 48, 18, 2, '#952955')
      R(0, 15, 38, 0, 19, 38, 6, c)
      break
    case 'Helmets':
      E(0, 0, 19, 26, 24, 23, w)
      E(0, 11, 20, 22, 18, 16, '#233753')
      E(7, 25, 26, 7, 4, 4, '#7dd9ff')
      pair((i) => R(22 * i, 0, 17, 29 * i, 0, 17, 10, c))
      D(0, 0, 3, 20, 6, a)
      break
    default:
      throw Error('Missing model: ' + name)
  }
  let radius = 0,
    minZ = Infinity
  for (const [, ...points] of m.faces)
    for (const [x, y, z] of points) {
      radius = Math.max(radius, Math.hypot(x, y))
      minZ = Math.min(minZ, z)
    }
  const out = meshBuilder()
  out.add(m.faces, 0, 0, -minZ / radius, 0, 1 / radius)
  if (modelCache.size >= 128) modelCache.delete(modelCache.keys().next().value)
  modelCache.set(key, out.faces)
  return out.faces
}

// Tall objects trapped in a heap lie on their side. Recenter and normalize
// the rotated mesh so both renderers, picking and the drag ghost agree.
const resting = new Map()
function pieceMesh(name, p) {
  if (!p.side) return itemMesh(name, p.v)
  const key = name + p.v
  if (resting.has(key)) return resting.get(key)
  const model = meshBuilder()
  model.add(itemMesh(name, p.v), 0, 0, 0, 0, 1, Math.PI / 2)
  const pts = model.faces.flatMap((f) => f.slice(1))
  const ys = pts.map((v) => v[1])
  const mid = (Math.min(...ys) + Math.max(...ys)) / 2
  const bottom = Math.min(...pts.map((v) => v[2]))
  const radius = Math.max(...pts.map(([x, y]) => Math.hypot(x, y - mid)))
  const out = meshBuilder()
  out.add(model.faces, 0, -mid / radius, -bottom / radius, 0, 1 / radius)
  if (resting.size >= 64) resting.delete(resting.keys().next().value)
  resting.set(key, out.faces)
  return out.faces
}
export { modelPalette, itemMesh, pieceMesh }

export function puppy(m, x, y, z) {
  const tan = '#e29a50',
    brown = '#7d4234'
  m.egg(x, y, z + 47, 53, 51, 54, tan)
  m.egg(x, y, z + 102, 60, 55, 53, tan)
  for (const s of [-1, 1]) {
    m.egg(x + s * 50, y + 5, z + 93, 19, 30, 42, brown)
    m.egg(x + s * 21, y + 49, z + 110, 7, 7, 9, '#301e31')
    m.egg(x + s * 36, y + 23, z + 14, 21, 30, 15, '#ffebc1')
  }
  m.egg(x, y + 47, z + 85, 30, 19, 22, '#ffebc1')
  m.egg(x, y + 64, z + 92, 11, 8, 7, brown)
  m.egg(x, y + 59, z + 68, 9, 7, 12, '#ff6587')
}
