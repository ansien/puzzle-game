import { material } from './materials.js'

// Pitch, partial ratio, decay and air. A felt puff and a ringing mug
// need very different attacks even at the same effects volume.
const voices = {
  plush: [145, 1.5, 0.115, 0.54],
  fabric: [108, 2, 0.15, 0.86],
  paper: [500, 2.1, 0.095, 0.95],
  metal: [1470, 1.49, 0.22, 0.07],
  ceramic: [930, 2.68, 0.24, 0.035],
  wood: [455, 2.22, 0.075, 0.16],
  food: [240, 1.87, 0.12, 0.19],
  toy: [325, 2, 0.135, 0.05],
}
function sample(context, kind) {
  const [hz, ratio, duration, air] = voices[kind]
  const rate = context.sampleRate
  const buffer = context.createBuffer(1, Math.ceil(rate * duration), rate)
  const out = buffer.getChannelData(0)
  let low = 0
  for (let i = 0; i < out.length; i++) {
    const t = i / rate,
      phase = 2 * Math.PI * hz * t
    const noise = Math.random() * 2 - 1
    low += (noise - low) * (kind === 'fabric' || kind === 'plush' ? 0.12 : 0.62)
    const knock = Math.sin(phase) + 0.42 * Math.sin(phase * ratio)
    const grain = kind === 'paper' ? noise - low : low
    const rustle = grain * (1 + 0.5 * Math.sin(t * 143))
    const echo = kind === 'metal' && t > 0.043 ? 0.53 * Math.sin(phase * 1.28) : 0
    const envelope = Math.min(1, t * 500) * Math.exp((-5 * t) / duration)
    out[i] = envelope * ((1 - air) * knock + air * rustle * 2 + echo)
  }
  return buffer
}
const melody = [0, 2, 4, 7, 9, 12, 14, 16, 19, 16, 14, 12]
export function createCues(data, context) {
  const samples = new Map()
  let streak = 0,
    last = 0
  function play(fn) {
    if (!data.sound || !data.soundVolume || document.hidden) return
    try {
      const ctx = context()
      if (ctx.state === 'suspended') ctx.resume().catch(() => {})
      const now = ctx.currentTime
      function voice(node, level, duration) {
        const gain = ctx.createGain()
        gain.gain.setValueAtTime(0.0001, now)
        gain.gain.exponentialRampToValueAtTime((level * data.soundVolume) / 100, now + 0.004)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
        node.connect(gain)
        gain.connect(ctx.destination)
        node.start(now)
        node.stop(now + duration + 0.01)
      }
      function note(step, level = 0.052, duration = 0.32) {
        const osc = ctx.createOscillator()
        const transpose = [0, 5, -2][data.track] ?? 0
        osc.frequency.value = 392 * 2 ** ((step + transpose) / 12)
        voice(osc, level, duration)
      }
      function texture(p, landing) {
        const { kind } = material(p)
        if (!samples.has(kind)) samples.set(kind, sample(ctx, kind))
        const source = ctx.createBufferSource()
        source.buffer = samples.get(kind)
        source.playbackRate.value = (landing ? 1 : 0.8) * (1 + p.v * 0.009)
        voice(source, landing ? 0.109 : 0.076, 0.42)
      }
      fn(note, texture)
    } catch {
      /* Audio is optional when a browser blocks playback. */
    }
  }
  function tap(ms) {
    if (data.haptics === true && !document.hidden) {
      try {
        navigator.vibrate?.(ms)
      } catch {
        /* Vibration may be disabled by the host. */
      }
    }
  }
  function pickup(p) {
    tap(7)
    play((note, texture) => texture(p, false))
  }
  function land(p, match, complete, cascade = false) {
    const now = performance.now()
    if (!match || now - last > 1350) streak = 0
    last = now
    const step = melody[streak % melody.length]
    if (match) streak++
    tap(complete ? [12, 35, 14] : cascade ? 6 : 9)
    play((note, texture) => {
      texture(p, true)
      if (!match) {
        note(-12, 0.036, 0.16)
        return
      }
      if (complete) {
        note(5, 0.052, 0.43)
        note(9, 0.039, 0.49)
        note(12, 0.034, 0.55)
      } else {
        note(step)
        if (streak >= 3) note(step - 12, 0.024, 0.29)
        if (streak >= 6) note(step + 12, 0.012, 0.17)
      }
    })
    if (complete) streak = 0
  }
  return {
    pickup,
    land,
    tap,
    star: (i) => play((note) => note([5, 9, 12][i], 0.075, 0.55)),
    reset: () => {
      streak = 0
    },
  }
}
