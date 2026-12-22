const { build } = require('./build.cjs')
const files = build()
const fs = require('node:fs'),
  assert = require('node:assert')
const read = (f) => fs.readFileSync('dist/' + f, 'utf8')
const { verifyWorker, verifyDesktop } = require('./tests/package.cjs')
verifyWorker('dist', files)
verifyDesktop()
for (const item of JSON.parse(read('manifest.webmanifest')).icons)
  assert.equal(fs.readFileSync('dist/' + item.src).readUInt32BE(16), parseInt(item.sizes))

require('./tests/progress.cjs')
require('./tests/game.cjs')
require('./tests/music.cjs')
