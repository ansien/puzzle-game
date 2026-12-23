const ink = '#452d32',
  white = '#fff9e6',
  gold = '#ffb82c'
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
const palette = ['#fa6043', '#20bca5', '#ffae22', '#529af4', '#92c743', '#a575e4', '#fa759a', '#4061ab']

// Draw on a 16-pixel grid so each step scales with the control.
const path = (d, color = ink) => '<path fill="' + color + '" d="' + d + '"/>'
const svg = (body) =>
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">' +
  body +
  '</svg>'
const speaker = path('M1 6H4V5H5V4H6V3H8V13H6V12H5V11H4V10H1Z')
const arrow = path(
  'M6 1H9V4H8V5H7V6H15V10H7V11H8V12H9V15H6V14H5V13H4V12H3V11H2V10H1V9H0V7H1V6H2V5H3V4H4V3H5V2H6Z',
  'currentColor',
)
const diagonal = (size, color) =>
  path(
    repeat(12, (i) => {
      const p = i + 2 - size
      return `M${p} ${p}h${2 * size}v${2 * size}h-${2 * size}Z`
    }),
    color,
  )
const starOutline = path(
  'M7 0H9V2H10V4H11V5H16V7H15V8H14V9H13V10H12V12H13V15H11V14H9V13H7V14H5V15H3V12H4V10H3V9H2V8H1V7H0V5H5V4H6V2H7Z',
  'var(--star-edge, #94471f)',
)
const starCenter =
  'M7 3H9V5H10V6H13V7H12V8H11V9H10V11H11V13H10V12H9V11H7V12H6V13H5V11H6V9H5V8H4V7H3V6H6V5H7Z'
const icons = {
  moon: path(
    'M7 1H5V2H3V4H2V6H1V10H2V12H4V14H6V15H10V14H12V13H13V11H14V9H13V10H9V9H7V7H6V3H7ZM12 1V3H10V4H12V6H13V4H15V3H13V1Z',
  ),
  sun: path(
    'M7 0H9V3H7ZM7 13H9V16H7ZM0 7H3V9H0ZM13 7H16V9H13ZM2 2H4V4H2ZM12 2H14V4H12ZM2 12H4V14H2ZM12 12H14V14H12ZM6 4H10V5H11V6H12V10H11V11H10V12H6V11H5V10H4V6H5V5H6Z',
    gold,
  ),
  note: path('M4 3H9V2H14V12H13V13H10V12H9V10H10V9H12V5H9V6H6V13H5V14H2V13H1V11H2V10H4Z'),
  slash: diagonal(2, white) + diagonal(1, ink),
  left: arrow,
  right: '<g transform="translate(16 0) scale(-1 1)">' + arrow + '</g>',
  close:
    diagonal(1, 'currentColor') +
    '<g transform="translate(16 0) scale(-1 1)">' +
    diagonal(1, 'currentColor') +
    '</g>',
  check: path(
    'M1 7H4V8H5V9H6V8H7V7H8V6H9V5H10V4H11V3H12V2H15V5H14V6H13V7H12V8H11V9H10V10H9V11H8V12H7V13H5V12H4V11H3V10H2V9H1Z',
    'currentColor',
  ),
  chevron: path(
    'M5 2H8V3H9V4H10V5H11V6H12V7H13V9H12V10H11V11H10V12H9V13H8V14H5V11H6V10H7V9H8V7H7V6H6V5H5Z',
    'currentColor',
  ),
  twinkle:
    path('M7 0H9V4H10V6H12V7H16V9H12V10H10V12H9V16H7V12H6V10H4V9H0V7H4V6H6V4H7Z', '#ffe075') +
    path('M7 5H9V7H11V9H9V11H7V9H5V7H7Z', '#fff'),
  star: starOutline + path(starCenter, gold) + path('M7 4H8V6H7ZM4 6H7V7H3Z', '#fff3a1'),
  emptyStar: starOutline + path(starCenter, 'var(--star-empty, #fff4d6)'),
  pause: path('M3 2H7V14H3ZM9 2H13V14H9Z'),
  vacuum:
    path('M8 1H14V2H15V8H14V10H12V12H9V10H7V8H5V6H7V4H8ZM4 8H6V10H5V12H8V15H1V12H3V10H4Z') +
    path('M10 3H13V6H10ZM7 6H9V8H7ZM2 13H7V14H2Z', white),
  install: path('M7 1H9V7H12V8H11V9H10V10H9V11H7V10H6V9H5V8H4V7H7ZM1 10H3V13H13V10H15V15H1Z'),
  sound: speaker + path('M10 6H11V7H12V9H11V10H10ZM12 3H13V4H14V6H15V10H14V12H13V13H12V11H13V5H12Z'),
  mute:
    speaker +
    path('M10 6H11V7H12V6H13V5H15V7H14V8H13V9H14V10H15V11H13V10H12V9H11V10H10V11H9V9H10V8H9V6Z'),
  timer:
    path('M6 0H10V2H9V3H12V4H13V6H15V12H13V14H11V15H5V14H3V12H1V6H3V4H5V3H7V2H6Z') +
    path('M5 5H11V6H13V12H11V13H5V12H3V6H5Z', gold) +
    path('M7 6H9V9H11V11H7Z'),
  undo:
    path('M6 1H8V4H12V5H14V7H15V14H12V12H11V10H8V13H6V12H5V11H4V10H3V9H2V8H1V6H2V5H3V4H4V3H5V2H6Z') +
    path('M6 4H7V6H12V7H13V10H12V9H11V8H7V10H6V9H5V8H4V7H3V6H5V5H6Z', white),
  hint:
    path('M5 1H11V2H13V4H14V8H13V9H12V10H11V13H5V10H4V9H3V8H2V4H3V2H5ZM6 14H10V15H6Z') +
    path('M5 3H11V4H12V8H11V9H10V11H9V8H10V7H11V6H9V7H7V6H5V7H6V8H7V11H6V9H5V8H4V4H5Z', white),
  lock:
    path('M5 1H11V2H12V3H13V7H15V15H1V7H3V3H4V2H5ZM5 7H11V4H10V3H6V4H5Z') +
    path('M3 9H13V13H3Z', white) +
    path('M7 10H9V12H7Z'),
}
const ico = (k) => svg(icons[k])

export { icons, ico, repeat, palette, svg }
