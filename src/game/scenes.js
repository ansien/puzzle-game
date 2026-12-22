const schemes = {
  butter: 'fff0c1 f2bb52 b0c993',
  sea: 'ccefe7 4dbabb f8cd76',
  leaf: 'e1efd1 81b276 f3a873',
  candy: 'ffe2d6 f28a94 85cdd3',
  rose: 'ffe2dd d98593 edb670',
  sky: 'd8eff8 71afd3 f8ca7c',
  peach: 'ffe3ca ed9569 93bea7',
  plum: 'ddd6ed 8975aa f0af97',
  honey: 'ffebc5 d59a51 84b7ac',
  coral: 'ffe0cb f57d6a 76beb5',
  red: 'ffe3bc cc6154 f1b757',
  walnut: 'f7dfb9 ad6848 e5ad53',
  clay: 'fbe3c2 d58358 bdc680',
  steel: 'd7e7ec 6387aa e3a45e',
  lilac: 'eee0fa b599cd f5af95',
  mint: 'd7f0db 65b28c ffd481',
  ice: 'eff7ff 77bee1 f68375',
  grape: 'e4d7f2 9664b7 74cfcd',
}
function surfaces(layout) {
  const z = (x, y, w, h, kind = 'desk') => ({ x, y, w, h, kind })
  switch (layout) {
    case 'split':
    case 'corner':
      return [z(445, 415, 306, 211), z(987, 565, 301, 226)]
    case 'pods':
      return [z(422, 449, 353, 309, 'round'), z(954, 586, 326, 299, 'round')]
    case 'bins':
      return [z(421, 381, 227, 170, 'bin'), z(918, 481, 214, 177, 'bin'), z(528, 785, 225, 164, 'bin')]
    case 'steps':
    case 'tiers':
      return [z(550, 379, 469, 165, 'shelf'), z(840, 653, 435, 172, 'shelf')]
    case 'round':
    case 'oval':
      return [z(489, 479, 448, layout === 'round' ? 434 : 311, 'round')]
    case 'cloud':
      return [z(728, 665, 681, 665, 'round')]
    case 'boardwalk':
    case 'stage':
      return [z(690, 653, 732, 664)]
    case 'floor':
    case 'court':
    case 'mat':
      return [z(708, 649, 737, 591)]
    case 'curve':
    case 'vanity':
      return [z(490, 454, 462, 265)]
    default:
      return [z(506, 449, 389, 267)]
  }
}

export { surfaces, schemes }
