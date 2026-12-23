import { $, action } from './dom.js'
import { ico, palette, repeat } from './icons.js'
import { catalog, titles, levels, roomsPerChapter, chapterNames } from '../game/catalog.js'
import { names } from '../game/collectibles.js'
import { story, storyTitle, itemLabel } from '../game/story.js'
import { art, renderPreviews } from '../render/previews.js'
import { rating, timeText } from '../game/rules.js'
import { setupInstall } from './install.js'
import { createFinale } from './finale.js'
import { reduced } from './motion.js'
import { createAudio } from './audio.js'
import { discoveries } from './discoveries.js'
import { homeControls } from './home.js'
import { homeFurniture } from '../game/rooms.js'
import { furnitureImage } from './furniture.js'
import { special, unlockedSecret, gift } from '../game/keepsakes.js'
function ratingIcons(count, total = count) {
  return (
    '<b class="stars" role="img" aria-label="' +
    count +
    ' of 3 stars">' +
    ('<span>' + ico('star') + '</span>').repeat(count) +
    ico('emptyStar').repeat(total - count) +
    '</b>'
  )
}
const pageCount = Math.ceil(levels / roomsPerChapter)
export function createDialogs(
  game,
  board,
  { save, capacity, cancelGesture, recoverable, resetFeedback },
) {
  const { data } = game
  const finale = createFinale(game, board)
  const audio = createAudio(data, save, panel)
  const installation = setupInstall(game, board, { pause, panel, closePanel })
  const controls = { panel, save, audio, celebrate }
  const extras = {
    ...discoveries(game, board, controls),
    ...homeControls(game, board, {
      ...controls,
      closePanel,
      resetFeedback,
      back: () => (game.run.pieces.length ? pause() : showWin()),
      album: () => extras.album(),
    }),
  }
  function bonus() {
    const level = game.run.level
    if (data.found.includes(level) || !unlockedSecret(game.run)) return ''
    return action(special(level)?.[0] ?? 'Investigate the sparkle', 'investigate', true)
  }
  function panel(id, title, content, escape = 'resume') {
    cancelGesture()
    game.modal = id
    game.tick = performance.now()
    $('panel').innerHTML =
      (escape
        ? '<button class="close" aria-label="Close" data-cmd="' +
          escape +
          '">' +
          ico('close') +
          '</button>'
        : '') +
      '<small>Pocket Tidy</small><h1 id="heading">' +
      title +
      '</h1>' +
      content
    if (!$('panel').open) $('panel').showModal()
    $('panel').scrollTop = 0
  }
  function closePanel() {
    game.modal = ''
    $('panel').close()
    game.tick = performance.now()
  }
  function pause() {
    panel(
      'pause',
      titles[game.run.room],
      '<p>Level ' +
        game.run.level +
        ' · ' +
        timeText(game.run.time) +
        ' · ' +
        game.run.pieces.length +
        ' left</p>' +
        (game.run.ending != null && !game.run.goals.includes(game.run.ending)
          ? '<p>Save the starred ' +
            itemLabel(game.run, game.run.ending).toLowerCase() +
            ' for last.</p>'
          : '') +
        action('Resume', 'resume') +
        bonus() +
        '<div class="line">' +
        action('Home', 'home', true) +
        action('Album', 'album', true) +
        '</div>' +
        action('Settings', 'settings', true) +
        '<div class="line">' +
        action('Levels', 'levels', true) +
        action('New layout', 'restart', true) +
        '</div>' +
        action('How to play', 'help', true) +
        (installation.installed ? '' : action('Install', 'install')),
    )
    audio.audioLabels()
  }
  function full() {
    const steps = recoverable()
    panel(
      'full',
      'Tray full',
      '<p>Undo a move and find a matching item to make space.</p>' +
        (steps > 1 ? action('Undo ' + steps + ' moves to safety', 'recover') : '') +
        action('Undo last move', 'undo', steps > 1) +
        action('Try a new layout', 'restart', true),
      '',
    )
  }
  function celebrate() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const bounds = $('game').getBoundingClientRect()
    for (let i = 0; i < 32; i++) {
      const piece = document.createElement('i')
      piece.style.cssText =
        'position:fixed;pointer-events:none;left:' +
        (bounds.left + Math.random() * bounds.width) +
        'px;top:-18px;width:10px;height:16px;background:' +
        palette[i % 8]
      $(game.home ? 'homeHud' : 'panel').append(piece)
      piece.animate(
        [{ transform: 'rotate(0)' }, { transform: 'translate(40px,110vh) rotate(680deg)' }],
        { duration: 1200 + Math.random() * 800, delay: Math.random() * 280 },
      ).onfinish = () => piece.remove()
    }
  }
  function win() {
    const old = data.best[game.run.level],
      before = capacity()
    data.best[game.run.level] = Math.min(old ?? Infinity, Math.max(0.01, game.run.time))
    save()
    const unlocked = before < capacity()
    const reward = !old && homeFurniture.find((item) => item.wins === Object.keys(data.best).length)
    finale.play(() => showWin(unlocked, reward))
  }
  function storyCard(room) {
    const level = room + 1
    const { item, single, text } = story[room]
    const k = item ? names.indexOf(item) : catalog[room].items[0]
    return (
      '<div class="story">' +
      art({ k, v: Math.floor(room / roomsPerChapter) % 8 }, single) +
      '<div><small>' +
      storyTitle +
      ' · ' +
      level +
      ' / ' +
      levels +
      '</small>' +
      text +
      '</div></div>'
    )
  }
  function showWin(unlocked = false, reward) {
    const stars = rating(game.run.time)
    panel(
      'won',
      'All tidy!',
      '<div class="score">' +
        ratingIcons(stars, 3) +
        '</div><p>' +
        titles[game.run.room] +
        ' · ' +
        timeText(game.run.time) +
        '<br>Best ' +
        timeText(data.best[game.run.level]) +
        '</p>' +
        storyCard(game.run.room) +
        (unlocked ? '<p>You earned an extra tray slot!</p>' : '') +
        action(
          game.run.level < levels ? 'Next level' : 'Throw Pip’s party',
          game.run.level < levels ? 'next' : 'party',
        ) +
        (reward
          ? action('<span class="rewards">New · ' + reward.label + ' ›</span>', 'furnish', true)
          : '') +
        action(
          '<span class="rewards">Decorate home' +
            repeat(3, (i) => art(gift(game.run.level, i))) +
            '</span>',
          'home',
          true,
        ) +
        bonus() +
        '<div class="line">' +
        action('Replay', 'restart', true) +
        action('Levels', 'levels', true) +
        '</div>',
      '',
    )
    if (reward) {
      const place = $('panel').querySelector('[data-cmd="furnish"]')
      place.dataset.reward = reward.key
      place.querySelector('.rewards').prepend(furnitureImage(reward, data.house))
    }
    renderPreviews($('panel'))
    celebrate()
    $('panel')
      .querySelectorAll('.stars span')
      .forEach((el, i) => {
        if (!reduced())
          el.animate(
            [
              { transform: 'scale(.2) rotate(-18deg)', opacity: 0 },
              { transform: 'scale(1.25)', opacity: 1, offset: 0.7 },
              { transform: 'none' },
            ],
            { duration: 270, delay: 180 * i, fill: 'backwards' },
          )
        setTimeout(() => {
          if (el.isConnected && game.modal === 'won') audio.cues.star(i)
        }, 180 * i)
      })
  }
  let page = 0,
    fromWin = false
  function levelList(n) {
    if (game.modal !== 'levels' && game.modal !== 'story') fromWin = game.modal === 'won'
    page = Math.max(0, Math.min(pageCount - 1, n))
    panel(
      'levels',
      'Choose a level',
      '<div class="grid">' +
        repeat(Math.min(roomsPerChapter, levels - page * roomsPerChapter), (i) => {
          const l = page * roomsPerChapter + i + 1,
            b = data.best[l]
          return (
            '<button data-cmd="go' +
            l +
            '" ' +
            (l > 1 && !data.best[l - 1] ? 'disabled' : '') +
            ' class="' +
            (l === game.run.level ? 'current' : '') +
            '">' +
            l +
            '<strong>' +
            titles[l - 1] +
            '</strong><span>' +
            (b
              ? ratingIcons(rating(b)) + ' ' + timeText(b)
              : l === 1 || data.best[l - 1]
                ? 'Play'
                : 'Locked') +
            '</span></button>'
          )
        }) +
        '</div><p>' +
        (chapterNames[page] ?? 'Rooms') +
        ' · ' +
        (page + 1) +
        ' / ' +
        pageCount +
        '</p><div class="line">' +
        (page ? action('Previous', 'prev', true) : '') +
        (page < pageCount - 1 ? action('Next', 'more', true) : '') +
        '</div>' +
        action('Read the story', 'story', true),
      fromWin ? 'won' : 'resume',
    )
  }
  function readStory() {
    const first = page * roomsPerChapter
    const entries = repeat(roomsPerChapter, (i) =>
      data.best[first + i + 1] ? storyCard(first + i) : '',
    )
    panel(
      'story',
      storyTitle,
      '<p>' +
        chapterNames[page] +
        '</p>' +
        (entries || '<p>Help Poppy plan a surprise party for Pip! Finish a room to read a page.</p>') +
        action('Back to levels', 'chapter'),
      'chapter',
    )
    renderPreviews($('panel'))
    $('panel').scrollTop = 0
  }
  function help() {
    panel(
      'help',
      'How to play',
      '<ul class="tips">' +
        '<li>' +
        ico('left') +
        'Swipe to explore the room.</li>' +
        '<li>' +
        ico('check') +
        'Tap to match either goal.</li>' +
        '<li>' +
        ico('undo') +
        'Tray full? Undo a move.</li>' +
        '<li>' +
        ico('star') +
        'Save starred items for last.</li>' +
        '<li>' +
        ico('vacuum') +
        'Match seven in a row to sweep. The last 12 get free sweeps.</li>' +
        '<li>' +
        ico('twinkle') +
        'Watch for a sparkle halfway through. Find a treasure for your house.</li>' +
        '<li>' +
        ico('check') +
        'Store all of Next for a chain reaction.</li>' +
        '</ul>' +
        action('Got it', 'resume'),
      'pause',
    )
  }

  return {
    audio,
    finale,
    panel,
    closePanel,
    pause,
    full,
    win,
    commands: {
      ...extras,
      pause,
      help,
      story: readStory,
      chapter: () => levelList(page),
      install: installation.install,
      prompt: installation.prompt,
      levels: () => levelList(Math.floor((game.run.level - 1) / roomsPerChapter)),
      more: () => levelList(page + 1),
      prev: () => levelList(page - 1),
      won: () => showWin(),
    },
  }
}
