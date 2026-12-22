// The play plane stays at z=0. Inlaid markings sit just below it so they
// never cover thin items or need separate collision shapes.
export function environment(m, spec, { wall, accent, detail, wood, oak, cream, trim, ink }) {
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
  const night = [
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
    if (grass || view === 'street' || view === 'festival') {
      for (let i = 0; i < 14; i++) {
        const j = i * 174 + 65
        for (const [u, v] of [
          [-94, j],
          [j, -94],
        ]) {
          const tall = ['camp', 'pines'].includes(view)
          if (tall) {
            D(u, v, 114, 100, 250, '#276d61', 6)
            D(u, v, 250, 88, 230, '#378366', 3)
          } else
            E(u, v, 24, 106, 108, 87 + (i % 3) * 34, night ? '#386377' : i % 2 ? '#5ea66b' : '#72b85d')
        }
        if (['park', 'street', 'garden'].includes(view)) {
          B(j, 6, 56, 159, 12, 112, cream, 5)
          B(6, j, 56, 12, 159, 112, cream, 5)
        }
      }
      if (view !== 'court') {
        for (let i = 0; i < 9; i++) {
          const x = 117 + i * 183
          circle(
            x,
            x + 260 * Math.sin(i),
            142 + (i % 3) * 35,
            view === 'street' ? '#f4d5a5' : grass ? '#adc77e' : '#8c79a0',
            -0.34,
          )
        }
      }
    } else if (water || view === 'pool') {
      for (let i = 0; i < 24; i++) {
        const x = i * 117
        for (const [u, v] of [
          [x, -80 - (i % 4) * 85],
          [-100 - (i % 4) * 89, x],
        ])
          B(u, v, -2, 118, 12, 2, '#9de9ee', 0, -0.7)
        if (view === 'reef' || view === 'pier') {
          const y = 70 + ((i * 379) % 1320)
          stripe(x, y, 95, 6, '#a0e3de')
          stripe(x + 29, y + 17, 42, 4, '#a0e3de')
        }
      }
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
      if (city) {
        for (let i = 0; i < 19; i++) {
          const x = i * 147 + 75,
            h = 123 + (((i + 2 * j) * 97) % 176)
          panel(x, h / 2, 135, h, i % 2 ? '#7c9cb3' : '#96aec5')
          for (let k = 70; k < h - 14; k += 53) panel(x, k, 88, 19, '#bde6ed', 11)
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
      } else if (view === 'brick' || view === 'lodge') {
        for (let i = 0; i < 10; i++)
          panel(1500, i * 80 + 69, 3000, 76, view === 'brick' ? '#d48162' : wood)
        if (view === 'brick')
          for (let i = 0; i < 10; i++)
            for (let k = 0; k < 14; k++) panel(k * 208 + (i % 2) * 104, i * 80 + 69, 5, 77, wall, 10)
      } else {
        for (let i = 0; i < 4; i++) {
          const x = 482 + 620 * i
          panel(x, 320, 463, 347, wood)
          panel(x, 320, 431, 315, night ? '#595893' : '#98dded', 12)
          panel(x, 320, 16, 317, cream, 16)
          panel(x, 305, 431, 14, cream, 16)
          panel(x, 149, 492, 22, oak, 21)
        }
      }
    }
  }
  if (
    ['study', 'lounge', 'bedroom', 'dressing', 'yarn', 'cafe', 'potion', 'observatory'].includes(layout)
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
