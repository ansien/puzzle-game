import { createCues } from './cues.js'
import { asset } from './assets.js'
import { createPlaylist } from './music.js'
import { $, say, action } from './dom.js'
import { icons, svg } from './icons.js'
import { timeText } from '../game/rules.js'
import { completed } from '../game/sweep.js'
export function createAudio(data, save, panel) {
  let audio
  const cues = createCues(data, () => (audio ??= new AudioContext()))
  function chime(n) {
    if (!data.sound) return
    try {
      audio ??= new AudioContext()
      audio.resume()
      const a = audio.createOscillator(),
        gain = audio.createGain()
      a.type = 'sine'
      a.frequency.value = n
      a.frequency.exponentialRampToValueAtTime(n * 1.35, audio.currentTime + 0.09)
      gain.gain.setValueAtTime((0.09 * data.soundVolume) / 100, audio.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.21)
      a.connect(gain)
      gain.connect(audio.destination)
      a.start()
      a.stop(audio.currentTime + 0.22)
    } catch {}
  }
  // Follow the playing track's beat in Record Shop. Add percussion and
  // upper harmonics as shelves fill. The meter and keys come from score.py.
  let beat = -1
  function accompany(run) {
    const player = music.current()
    if (!audio || !data.music || !data.musicVolume || player.paused) return
    const [tempo, meter, key] = [
      [78, 4, 0],
      [86, 3, 5],
      [68, 4, -2],
    ][data.track]
    const next = Math.floor((player.currentTime * tempo) / 60) + 1
    if (next === beat) return
    beat = next
    const progress = completed(run)
    if (!progress) return
    const start = audio.currentTime + (next * 60) / tempo - player.currentTime
    function play(hz, volume, duration) {
      const tone = audio.createOscillator(),
        gain = audio.createGain()
      tone.frequency.value = hz
      gain.gain.setValueAtTime((volume * data.musicVolume) / 100, start)
      gain.gain.exponentialRampToValueAtTime(0.00001, start + duration)
      tone.connect(gain)
      gain.connect(audio.destination)
      tone.start(start)
      tone.stop(start + duration)
    }
    if (next % meter === 0) play(81, 0.085, 0.14)
    if (progress >= 4) play(1530, 0.018, 0.036)
    if (progress >= 8 && next % meter === 1) play(784 * 2 ** (key / 12), 0.026, 0.31)
  }
  const songs = ['Window Seat', 'Pear Blossom Waltz', 'Amber Evenings']
  const sources = ['track1.mp3', 'track2.mp3', 'track3.mp3'].map(asset)
  const volumeDefaults = { music: 30, sound: 100 }
  const music = createPlaylist(
    sources,
    data,
    () => (audio ??= new AudioContext()),
    songTime,
    () => {
      audioLabels()
      save()
    },
    () => say('Tap the music note to retry'),
  )
  function songTime() {
    const display = $('songTime')
    if (!display) return
    const player = music.current()
    const duration = Number.isFinite(player.duration) ? player.duration : [201, 188, 230][data.track]
    display.textContent = timeText(player.currentTime) + ' / ' + timeText(Math.round(duration))
  }
  function audioLabels() {
    songTime()
    for (const id of ['music', 'sound']) {
      const label = id === 'music' ? 'Music' : 'Sound effects'
      const icon = id === 'music' ? 'note' : data.sound ? 'sound' : 'mute'
      $(id).innerHTML = svg(icons[icon] + (id === 'music' && !data.music ? icons.slash : ''))
      $(id).setAttribute('aria-pressed', String(data[id]))
      $(id).title = (data[id] ? 'Mute ' : 'Enable ') + label.toLowerCase()
      const toggle = $('mix-' + id)
      if (toggle) {
        toggle.textContent = (id === 'music' ? 'Music' : 'SFX') + (data[id] ? ' on' : ' off')
        toggle.setAttribute('aria-pressed', String(data[id]))
      }
    }
    if ($('songName')) $('songName').textContent = songs[data.track]
  }
  function toggleAudio(key) {
    data[key] = !data[key]
    if (data[key] && !data[key + 'Volume']) {
      data[key + 'Volume'] = volumeDefaults[key]
    }
    syncSliders()
    if (key === 'music') {
      if (data.music) music.play()
      else music.pause()
    } else if (data.sound) chime(680)
    audioLabels()
    save()
  }
  function syncSliders() {
    for (const slider of document.querySelectorAll('.mix input')) {
      const key = slider.dataset.channel
      slider.value = data[key] ? data[key + 'Volume'] : 0
      slider.style.setProperty('--volume', slider.value + '%')
      $(key + 'Percent').textContent = slider.value + '%'
    }
  }
  function settings() {
    const rows = Object.keys(volumeDefaults)
      .map(
        (key) =>
          '<div class="channel"><div class="line"><button id="mix-' +
          key +
          '" data-cmd="' +
          key +
          '"></button>' +
          '<output id="' +
          key +
          'Percent" for="' +
          key +
          'Volume"></output></div>' +
          '<input type="range" min="0" max="100" id="' +
          key +
          'Volume" data-channel="' +
          key +
          '" aria-label="' +
          (key === 'music' ? 'Music' : 'Sound effects') +
          ' volume"></div>',
      )
      .join('')
    panel(
      'settings',
      'Settings',
      '<div class="mix">' +
        rows +
        '<div class="line"><div><span id="songName" aria-live="polite"></span><small id="songTime"></small></div>' +
        '<button data-cmd="track">Next song</button></div></div>' +
        action('Dark mode', 'darkMode', true) +
        (typeof navigator.vibrate === 'function' ? action('Haptics', 'haptics', true) : '') +
        action('Back', 'pause') +
        action('Reset audio', 'resetAudio', true) +
        action('Reset save', 'resetSave'),
      'pause',
    )
    const haptic = document.querySelector('[data-cmd="haptics"]')
    if (haptic) {
      const update = () => {
        haptic.textContent = 'Haptics · ' + (data.haptics ? 'On' : 'Off')
        haptic.setAttribute('aria-pressed', String(!!data.haptics))
      }
      update()
      haptic.onclick = () => {
        data.haptics = !data.haptics
        update()
        save()
        cues.tap(12)
      }
    }
    syncSliders()
    audioLabels()
    for (const slider of document.querySelectorAll('.mix input')) {
      const key = slider.dataset.channel
      slider.oninput = () => {
        data[key + 'Volume'] = slider.valueAsNumber
        data[key] = slider.valueAsNumber > 0
        if (key === 'music') {
          music.volume()
          if (data.music) music.play()
          else music.pause()
        }
        slider.style.setProperty('--volume', slider.value + '%')
        $(key + 'Percent').textContent = slider.value + '%'
        audioLabels()
      }
      slider.onchange = () => {
        save()
        if (key === 'sound') chime(680)
      }
    }
  }
  function resetAudio() {
    data.music = data.sound = true
    data.musicVolume = volumeDefaults.music
    data.soundVolume = volumeDefaults.sound
    music.volume()
    music.play()
    syncSliders()
    audioLabels()
    save()
    chime(680)
  }
  function setupAudio() {
    for (const [key, level] of Object.entries(volumeDefaults)) {
      const value = data[key + 'Volume']
      if (!Number.isInteger(value) || value < 0 || value > 100) data[key + 'Volume'] = level
    }
    data.music ??= true
    if (!Number.isInteger(data.track) || !songs[data.track]) data.track = 0
    $('music').onclick = () => toggleAudio('music')
    $('sound').onclick = () => toggleAudio('sound')
    function unlock(e) {
      if (e.target.closest('#music,#sound,[data-cmd="music"],[data-cmd="sound"],[data-cmd="track"]'))
        return
      music.play()
    }
    document.addEventListener('pointerup', unlock, true)
    document.addEventListener('keydown', unlock, true)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) music.pause()
      else music.resume()
    })
    window.addEventListener('pagehide', music.pause)
    window.addEventListener('pageshow', music.resume)
  }

  return {
    cues,
    setupAudio,
    accompany,
    settings,
    changeSong: music.next,
    toggleAudio,
    resetAudio,
    chime,
    audioLabels,
  }
}
