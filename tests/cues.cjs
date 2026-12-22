const assert = require('node:assert/strict')
const { createCues } = require('../src/ui/cues.js')
const { material } = require('../src/ui/materials.js')
const { names } = require('../src/game/collectibles.js')
const items = names.map((_, k) => ({ k, v: 0 }))
const buffers = new Set(),
  notes = []
const source = () => ({
  connect() {},
  stop() {},
  start() {
    if (this.buffer) buffers.add(this.buffer)
    else notes.push(this.frequency.value)
  },
})
const audio = {
  currentTime: 0,
  sampleRate: 44100,
  createBuffer: (_, length) => {
    const data = new Float32Array(length)
    return { getChannelData: () => data }
  },
  createGain: () => ({ connect() {}, gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} } }),
  createBufferSource: () => ({ ...source(), playbackRate: {} }),
  createOscillator: () => ({ ...source(), frequency: {} }),
}
global.document = { hidden: false }
const data = { sound: true, soundVolume: 65, track: 0 }
const cues = createCues(data, () => audio)
for (const item of items) cues.pickup(item)
assert.equal(new Set(items.map((item) => material(item).kind)).size, 8)
assert.equal(buffers.size, 8, 'reuse one sound per material')
for (const buffer of buffers) {
  const samples = buffer.getChannelData(0)
  assert(samples.every(Number.isFinite) && samples.some((x) => x > 0.01))
}
for (const p of items.slice(0, 3)) cues.land(p, true, false)
assert(notes[0] < notes[1] && notes[1] < notes[2])
assert.equal(notes[3], notes[2] / 2, 'third match adds harmony')
cues.land(items[0], true, true)
assert.equal(notes.length, 7, 'three-note resolution')
cues.land(items[0], true, false)
assert.equal(notes.at(-1), notes[0], 'restart the phrase')
data.sound = false
cues.land(items[1], true, false)
cues.star(1)
assert.equal(notes.length, 8, 'mute')
delete global.document
console.log('Material samples, melody, chord and mute passed')
