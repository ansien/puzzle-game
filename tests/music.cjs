const assert = require('node:assert/strict')
const { createPlaylist } = require('../src/ui/music.js')

// Advance the media clock independently of animation frames to simulate buffering.
async function checkMusic() {
  const players = []
  let frame
  global.document = { hidden: false }
  global.requestAnimationFrame = (tick) => (frame = tick)
  global.cancelAnimationFrame = () => (frame = null)
  global.Audio = class {
    paused = true
    currentTime = 0
    duration = 200
    constructor() {
      players.push(this)
    }
    play() {
      this.paused = false
      return this.ready ?? Promise.resolve()
    }
    pause() {
      this.paused = true
    }
  }
  const data = { track: 2, music: true, musicVolume: 30 }
  const changes = []
  const music = createPlaylist(
    ['first', 'second', 'last'],
    data,
    assert.fail,
    () => {},
    () => changes.push(data.track),
    assert.fail,
  )
  const [first, second, last] = players
  const levels = () => players.map((player) => player.volume)
  await music.play()
  last.currentTime = 185
  last.ontimeupdate()
  assert.equal(first.src, 'first')
  assert(first.paused)
  last.currentTime = 194
  last.ontimeupdate()
  last.onended()
  await Promise.resolve()
  assert.deepEqual(changes, [0])
  frame()
  assert.deepEqual(levels(), [0, 0, 0.3])
  first.currentTime = 1.1
  frame()
  assert(first.volume > 0 && last.volume > 0)
  data.musicVolume = 60
  music.volume()
  assert(Math.abs(Math.hypot(...levels()) - 0.6) < 1e-6)
  first.currentTime = 2.5
  frame()
  assert(last.paused && last.currentTime === 0)
  assert.deepEqual(levels(), [0.6, 0, 0])

  let ready
  second.ready = new Promise((resolve) => (ready = resolve))
  music.next()
  music.next()
  ready()
  await Promise.resolve()
  last.currentTime = 0.6
  frame()
  assert(first.volume > 0 && last.volume > 0 && second.paused)
  document.hidden = true
  music.pause()
  assert(players.every((p) => p.paused))
  assert(!frame)
  document.hidden = false
  await music.resume()
  assert.equal(last.currentTime, 0.6)
  assert.deepEqual(levels(), [0, 0, 0.6])
  data.music = false
  music.pause()
  music.next()
  assert(players.every((p) => p.paused))
  assert.deepEqual(changes, [0, 1, 2, 0])
  console.log('Music loop, crossfades, volume, rapid skips and pause passed.')
}

checkMusic().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
