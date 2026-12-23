import { waterfront } from './water.js'
// The play plane stays at z=0. Inlaid markings sit just below it so they
// never cover thin items or need separate collision shapes.
export function environment(m, spec, { wall, accent, detail, wood, oak, cream, trim, ink, glow }) {
  const { box: B, egg: E, disc: D } = m
  const { layout, view } = spec
  const ground = {
    garden: '#9ac96c',
    park: '#96c968',
    camp: '#79a872',
    pines: '#679e75',
    bamboo: '#b4c982',
    street: '#edc58e',
    dusk: '#c79b61',
    ocean: '#ffda96',
    sea: '#f1bc72',
    pier: '#50b9c9',
    pool: '#a5e3db',
    reef: '#65cabb',
    cloud: '#98cef1',
    space: '#8994b3',
    court: '#57b599',
    runway: '#a5bed0',
    city: '#c3ae99',
    hotel: '#ead4ad',
    lab: '#afd6d9',
    tiles: wall,
    shop: '#ffdfa9',
    parlor: '#c8f1e4',
    gym: '#dda867',
    cinema: '#833c54',
    castle: '#dec6a6',
    ballroom: '#9488b3',
    theatre: '#9e677d',
    grid: '#514978',
    dark: '#93647d',
    potion: '#806691',
    night: '#96726a',
    stars: '#9382ab',
    dance: '#efb887',
    festival: '#6c6388',
    lodge: '#bf8866',
    brick: '#c9a48a',
  }
  const floor = ground[view] ?? '#e9b875'
  const night =
    spec.darkMode ||
    [
      'stars',
      'space',
      'cinema',
      'night',
      'theatre',
      'grid',
      'festival',
      'dark',
      'ballroom',
      'potion',
    ].includes(view)
  const grass = ['garden', 'park', 'camp', 'pines', 'bamboo', 'dusk', 'court'].includes(view)
  const water = ['ocean', 'pier', 'sea', 'reef'].includes(view)
  const open = grass || water || ['pool', 'cloud', 'street', 'festival', 'space'].includes(view)
  const sky = night ? '#33335e' : view === 'reef' ? '#308ea8' : view === 'dusk' ? '#ffb389' : '#91d9f9'
  B(3000, 3000, -10.48, 6000, 6000, 20, floor)
  function stripe(u, v, w, d, c, z = -0.21) {
    B(u, v, z - 0.5, w, d, 1, c)
  }
  function circle(u, v, r, c, z = -0.16) {
    D(u, v, z - 0.5, r, 1, c, r, 64)
  }
  if (
    [
      'tiles',
      'shop',
      'lab',
      'pool',
      'parlor',
      'hotel',
      'ballroom',
      'castle',
      'grid',
      'runway',
      'city',
    ].includes(view)
  ) {
    const size = view === 'pool' ? 91 : 164
    const grout = view === 'grid' ? '#a384ca' : cream
    for (let i = 1; i < 3200 / size; i++) {
      stripe(i * size, 1600, 4, 3200, grout)
      stripe(1600, i * size, 3200, 4, grout)
    }
    if (['tiles', 'shop', 'parlor', 'ballroom'].includes(view))
      for (let i = 0; i < 16; i++)
        for (let j = i % 2; j < 16; j += 2)
          stripe(
            (i + 0.5) * size,
            (j + 0.5) * size,
            size - 5,
            size - 5,
            view === 'ballroom' ? '#b9a2c6' : view === 'parlor' ? '#f7ddd6' : cream,
          )
  } else if (!open) {
    for (let i = 1; i < 34; i++) {
      stripe(i * 93, 1800, 2, 3600, night ? '#775971' : '#bd8b60')
      for (let j = 1; j <= 6; j++)
        stripe(i * 93 - 46, j * 480 - (i % 3) * 130, 92, 2, night ? '#775971' : '#bd8b60')
    }
  }
  if (open) {
    B(0, 0, -103, 9000, 9000, 200, water ? '#48accc' : sky)
    if (view === 'space' || view === 'cloud') {
      for (let i = 0; i < 74; i++) {
        const x = ((i * 347) % 3160) - 830,
          y = ((i * 193) % 3060) - 860
        if (x > 0 && y > 0) continue
        const r = i % 6 === 0 ? 13 : 5
        D(x, y, -2, r, 1, cream, r, 4)
      }
      if (view === 'space') {
        E(-211, 628, 13, 121, 121, 121, '#be87bc', 24)
        m.hoop(-211, 628, 16, 185, 173, 10, '#ffc980')
      }
    }
    if (grass || view === 'street' || view === 'festival') {
      B(1200, 1200, -2, 2890, 2890, 2, night ? '#354355' : '#498348')
      for (let i = 0; i < 14; i++) {
        const j = i * 174 + 65
        for (const [u, v] of [
          [-94, j],
          [j, -94],
        ]) {
          const tall = ['camp', 'pines'].includes(view)
          if (tall) {
            const scale = 0.86 + 0.15 * Math.sin(j + v)
            D(u, v, 36, 19, 78, trim)
            for (const [k, c] of ['#226155', '#2c8066', '#46a074'].entries()) {
              const r = 110 - 18 * k
              m.profile(
                u,
                v,
                (46 + k * 76) * scale,
                c,
                [
                  [0, 0],
                  [0, r * 0.91],
                  [11, r],
                  [48, r * 0.7],
                  [165, 3],
                ],
                10,
              )
            }
          } else {
            const h = 65 + 24 * Math.sin(i * 3.7 + v)
            E(u, v, 24, 106, 108, h, night ? '#31556e' : '#418e54', 8)
            for (const s of [-1, 1])
              E(
                u + s * 44,
                v - s * 31,
                h * 0.75,
                64,
                69,
                h * 0.69,
                night ? '#386377' : s === 1 ? '#5ea66b' : '#72b85d',
                8,
              )
          }
        }
        if (['park', 'street', 'garden'].includes(view)) {
          B(j, 6, 56, 159, 12, 112, cream, 5)
          B(6, j, 56, 12, 159, 112, cream, 5)
          for (const [x, y] of [
            [j + 87, 6],
            [6, j + 87],
          ]) {
            B(x, y, 63, 23, 23, 126, '#dfaf70', 3)
            B(x, y, 127, 29, 29, 12, cream, 4)
          }
        }
      }
      if (view === 'street' || view === 'festival') {
        // Cobbles in alternating courses, with lanterns under the festival eaves.
        for (let i = 0; i < 20; i++)
          for (let j = 0; j < 12; j++) {
            const x = j * 204 + (i % 2 ? 102 : 0)
            stripe(x, 52 + i * 105, 199, 99, night ? '#80779a' : '#f3d09d', -0.34)
          }
        for (let i = 0; i < 14; i++) {
          const x = 89 + i * 167,
            h = 244 + 45 * Math.cos(i * 1.57)
          for (const [u, v] of [
            [x, -36],
            [-36, x],
          ]) {
            const top = h + 78
            const next = 322 + 45 * Math.cos((i + 1) * 1.57)
            if (i % 4 === 0) D(u, v, top / 2, 9, top, trim)
            if (i < 13) m.rod(u, v, top, u === x ? u + 167 : u, v === x ? v + 167 : v, next, 4, ink)
            D(u, v, h + 66, 4, 26, ink)
            E(u, v, h, 40, 40, 55, i % 2 ? accent : '#ffc769')
            D(u, v, h + 51, 23, 11, trim)
            D(u, v, h - 51, 23, 11, trim)
            D(u, v, h - 71, 6, 33, oak, 10)
            D(u, v, h, 40.5, 6, cream, 40.5, 16)
          }
        }
      } else if (view !== 'court') {
        // Small tufts and low blooms instead of a line of identical discs.
        for (let i = 0; i < 84; i++) {
          const x = 84 + ((i * 443) % 1900),
            y = 67 + ((i * 673) % 1770)
          if (Math.abs(x - y) > 1500) continue
          for (const s of [-1, 1])
            B(x + s * 7, y, -0.73, 9, 24, 1, view === 'dusk' ? '#dca459' : '#70ac59', 0, s * 0.58)
          if (i % 4 === 0) {
            for (let j = 0; j < 5; j++)
              D(x + 10 * Math.cos(j * 1.257), y + 10 * Math.sin(j * 1.257), -0.64, 7, 1, cream, 7, 7)
            D(x, y, -0.56, 7, 1, '#eeb942', 7, 8)
          }
        }
      }
    } else if (water || view === 'pool') {
      waterfront(m, view)
    } else if (view === 'cloud' || view === 'space') {
      for (let i = 0; i < 22; i++) {
        const t = i * 129
        if (view === 'space') {
          const x = 98 + ((i * 457) % 1850)
          circle(x, t, 30 + (i % 4) * 22, '#7883a2', -0.31)
          circle(x + 9, t + 8, 26 + (i % 4) * 20, '#a2aac5')
        } else
          for (const [u, v] of [
            [-133, t],
            [t, -138],
          ])
            E(u, v, 7, 143, 145, 78 + (i % 4) * 31, '#eefaff')
      }
    }
  } else {
    const city = ['city', 'runway', 'dance'].includes(view)
    const backdrop = city ? sky : night ? '#393657' : wall
    B(-10, 3000, 1300, 20, 6000, 2600, backdrop)
    B(3000, -10, 1300, 6000, 20, 2600, backdrop)
    for (let j = 0; j < 2; j++) {
      function panel(x, z, w, h, c, depth = 7) {
        B(j ? depth : x, j ? x : depth, z, j ? 6 : w, j ? w : 6, h, c)
      }
      panel(1500, 26, 3000, 52, city ? ink : wood, 17)
      if (view === 'tiles' || view === 'lab') {
        for (let i = 0; i < 20; i++) {
          panel(i * 126 + 65, 95, 121, 82, i % 2 ? detail : accent, 10)
          panel(i * 126 + 65, 94, 38, 38, cream, 14)
        }
      }
      if (city) {
        for (let i = 0; i < 19; i++) {
          const x = i * 147 + 75,
            h = 123 + (((i + 2 * j) * 97) % 176)
          panel(x, h / 2, 135, h, i % 2 ? '#7c9cb3' : '#96aec5')
          panel(x, h + 12, 65, 28, '#7799b6')
          if (i % 3) panel(x + 21, h + 46, 6, 51, ink)
          for (let k = 70; k < h - 14; k += 53) panel(x, k, 88, 19, spec.darkMode ? glow : '#bde6ed', 11)
          if (i % 3 === 0) panel(x, 570, 21, 1140, cream, 16)
        }
      } else if (view === 'gym') {
        for (let i = 0; i < 20; i++) {
          const x = 66 + 132 * i
          panel(x, 200, 125, 364, i % 3 === 0 ? accent : '#6795af')
          for (let k = 0; k < 3; k++) panel(x, 309 + k * 14, 71, 6, ink, 12)
          panel(x + 35, 201, 12, 37, cream, 12)
        }
      } else if (['stripe', 'theatre', 'cinema', 'hotel', 'castle', 'ballroom'].includes(view)) {
        for (let i = 0; i < 22; i++) {
          panel(i * 130 + 65, 497, view === 'stripe' ? 36 : 103, 890, accent)
          panel(i * 130 + 5, 497, 9, 890, detail, 11)
        }
        panel(1500, 170, 3000, 15, cream, 13)
        for (let i = 0; i < 6; i++) {
          const x = 332 + i * 390
          panel(x, 290, 58, 136, trim, 15)
          panel(x, 293, 76, 88, '#ffde87', 20)
          for (const h of [248, 339]) panel(x, h, 86, 11, '#cc8639', 21)
          panel(x, 293, 42, 73, '#fff6ca', 24)
        }
      } else if (view === 'brick' || view === 'lodge') {
        for (let i = 0; i < 10; i++)
          panel(1500, i * 80 + 69, 3000, 76, view === 'brick' ? '#d48162' : wood)
        if (view === 'brick')
          for (let i = 0; i < 10; i++)
            for (let k = 0; k < 14; k++) panel(k * 208 + (i % 2) * 104, i * 80 + 69, 5, 77, wall, 10)
      } else {
        for (let i = 0; i < 4; i++) {
          const x = 482 + 620 * i
          if (i === 0 && (layout === 'wood' || layout === 'craft')) {
            panel(x, 315, 466, 307, wood)
            panel(x, 315, 437, 278, layout === 'wood' ? '#9c6246' : '#cc905c', 14)
            if (layout === 'wood') {
              for (let k = -4; k <= 4; k++)
                for (let row = 0; row < 5; row++) panel(x + k * 44, 208 + row * 52, 8, 8, trim, 19)
              for (let k = -2; k <= 2; k++) {
                const px = x + k * 79
                panel(px, 389, 12, 39, '#b8ced7', 24)
                panel(px, 339, 19, 85, '#b8ced7', 24)
                if (k % 2 === 0) {
                  panel(px, 391, 65, 35, ink, 28)
                  panel(px, 285, 28, 92, oak, 28)
                } else {
                  panel(px, 271, 37, 83, accent, 28)
                  panel(px, 313, 39, 14, ink, 30)
                }
              }
            } else {
              for (let k = -2; k <= 2; k++) {
                const px = x + k * 80,
                  h = 331 + 31 * Math.cos(k * 3)
                panel(px, h, 69, 101, cream, 22)
                panel(px, h + 10, 53, 61, k % 2 ? detail : accent, 27)
                panel(px, h + 49, 12, 13, ink, 29)
              }
              panel(x, 204, 367, 11, oak, 21)
            }
            panel(x, 163, 491, 18, oak, 25)
            continue
          }
          panel(x, 320, 463, 347, wood)
          panel(x, 320, 431, 315, night ? '#595893' : '#98dded', 12)
          const shape = (offset, h, r, height, color) =>
            E(j ? 16 : x + offset, j ? x + offset : 16, h, j ? 2 : r, j ? r : 2, height, color, 10)
          // Keep the landscape inside the frame. Only one window faces the sun.
          if (i === 1 && j === 0)
            shape(91, 393, 40, 40, spec.darkMode ? glow : night ? '#fff5cd' : '#ffdd72')
          for (let k = -2; k <= 2; k++)
            shape(
              k * 61,
              200,
              79,
              43 + 6 * Math.sin(i + 3 * k),
              night ? '#514977' : k % 2 ? '#68b596' : '#8eca83',
            )
          panel(x, 184, 403, 44, night ? '#514977' : '#68b596', 17)
          if (!night) {
            const dx = (i + j) % 2 ? 66 : -91
            shape(dx, 350, 73, 18, '#e4faff')
            shape(dx + 11, 366, 36, 26, '#e4faff')
          } else
            for (let k = 0; k < 8; k++) {
              const offset = ((k * 107 + i * 47) % 350) - 175
              shape(offset, 332 + ((37 * k + i * 13) % 129), 5, 5, spec.darkMode ? glow : cream)
            }
          if (['day', 'stars', 'shop', 'parlor', 'loft'].includes(view)) {
            for (const sign of [-1, 1]) {
              panel(x + sign * 210, 325, 51, 349, accent, 22)
              panel(x + sign * 191, 325, 14, 349, detail, 23)
              panel(x + sign * 207, 286, 56, 17, cream, 25)
            }
          }
          panel(x, 320, 16, 317, cream, 22)
          panel(x, 305, 431, 14, cream, 22)
          panel(x, 149, 492, 22, oak, 21)
        }
      }
    }
  }
  if (
    [
      'study',
      'house',
      'lounge',
      'bedroom',
      'dressing',
      'yarn',
      'cafe',
      'potion',
      'observatory',
    ].includes(layout)
  ) {
    const rug = layout === 'study' ? '#36a8a0' : detail
    const r = layout === 'bedroom' ? 388 : layout === 'lounge' ? 446 : 507
    for (const [i, c] of [trim, rug, cream, rug].entries())
      circle(686, layout === 'bedroom' ? 862 : 703, r - [0, 8, 31, 38][i], c, -0.18 + i * 0.052)
  }
  if (['hotel', 'castle', 'cinema', 'ballroom'].includes(view)) {
    for (const [i, c] of ['#913645', '#f2bd62', '#b84753'].entries())
      B(1300, 1300, -0.67 + i * 0.06, 3800, 576 - i * 31, 1, c, 0, Math.PI / 4)
  }
  if (view === 'court' || view === 'gym') {
    const tennis = view === 'court'
    const y = tennis ? 569 : 730
    if (tennis) stripe(566, y, 768, 1012, '#66a7be', -0.37)
    else {
      circle(566, y, 307, cream, -0.36)
      circle(566, y, 295, '#dda867', -0.29)
    }
    for (const s of [-1, 1]) {
      stripe(566 + 378 * s, y, 11, 1012, cream)
      stripe(566, y + 500 * s, 765, 11, cream)
      stripe(566, y + 294 * s, tennis ? 762 : 391, 10, cream)
    }
    stripe(566, y, 11, 588, cream)
    stripe(566, y, 766, 11, cream)
  }
  if (view === 'space' || view === 'stars') {
    for (let i = 0; i < 42; i++) {
      const x = 50 + ((i * 443) % 1480),
        y = 20 + ((i * 719) % 1580)
      const color = view === 'space' ? '#d8e2f6' : '#c3afda'
      stripe(x, y, 5, 26, color)
      stripe(x, y, 20, 5, color)
    }
  }
  if (layout === 'garage') {
    for (let i = 0; i < 12; i++) stripe(424, i * 162 + 65, 24, 103, '#ffdb6e')
    stripe(916, 980, 15, 1893, cream)
  }
}
