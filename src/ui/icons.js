const ink = '#452d32',
  white = '#fff9e6',
  gold = '#ffb82c'
// Warm window light and cooler reflected light on the shaded edges.
const tint = (color, amount) => {
  const target = amount > 0 ? [255, 251, 222] : [53, 26, 63]
  return (
    '#' +
    target
      .map((t, i) => {
        const n = parseInt(color.slice(1 + i * 2, 3 + i * 2), 16)
        return Math.round(n + (t - n) * Math.abs(amount))
          .toString(16)
          .padStart(2, '0')
      })
      .join('')
  )
}
const materials = {
  round: [
    'cx=".32" cy=".23" r=".79"',
    [
      [0, 0.46],
      [0.42, 0.07],
      [0.68, -0.06],
      [0.91, -0.36],
      [1, -0.24],
    ],
  ],
  cloth: [
    'x2=".26" y2="1"',
    [
      [0, 0.32],
      [0.27, 0.05],
      [0.7, -0.04],
      [0.94, -0.24],
      [1, -0.12],
    ],
  ],
  panel: [
    'x2=".34" y2="1"',
    [
      [0, 0.3],
      [0.08, 0.1],
      [0.63, 0],
      [1, -0.2],
    ],
  ],
  tube: [
    'x2="1" y2="0"',
    [
      [0, -0.17],
      [0.17, 0.23],
      [0.33, 0.08],
      [0.57, 0],
      [0.89, -0.34],
      [1, -0.18],
    ],
  ],
}
// Only interface symbols use SVG paint servers.
let drawingId = 0
const paint = (color, material, attrs = '') =>
  /^#[0-9a-f]{6}$/i.test(color) && color !== ink && !attrs.includes('opacity')
    ? 'url(#' + material + '-' + color.slice(1) + ')'
    : color
function lightDrawing(body) {
  const prefix = 'pt' + ++drawingId + '-',
    defs = new Map()
  const shapes = body.replace(/url\(#([a-z]+)-([a-f0-9]{6})\)/gi, (ref, kind, hex) => {
    const id = prefix + kind + hex
    if (!defs.has(id)) {
      const [coords, stops] = materials[kind],
        tag = coords.startsWith('cx') ? 'radialGradient' : 'linearGradient'
      const colors = stops
        .map(
          ([offset, t, alpha = 1]) =>
            '<stop offset="' +
            offset +
            '" stop-color="' +
            tint('#' + hex, t) +
            '" stop-opacity="' +
            alpha +
            '"/>',
        )
        .join('')
      defs.set(id, '<' + tag + ' id="' + id + '" ' + coords + '>' + colors + '</' + tag + '>')
    }
    return 'url(#' + id + ')'
  })
  return (defs.size ? '<defs>' + [...defs.values()].join('') + '</defs>' : '') + shapes
}
const path = (d, c = 'none', attr = '') =>
  '<path d="' + d + '" fill="' + paint(c, 'cloth', attr) + '" ' + attr + '/>'
const rect = (x, y, w, h, r, c, a = '') =>
  '<rect x="' +
  x +
  '" y="' +
  y +
  '" width="' +
  w +
  '" height="' +
  h +
  '" rx="' +
  r +
  '" fill="' +
  paint(c, h > 2 * w ? 'tube' : 'panel', a) +
  '" ' +
  a +
  '/>'
const oval = (x, y, w, h, c, a = '') =>
  '<ellipse cx="' +
  x +
  '" cy="' +
  y +
  '" rx="' +
  w +
  '" ry="' +
  h +
  '" fill="' +
  paint(c, 'round', a) +
  '" ' +
  a +
  '/>'

const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
const bare = 'stroke="none"'

const palette = ['#fa6043', '#20bca5', '#ffae22', '#529af4', '#92c743', '#a575e4', '#fa759a', '#4061ab']
function svg(body, box = '0 0 100 100', w = 1.65) {
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' +
    box +
    '" fill="none" stroke="' +
    ink +
    '" stroke-width="' +
    w +
    '" stroke-linecap="round" stroke-linejoin="round">' +
    lightDrawing(body) +
    '</svg>'
  )
}
const icons = {
  note:
    path('M30 66V21L87 8V69H78V31L39 40V78H30Z', ink) +
    oval(23, 78, 16, 12, ink) +
    oval(71, 69, 16, 12, ink),
  slash:
    path('M10 10L90 90', 'none', 'stroke="#fff7de" stroke-width="18"') +
    path('M10 10L90 90', 'none', 'stroke-width="9"'),
  pause: rect(23, 14, 19, 72, 6, ink) + rect(58, 14, 19, 72, 6, ink),
  install: path('M50 8V62M25 38L50 63L75 38M10 65V87H90V65', 'none', 'stroke-width="11"'),
  sound:
    path('M9 35H29L57 11V89L29 65H9Z', ink) +
    path('M69 32Q84 50 69 68M80 18Q104 50 80 82', 'none', 'stroke-width="8"'),
  mute:
    path('M9 35H29L57 11V89L29 65H9Z', ink) +
    path('M68 39L92 63M68 63L92 39', 'none', 'stroke-width="7"'),
  timer:
    rect(41, 2, 18, 17, 3, ink) +
    oval(50, 56, 39, 39, gold, 'stroke-width="7"') +
    path('M50 32V56L65 67', 'none', 'stroke-width="7"'),
  undo: path('M43 7 6 39 43 70V50Q77 46 86 83Q103 27 43 27Z', white, 'stroke-width="6"'),
  hint:
    path('M37 68C34 57 19 53 19 34A31 31 0 0 1 81 34C81 53 66 57 63 68Z', white, 'stroke-width="5"') +
    path('M40 77H60M44 87H56M49 66V47L39 37M49 47L60 37', 'none', 'stroke-width="6"') +
    oval(35, 25, 5, 7, gold, bare),
  lock:
    path('M27 48V32A23 23 0 0 1 73 32V48', 'none', 'stroke-width="10"') +
    rect(14, 42, 72, 51, 9, '#ffecbc', 'stroke-width="5"') +
    path('M50 62v12', 'none', 'stroke-width="11"'),
}
const ico = (k) => svg(icons[k])

export { icons, ico, repeat, palette, svg }
