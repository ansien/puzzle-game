const fs = require('node:fs')
const { createHash } = require('node:crypto')
function releaseId(files) {
  const hash = createHash('sha256')
  for (const file of files) hash.update(file).update(fs.readFileSync(file))
  return hash.digest('hex').slice(0, 16)
}
function worker(release, files) {
  return (
    'self.release=' +
    JSON.stringify(release) +
    ';self.files=' +
    JSON.stringify(files) +
    ';\n' +
    fs.readFileSync('src/sw.js', 'utf8')
  )
}
module.exports = { worker, releaseId }
