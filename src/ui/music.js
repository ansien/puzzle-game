// The scores include four seconds of reverb and silence after the last bar.
const tail = 4
const overlap = 2.25
const skipFade = 1.2

export function createPlaylist(sources, data, context, onTime, onChange, onError) {
  // Reuse one streaming element per song, including when a skip interrupts a fade.
  const tracks = sources.map((src, index) => {
    const player = new Audio()
    player.preload = 'auto'
    player.volume = 0
    player.ontimeupdate = () => {
      if (index !== data.track) return
      onTime()
      if (player.paused || !data.music || document.hidden) return
      const remaining = player.duration - player.currentTime
      if (remaining <= 20) prepare(nextIndex())
      if (remaining <= tail + overlap) next(overlap)
    }
    // Fallback when playback jumps past the last timeupdate.
    player.onended = () => {
      if (index === data.track && data.music && !document.hidden) next()
    }
    return { player, src, level: 0 }
  })
  const nextIndex = () => (data.track + 1) % tracks.length
  let started = false
  let request = 0
  let frame

  function prepare(index) {
    const track = tracks[index]
    if (!track.player.src) track.player.src = track.src
    return track
  }

  function volume() {
    for (const { player, gain, level } of tracks) {
      const value = (data.musicVolume / 100) * level
      if (gain) gain.gain.value = value
      else player.volume = value
    }
  }

  function stop(track, rewind = true) {
    track.player.pause()
    track.level = 0
    if (rewind && track.player.currentTime) track.player.currentTime = 0
  }

  function pause() {
    request++
    cancelAnimationFrame(frame)
    tracks.forEach((track, i) => stop(track, i !== data.track))
    volume()
  }

  function fadeTo(target, seconds) {
    const start = tracks.map((track) => track.level ** 2)
    const from = target.player.currentTime
    function tick() {
      // Follow actual playback so buffering doesn't fade the old song into silence.
      const t = Math.min(1, Math.max(0, (target.player.currentTime - from) / seconds))
      const out = t === 1 ? 0 : Math.cos((t * Math.PI) / 2) ** 2
      for (const [i, track] of tracks.entries()) {
        // Interpolate power so repeated skips continue from the current mix.
        track.level = Math.sqrt(start[i] * out + (track === target ? 1 - out : 0))
        if (t === 1 && track !== target && start[i]) stop(track)
      }
      volume()
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    tick()
  }

  async function play(seconds = skipFade) {
    if (!data.music || document.hidden) return
    const target = prepare(data.track)
    if (!target.player.paused) return
    const id = ++request
    try {
      // Mobile browsers may ignore element volume. Route each stream separately.
      if (!started && target.player.volume === 1 && window.AudioContext) {
        const audio = context()
        for (const [i, track] of tracks.entries()) {
          track.gain = audio.createGain()
          track.gain.gain.value = 0
          audio.createMediaElementSource(track.player).connect(track.gain)
          track.gain.connect(audio.destination)
          // Give each element a play request during the initial user gesture.
          if (track !== target) {
            prepare(i)
              .player.play()
              .catch(() => {})
            track.player.pause()
          }
        }
      }
      started = true
      if (target.gain) context().resume()
      const mixing = tracks.some((track) => track.level && !track.player.paused)
      if (!mixing) {
        for (const track of tracks) if (track !== target && track.level) stop(track)
        target.level = 1
      }
      volume()
      await target.player.play()
      if (id === request && mixing) fadeTo(target, seconds)
    } catch (error) {
      if (id !== request) return
      pause()
      if (error.name !== 'AbortError') onError()
    }
  }

  function next(seconds = skipFade) {
    cancelAnimationFrame(frame)
    const old = tracks[data.track]
    if (!old.level || old.player.paused) stop(old)
    data.track = nextIndex()
    const target = tracks[data.track]
    if (!target.player.paused) {
      request++
      fadeTo(target, seconds)
    } else play(seconds)
    onChange()
  }

  return {
    play,
    pause,
    next,
    volume,
    resume: () => started && play(),
    current: () => tracks[data.track].player,
  }
}
