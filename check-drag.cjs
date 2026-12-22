// Use a disposable loopback origin for test saves.
const fs = require('node:fs')
const { build } = require('./build.cjs')
const files = build()
const test = require('esbuild').buildSync({ entryPoints: ['tests/drag.js'], bundle: true, write: false })
  .outputFiles[0].contents
const server = require('node:http').createServer((req, res) => {
  const path = req.url.split('?')[0].slice(1) || 'index.html'
  if (!files.includes(path)) return res.writeHead(404).end()
  if (path === 'game.js') return res.setHeader('Content-Type', 'text/javascript').end(test)
  if (path === 'style.css') res.setHeader('Content-Type', 'text/css')
  if (path === 'index.html') res.setHeader('Content-Type', 'text/html')
  res.end(fs.readFileSync('dist/' + path))
})
server.listen(0, '127.0.0.1', () =>
  console.log('http://127.0.0.1:' + server.address().port + '/ and ?software'),
)
