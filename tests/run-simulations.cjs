const assert = require('node:assert')
const { Worker } = require('node:worker_threads')
const { availableParallelism } = require('node:os')
const { levels } = require('../src/game/catalog.js')
const views = [
  [402, 690, 138, 559],
  [390, 844, 142, 763],
  [735, 775, 148, 678],
  [1082, 774, 109, 665],
  [844, 390, 64, 319],
  [1920, 1080, 110, 952],
  [473, 1028, 153, 944],
  [540, 780, 150, 690],
]

function simulate(shard = 1, shards = 1) {
  assert(Number.isInteger(shards) && shards >= 1 && shards <= levels)
  assert(Number.isInteger(shard) && shard >= 1 && shard <= shards)
  // Shards take every Nth room. Workers subdivide only their shard, even on different CPU counts.
  const rooms = 1 + Math.floor((levels - shard) / shards)
  const workers = Math.min(availableParallelism(), rooms, 8)
  const stride = workers * shards
  const runsPerRoom = 20
  let completed = 0
  console.log('Testing', rooms * runsPerRoom, 'deals across', workers, 'workers')
  for (let i = 0; i < workers; i++) {
    const first = shard + i * shards
    const worker = new Worker(require.resolve('./simulations.cjs'), {
      workerData: { first, stride, runsPerRoom, views },
    })
    worker.once('exit', (code) => {
      assert.equal(code, 0, 'Simulation worker failed')
      console.log('Simulation workers passed:', ++completed, '/', workers)
    })
  }
}

if (require.main === module) simulate(Number(process.argv[2]), Number(process.argv[3]))
module.exports = { simulate, views }
