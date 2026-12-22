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
const icons = {
  note: path('M4 3H9V2H14V12H13V13H10V12H9V10H10V9H12V5H9V6H6V13H5V14H2V13H1V11H2V10H4Z'),
  slash:
    '<path d="M2 2L14 14" stroke="' +
    white +
    '" stroke-width="3"/><path d="M2 2L14 14" stroke="' +
    ink +
    '" stroke-width="1.5"/>',
  pause: path('M3 2H7V14H3ZM9 2H13V14H9Z'),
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
