// Package a complete Pages release from the current source.
const fs = require('node:fs')
const { build } = require('./build.cjs')
const files = build()
const { worker: makeWorker, releaseId } = require('./tools/package.cjs')
const assert = require('node:assert/strict')
const read = (name) => fs.readFileSync('dist/' + name)
const release = releaseId([
  'publish.cjs',
  'tools/package.cjs',
  'dist/sw.js',
  ...files.map((name) => 'dist/' + name),
])
const dir = 'assets/' + release + '/'
const worker = 'sw-' + release + '.js'
fs.mkdirSync('site/' + dir, { recursive: true })
const write = (name, body) => fs.writeFileSync('site/' + name, body)
for (const name of files) {
  let body = read(name)
  if (name === 'index.html') {
    body = body
      .toString()
      .replace('./sw.js', './' + worker)
      .replace(/(src|href)="([^"]+)"/g, (_, attr, file) => {
        assert(files.includes(file), file)
        return attr + '="' + dir + file + '"'
      })
    write('index.html', body)
    // An entry point outside the original cache-first worker's URL list.
    write('play.html', body)
  } else if (name === 'manifest.webmanifest') {
    const manifest = JSON.parse(body)
    manifest.start_url = manifest.scope = '../../'
    body = JSON.stringify(manifest, null, 2)
  }
  write(dir + name, body)
}
const source = makeWorker(
  release,
  files.map((name) => './' + dir + name),
)
write(worker, source)
write('sw.js', source)
require('./tests/package.cjs').verifyWorker('site', files)
console.log('Packaged', release, files.length, 'files')
