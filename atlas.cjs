const fs = require('fs'),
  { Resvg } = require('@resvg/resvg-js')
const { preview, thumbnail } = require('./preview.cjs')
const { roomCamera } = require('./src/render/camera.js')
const { catalog } = require('./src/game/catalog.js')
const { names } = require('./src/game/collectibles.js')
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
const place = (s, x, y, w, h) =>
  s.replace('<svg ', '<svg x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" ')
for (const mobile of [false, true])
  for (const filled of [false, true]) {
    for (let j = 0; j < Math.ceil(catalog.length / 20); j++) {
      const w = mobile ? 154 : 308,
        h = mobile ? 265 : 205,
        cols = mobile ? 10 : 5
      let sheet = ''
      for (let i = 0; i < 20 && i + j * 20 < catalog.length; i++) {
        const k = i + j * 20
        const camera = roomCamera(k, w, h, h * 0.15, h * 0.89)
        const s = preview(k, camera, filled)
        sheet += place(s, (i % cols) * (w + 5), Math.floor(i / cols) * (h + 6), w, h)
      }
      render(
        (mobile ? 'phone' : 'desktop') + (filled ? 'full' : '') + j,
        cols * (w + 5),
        (20 / cols) * (h + 6),
        sheet,
      )
    }
  }
let pieces = ''
names.forEach(
  (name, k) => (pieces += place(thumbnail(k, k % 8), (k % 12) * 96, Math.floor(k / 12) * 96, 93, 93)),
)
render('new-items', 1152, Math.ceil(names.length / 12) * 96, pieces)
const gallery =
  `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Pocket Tidy · Room gallery</title>
<style>body{background:#ffefd6;color:#523428;font:600 16px system-ui;margin:3vw}h1{margin-bottom:6px}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(345px,100%),1fr));gap:22px}article{border:2px solid #865333;border-radius:20px;background:#fff9e9;overflow:hidden}article>svg{width:100%;display:block}h2{font-size:19px;margin:12px 14px 5px}p{display:flex;flex-wrap:wrap;margin:0 12px 14px}span{width:16%}span canvas{width:100%}button{background:#94dfc7;border:2px solid #63432c;padding:9px 18px;font:inherit;color:inherit;border-radius:16px;margin:10px 0 20px}</style>
<h1>Pocket Tidy · ${catalog.length} rooms</h1><button>Switch between desktop and phone</button><main></main><script>` +
  require('esbuild').buildSync({ entryPoints: ['tools/gallery.js'], bundle: true, write: false })
    .outputFiles[0].text +
  '</script>'
fs.writeFileSync('review/Room Gallery.html', gallery)
