const fs = require('node:fs')
const { Resvg } = require('@resvg/resvg-js')
const { worker, releaseId } = require('./tools/package.cjs')
const read = (f) => fs.readFileSync('dist/' + f, 'utf8')
const iconSizes = { icon: 512, apple: 180, small: 192, mask: 512 }
function build() {
  fs.mkdirSync('dist', { recursive: true })
  const assets = fs.readdirSync('public').sort()
  for (const file of assets) fs.copyFileSync('public/' + file, 'dist/' + file)
  require('esbuild').buildSync({
    entryPoints: ['src/main.js'],
    bundle: true,
    format: 'iife',
    minify: true,
    outfile: 'dist/game.js',
    banner: {
      js:
        '/*!\n' +
        fs.readFileSync('node_modules/three/LICENSE', 'utf8') +
        '*/\n' +
        fs.readFileSync('node_modules/cannon-es/LICENSE', 'utf8').replace('/*', '/*!'),
    },
  })
  buildIcons()
  const files = [...assets, 'game.js', ...Object.keys(iconSizes).map((name) => name + '.png')]
  const release = releaseId(['src/sw.js', ...files.map((name) => 'dist/' + name)])
  fs.writeFileSync('dist/sw.js', worker(release, ['./', ...files.map((name) => './' + name)]))

  buildDesktop(assets)
  return files
}
function buildIcons() {
  for (const [file, size] of Object.entries(iconSizes)) {
    const tile = require('./preview.cjs').thumbnail(0, 0, size)
    const inset = Math.round(size * (file === 'mask' ? 0.19 : 0.06))
    const graphic =
      '<svg xmlns="http://www.w3.org/2000/svg" width="' +
      size +
      '" height="' +
      size +
      '"><rect width="100%" height="100%" fill="#86ddc7"/>' +
      tile.replace(
        '<svg ',
        '<svg x="' +
          inset +
          '" y="' +
          inset +
          '" width="' +
          (size - 2 * inset) +
          '" height="' +
          (size - 2 * inset) +
          '" ',
      ) +
      '</svg>'
    fs.writeFileSync(
      'dist/' + file + '.png',
      new Resvg(graphic, { fitTo: { mode: 'width', value: size } }).render().asPng(),
    )
  }
}
function dataUrl(file, type) {
  return 'data:' + type + ';base64,' + fs.readFileSync('dist/' + file).toString('base64')
}
function buildDesktop(assets) {
  const media = {}
  for (const file of assets) {
    if (file.endsWith('.mp3')) media[file] = dataUrl(file, 'audio/mpeg')
    if (file.startsWith('install-')) media[file] = dataUrl(file, 'image/png')
  }
  const style = read('style.css').replace(/(title|text)\.woff2/g, (f) => dataUrl(f, 'font/woff2'))
  const script = read('game.js').replace(/<\/script/gi, '<\\/script')
  const page = read('index.html')
    .replace(/<link\s[^>]*>/g, '')
    .replace('</head>', () => '<style>' + style + '</style></head>')
    .replace(
      /<script [^>]*src="game.js"[^>]*><\/script>/,
      () =>
        '<script type="application/json" id="media">' +
        JSON.stringify(media) +
        '</script><script>' +
        script +
        '</script>',
    )
  fs.writeFileSync(
    'Pocket Tidy.html',
    page + '\n<!--\n' + read('pixelify-sans-license.txt') + '\n' + read('nunito-license.txt') + '\n-->',
  )
}
if (require.main === module) build()
module.exports = { build }
