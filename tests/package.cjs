const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const read = (name) => fs.readFileSync(name, 'utf8')
function verifyWorker(directory, files) {
  const page = read(directory + '/index.html')
  const worker = page.match(/data-worker="([^"]+)"/)[1]
  const self = { registration: { scope: 'https://example.test/game/' }, addEventListener() {} }
  vm.runInNewContext(read(directory + '/' + worker), { self, URL })
  const paths = new Set(self.files)
  for (const path of paths) assert(fs.existsSync(directory + '/' + path), path)
  for (const [, path] of page.matchAll(/(?:src|href)="([^"]+)"/g)) assert(paths.has('./' + path), path)
  for (const file of files)
    assert(
      [...paths].some((path) => path.endsWith('/' + file)),
      file,
    )
  const bundle = page.match(/src="([^"]*game.js)"/)[1]
  new vm.Script(read(directory + '/' + bundle))
}
function verifyDesktop() {
  const page = read('Pocket Tidy.html')
  assert(!page.includes('<script src='))
  const icon =
    '<link rel="icon" href="data:image/png;base64,' +
    fs.readFileSync('dist/small.png').toString('base64') +
    '">'
  assert(page.includes(icon))
  assert(!page.replace(icon, '').includes('<link '))
  const media = JSON.parse(page.match(/id="media">([^<]+)</)[1])
  for (const name of fs
    .readdirSync('public')
    .filter((name) => name.endsWith('.mp3') || name.startsWith('install-'))) {
    assert.deepEqual(Buffer.from(media[name].split(',')[1], 'base64'), fs.readFileSync('public/' + name))
  }
  new vm.Script(page.match(/<script>([\s\S]*?)<\/script>/)[1])
}
module.exports = { verifyWorker, verifyDesktop }
