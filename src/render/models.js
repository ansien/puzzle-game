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
        B(1, 0, 13, 31, 44, 2, g, 1)
        B(1, 0, 14, 25, 38, 2, d, 1)
        B(1, 0, 15, 19, 4, 1, w)
        B(14, 32, 5, 7, 12, 2, c)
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
    case 'Film':
      B(0, 0, 2, 64, 52, 4, name === 'Film' ? k : w, 2)
      B(0, -3, 4, 55, 36, 2, '#56bbeb')
      D(12, -10, 5, 7, 2, g)
      E(-9, 6, 5, 18, 8, 2, l)
      E(12, 9, 5, 15, 6, 2, '#a4d958')
      if (name === 'Film') for (let i = -25; i <= 25; i += 10) B(i, 21, 5, 5, 4, 1, w)
      break
    case 'Letters':
    case 'Envelopes':
    case 'Cards':
    case 'Tickets':
    case 'Seeds':
      B(0, 0, 2, 63, 44, 4, name === 'Tickets' ? g : w, 2)
      if (name === 'Envelopes') {
        pair((i) => R(30 * i, -20, 4, 0, 5, 4, 1.5, br))
        D(0, 4, 6, 6, 3, c)
      } else if (name === 'Seeds') {
        E(0, 0, 5, 13, 9, 4, l)
        B(0, -16, 5, 53, 6, 2, c)
      } else {
        B(0, -14, 5, 54, 9, 2, c)
        for (let i = -2; i < 19; i += 8) B(-6, i, 5, 31, 2, 1, k)
        D(19, 9, 6, 7, 3, d)
      }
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
    case 'Glasses':
    case 'Goggles':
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
    case 'Mugs':
    case 'Tea':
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
      D(-4, 0, 35, 19.5, 1, name === 'Tea' ? '#d87b23' : br, 19.5, 24)
      // End the C-shaped handle at the outside of the tapered wall.
      H(19, 0, 20, 13, 12, 3.3, c, 'xz', pi, -pi / 2)
      R(15, 0, 8, 19, 0, 8, 3.3, c)
      R(17, 0, 32, 19, 0, 32, 3.3, c)
      if (name === 'Tea') {
        R(-19, 16, 42, -20, 17, 24, 0.75, w)
        B(-20, 17, 23, 9, 3, 10, l, 0.8, 0.76)
      }
      E(-4, 21, 21, 7, 2, 7, w)
      E(-4, 23, 21, 4, 2, 4, g)
      break
    case 'Pencils':
    case 'Paintbrushes':
    case 'Breadsticks':
      for (let i = -1; i <= 1; i++) {
        const x = 14 * i
        R(x, -24 + 4 * i, 6, x, 30 + 4 * i, 6, 6, name === 'Breadsticks' ? g : i ? (i < 0 ? c : d) : g)
        if (name === 'Pencils') {
          R(x, -24 + 4 * i, 6, x, -32 + 4 * i, 6, 4, w)
          R(x, -31 + 4 * i, 6, x, -36 + 4 * i, 6, 2, k)
          R(x, 22 + 4 * i, 6, x, 26 + 4 * i, 6, 6, a)
        }
        if (name === 'Paintbrushes') E(x, -30 + 4 * i, 6, 7, 12, 6, br)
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
    case 'Teddies':
    case 'Robots':
      {
        const bear = name === 'Teddies'
        const body = (x, y, z, u, v, h, col) =>
          bear ? E(x, y, z, u, v, h, col) : B(x, y, z, u * 2, v * 2, h * 2, col, 4)
        body(0, 0, 20, 19, 15, 22, c)
        body(0, 0, 49, 23, 18, 20, c)
        pair((i) => {
          body(i * 18, 0, 63, 9, 7, 9, d)
          body(i * 21, 3, 25, 7, 8, 13, c)
          body(i * 14, 10, 7, 10, 13, 9, d)
        })
        body(0, 16, 44, 10, 6, 7, w)
        eyes(17, 52)
        E(0, 22, 46, 3, 2, 2, k)
        body(0, 14, 21, 10, 3, 11, w)
      }
      break
    case 'Plants':
    case 'Flowers':
      D(0, 0, 14, 15, 28, c, 20)
      D(0, 0, 27, 22, 7, c)
      D(0, 0, 31, 18, 1, br)
      around(6, 12, (x, y) => {
        R(0, 0, 30, x, y, 45, 4, l)
        E(x, y, 45, 8, 8, 12, l, 8)
      })
      if (name === 'Flowers') {
        R(0, 0, 30, 0, 0, 65, 3, l)
        around(6, 13, (x, y) => E(x, y, 64, 10, 10, 6, d))
        D(0, 0, 67, 10, 9, g)
      } else E(0, 0, 50, 10, 10, 21, '#89cd44')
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
    case 'Shirts':
    case 'Shorts':
    case 'Socks':
    case 'Mittens':
    case 'Scarves':
    case 'Towels':
      if (name === 'Shirts') {
        B(0, 2, 5, 43, 55, 10, c, 4)
        pair((i) => B(i * 24, -16, 5, 22, 21, 10, c, 4, i * 0.4))
        E(0, -24, 9, 10, 7, 2, w)
        flower(0, 1, 10, 10)
      } else if (name === 'Shorts') {
        B(0, -13, 6, 55, 27, 12, c, 4)
        B(0, -22, 11, 53, 6, 4, d)
        pair((i) => B(i * 15, 12, 6, 26, 32, 12, c, 4, -i * 0.12))
      } else if (name === 'Socks' || name === 'Mittens')
        pair((i) => {
          B(i * 15, -3, 6, 20, 47, 10, c, 5)
          if (name === 'Socks') E(i * 20, 15, 6, 14, 11, 6, d)
          else {
            E(i * 15, 11, 7, 12, 15, 7, c)
            E(i * 26, -2, 7, 7, 10, 6, c)
          }
          B(i * 15, -22, 6, 22, 9, 12, d, 3)
        })
      else {
        B(0, 0, 9, 60, name === 'Towels' ? 42 : 23, 18, c, 8)
        pair((i) => B(i * 20, 0, 18, 5, name === 'Towels' ? 36 : 18, 2, w))
        flower(0, 0, 19, 7)
      }
      break
    case 'Shoes':
    case 'Boots':
    case 'Flippers':
      pair((i) => {
        B(i * 14, 0, 4, 24, 53, 8, w, 4)
        E(i * 14, 5, 10, 12, 22, 10, c)
        if (name !== 'Flippers') {
          B(i * 14, -12, name === 'Boots' ? 24 : 16, 23, 26, name === 'Boots' ? 39 : 23, c, 6)
          E(i * 14, -12, name === 'Boots' ? 44 : 28, 8, 9, 2, k)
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
    case 'Bottles':
    case 'Milk':
    case 'Soap':
    case 'Perfume':
    case 'Jars':
    case 'Jam':
    case 'Paint':
    case 'Flasks':
    case 'Candles':
    case 'Cans':
    case 'Lanterns':
    case 'Tubes':
      {
        const short = ['Jars', 'Jam', 'Paint', 'Soap', 'Cans'].includes(name),
          h = short ? 33 : 47
        const body = name === 'Milk' ? w : name === 'Jam' ? '#d52456' : name === 'Lanterns' ? g : c
        if (name === 'Soap') {
          B(0, 0, 10, 52, 36, 20, c, 10)
          flower(0, 0, 20, 10)
          break
        }
        const r = name === 'Flasks' ? 24 : name === 'Tubes' ? 10 : 19
        P(0, 0, 0, body, [
          [0, 0],
          [0, r - 2],
          [4, r],
          [h - 13, r],
          [h, short || name === 'Candles' ? r : 9],
          [h, 0],
        ])
        D(0, 0, 17, r + 0.4, 12, w)
        if (name === 'Candles') {
          R(0, 0, h, 0, 0, h + 8, 2, k)
          E(0, 0, h + 11, 4, 4, 9, g)
        } else if (name === 'Cans') {
          H(20, 0, 17, 12, 12, 3, c, 'xz', pi, -pi / 2)
          R(-14, 0, 12, -36, 0, 40, 5, c)
          H(0, 0, h, 14, 18, 3, c, 'xz', pi)
        } else if (name === 'Lanterns') {
          D(0, 0, 3, 22, 6, k)
          D(0, 0, h, 22, 13, k, 9)
          H(0, 0, h + 10, 9, 10, 2, k, 'xz')
        } else {
          D(0, 0, h + 4, short ? 21 : 10, 9, d)
          if (name === 'Perfume') B(0, 0, h + 12, 27, 10, 7, g, 3)
        }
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
    case 'Donuts':
    case 'Ropes':
    case 'Records':
    case 'Coins':
    case 'Cookies':
    case 'Buttons':
    case 'Compasses':
    case 'Badges':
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
      D(
        0,
        0,
        4,
        29,
        8,
        name === 'Records' ? k : name === 'Coins' ? g : name === 'Cookies' ? '#eca446' : c,
      )
      if (name === 'Cookies') {
        around(5, 17, (x, y) => D(x, y, 9, 4, 3, br))
        D(0, 0, 9, 4, 3, br)
      } else if (name === 'Buttons') around(4, 9, (x, y) => D(x, y, 9, 4, 2, k))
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
        D(0, 0, 15, 26, 30, c)
        D(0, 0, 29, 27, 9, w)
        E(0, 0, 39, 8, 8, 8, '#e73641')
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
        D(0, 0, 19, 6, 38, g, 19)
        E(0, 0, 43, 22, 22, 21, c)
      }
      break
    case 'Apples':
    case 'Limes':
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
      E(
        0,
        0,
        26,
        26,
        26,
        name === 'Balloons' ? 33 : 26,
        name === 'Limes' ? l : name === 'Apples' ? '#ee432c' : c,
        16,
      )
      if (name === 'Apples' || name === 'Limes') {
        R(0, 0, 48, 3, 0, 63, 3, br)
        E(10, 0, 58, 10, 6, 3, l)
      } else if (name === 'Balloons') {
        D(0, 0, -6, 5, 6, c, 2)
        E(-8, 22, 37, 5, 3, 9, w)
      } else {
        H(0, 0, 26, 26, 26, 2, w)
        H(0, 0, 26, 26, 26, 2, name === 'Balls' ? k : d, 'xz')
        H(0, 0, 26, 26, 26, 2, w, 'yz')
      }
      break
    case 'Leaves':
    case 'Feathers':
    case 'Carrots':
    case 'Shells':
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
      B(0, 0, 22, 46, 46, 44, c, 5)
      if (name === 'Gifts') {
        B(0, 0, 40, 49, 49, 10, c, 2)
        pair((i) => {
          B(0, 0, 23, 10, 51, 46, g, 1, i > 0 ? 0 : pi / 2)
          H(10 * i, 0, 53, 10, 7, 3, g, 'xz')
        })
      } else if (name === 'Blocks') {
        B(0, 0, 44, 36, 36, 2, w, 1)
        B(0, 0, 46, 19, 19, 3, d, 1)
        B(0, 23, 22, 31, 2, 31, w, 1)
        E(0, 24, 22, 11, 2, 11, d)
      } else {
        D(0, 0, 44, 5, 3, w)
        pair((i) => {
          D(i * 12, i * 12, 44, 5, 3, w)
          E(i * 10, 23, 21, 5, 2, 5, w)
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
