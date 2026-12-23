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
export function createDialogs(game, board, { save, capacity, cancelGesture }) {
  const { data } = game
  const finale = createFinale(game, board)
  const audio = createAudio(data, save, panel)
  const installation = setupInstall(game, board, { pause, panel, closePanel })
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
    panel(
      'full',
      'Tray full',
      '<p>Undo a move and find a matching item to make space.</p>' +
        action('Undo last move', 'undo') +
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
      $('panel').append(piece)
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
    finale.play(() => showWin(unlocked))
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
  function showWin(unlocked = false) {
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
          game.run.level < levels ? 'Next level' : 'Play again',
          game.run.level < levels ? 'next' : 'restart',
        ) +
        '<div class="line">' +
        action('Replay', 'restart', true) +
        action('Levels', 'levels', true) +
        '</div>',
      '',
    )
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
      '<p>Swipe sideways or use the arrows to search both ends of the room.</p><p>Take the top item first. Tap a buried item to see what covers it. Tap to collect or hold and drag to its goal or the tray.</p><p>Finish either goal to bring up Next. Stored items then count automatically. Leave one slot free. Earn more after levels 2 and 4.</p><p>Save starred items for last. Poppy needs one or two for the party.</p><p>From level 3, choose Move Aside and tap a cover to park it once per room. Undo reverses it. The bulb suggests a move.</p><p>Pinch or scroll to zoom, then swipe to pan.</p><p>' +
        ratingIcons(1) +
        ' Finish · ' +
        ratingIcons(2) +
        ' Within 7 min<br>' +
        ratingIcons(3) +
        ' Within 5 min</p>' +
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
      pause,
      help,
      story: readStory,
      chapter: () => levelList(page),
      install: installation.install,
      prompt: installation.prompt,
      levels: () => levelList(Math.floor((game.run.level - 1) / roomsPerChapter)),
      more: () => levelList(page + 1),
      prev: () => levelList(page - 1),
      won: showWin,
    },
  }
}
