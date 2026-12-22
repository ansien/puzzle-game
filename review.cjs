const fs = require('fs'),
  { Resvg } = require('@resvg/resvg-js')
const { preview, thumbnail } = require('./preview.cjs')
const { roomCamera } = require('./src/render/camera.js')

fs.mkdirSync('review', { recursive: true })
function render(key, w, h, s) {
  fs.writeFileSync(
    'review/' + key + '.png',
    new Resvg(
      '<svg xmlns="http://www.w3.org/2000/svg" width="' +
        w +
        '" height="' +
        h +
        '"><rect width="100%" height="100%" fill="#fff3db"/>' +
        s +
        '</svg>',
    )
      .render()
      .asPng(),
  )
}
for (let c = 0; c < 3; c++) {
  let rows = ''
  for (let i = 0; i < 6; i++)
    for (let m = 0; m < 2; m++) {
      let w = m ? 218 : 600,
        h = 400
      let src = preview(i + c * 6, roomCamera(i, w, h))
      if (/undefined|NaN/.test(src.split('base64,')[0])) throw Error(i)
      rows += src.replace(
        '<svg ',
        '<svg x="' +
          ((i % 2) * 830 + m * 605) +
          '" y="' +
          Math.floor(i / 2) * 405 +
          '" width="' +
          w +
          '" height="' +
          h +
          '" ',
      )
    }
  render('rooms' + c, 1660, 1215, rows)
}
render(
  'lounge',
  1440,
  960,
  preview(2, roomCamera(2, 1440, 960), true).replace('<svg ', '<svg width="1440" height="960" '),
)
let items = ''
for (let k = 0; k < 18; k++)
  for (let j = 0; j < 8; j++) {
    const i = k * 8 + j
    items += thumbnail(k, j).replace(
      '<svg ',
      '<svg x="' + (i % 16) * 88 + '" y="' + Math.floor(i / 16) * 88 + '" width="86" height="86" ',
    )
  }
render('items', 1408, 792, items)
