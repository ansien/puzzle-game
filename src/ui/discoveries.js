import { names } from '../game/collectibles.js'
import { catalog, chapterNames, roomsPerChapter, levels } from '../game/catalog.js'
import { recipes, special, treasure } from '../game/keepsakes.js'
import { art, renderPreviews } from '../render/previews.js'
import { $, action } from './dom.js'
import { ico, repeat } from './icons.js'
import { sparkle } from './motion.js'

function picture(name, v = 0) {
  return art({ k: names.indexOf(name), v })
}
function pick(index, label, content, style = '') {
  return (
    '<button class="' +
    style +
    '" data-cmd="pick" data-pick="' +
    index +
    '" aria-label="' +
    label +
    '">' +
    content +
    '</button>'
  )
}
function mix(items) {
  const pool = items.slice()
  return items.map(() => pool.splice(Math.floor(Math.random() * pool.length), 1)[0])
}

export function discoveries(game, board, { panel, save, audio }) {
  const { data } = game
  let page, back, choose
  function screen(title, body, fn) {
    choose = fn
    panel('secret', title, body, back)
    renderPreviews($('panel'))
  }
  function album(n) {
    page = n
    const entries = repeat(roomsPerChapter, (i) => {
      const level = n * roomsPerChapter + i + 1
      const found = data.found.includes(level)
      const t = treasure(level)
      return (
        '<div class="' +
        (found ? 'kept' : 'unknown') +
        '">' +
        art(t, found ? t.label : 'Mystery') +
        '<span>' +
        (found ? t.label : 'Room ' + level) +
        '</span></div>'
      )
    })
    panel(
      'album',
      'Discovery album',
      '<p>' +
        data.found.length +
        ' / ' +
        levels +
        ' · ' +
        chapterNames[n] +
        '</p><div class="album">' +
        entries +
        '</div><div class="line">' +
        (n ? action('Previous', 'older', true) : '') +
        (n < chapterNames.length - 1 ? action('Next', 'newer', true) : '') +
        '</div>' +
        action('Visit home', 'home'),
      game.run.pieces.length ? 'pause' : 'won',
    )
    renderPreviews($('panel'))
  }
  function claim() {
    const { level } = game.run
    if (!data.found.includes(level)) data.found.push(level)
    save()
    board.showSecret()
    const t = treasure(level)
    audio.cues.star(2)
    screen(
      t.label,
      '<div class="prize">' +
        art(t, t.label) +
        '</div><p>Added to your album and your home collection!</p>' +
        action(game.run.pieces.length ? 'Keep tidying' : 'Back to results', back) +
        action('See album', 'album', true),
    )
    sparkle(document.querySelector('.prize'))
  }
  // Each fifth room combines the chapter activity with a three-step order.
  function order() {
    const event = special(game.run.level)
    if (!event) return claim()
    const [title, ...steps] = event
    const choices = mix(steps)
    let step = 0
    function show() {
      screen(
        title,
        '<p>Step ' +
          (step + 1) +
          ' of 3 · Find ' +
          steps[step].toLowerCase() +
          '</p><div class="playrow">' +
          choices
            .map((name, i) => pick(i, name, picture(name), steps.indexOf(name) < step ? 'used' : ''))
            .join('') +
          '</div>',
        (i) => {
          if (choices[i] !== steps[step]) return
          audio.cues.star(step)
          if (++step === steps.length) claim()
          else show()
        },
      )
    }
    show()
  }
  function investigate() {
    const { room, level, chapter } = game.run
    back = game.run.pieces.length ? 'resume' : 'won'
    const target = Math.floor(Math.random() * 3)
    const event = special(level)
    const heading = event ? 'Party task · ' + event[0] : catalog[room].title
    function play(text, body, fn) {
      screen(
        heading,
        '<p>' +
          text +
          '</p>' +
          body +
          '<small>Room ' +
          level +
          ' · ' +
          (event ? 'Bonus event' : 'Hidden treasure') +
          '</small>',
        fn,
      )
    }
    if (chapter === 0) {
      const pillow = ['bedroom', 'lounge', 'loft', 'fort'].includes(catalog[room].layout)
      const opened = new Set()
      function search() {
        play(
          pillow ? 'Lift the pillows. Find the little key!' : 'Which drawer hides a key?',
          '<div class="playrow">' +
            repeat(3, (i) =>
              pick(
                i,
                opened.has(i) && i === target
                  ? 'Take key'
                  : (pillow ? 'Lift pillow ' : 'Open drawer ') + (i + 1),
                opened.has(i)
                  ? i === target
                    ? picture('Keys')
                    : ico('emptyStar')
                  : pillow
                    ? picture('Pillows', i)
                    : '<span class="drawer"></span>',
                opened.has(i) ? 'open' : '',
              ),
            ) +
            '</div>',
          (i) => {
            if (opened.has(target) && i === target) return order()
            opened.add(i)
            audio.chime(i === target ? 790 : 315)
            search()
            if (opened.has(target)) $('panel').querySelector('p').textContent = 'Take the key!'
          },
        )
      }
      search()
    } else if (chapter === 1) {
      let step = 0
      const layers = ['Bows', 'Rolls', 'Gifts']
      const tools = ['Scissors', 'Ropes', 'Keys']
      const choices = mix(tools)
      function unwrap() {
        play(
          [
            'Snip the ribbon with scissors.',
            'Pull the rope to peel the wrapping.',
            'Unlock the box with the key.',
          ][step],
          '<div class="prize">' +
            picture(layers[step], room % 8) +
            '</div><div class="playrow">' +
            choices.map((name, i) => pick(i, name, picture(name))).join('') +
            '</div>',
          (i) => {
            if (choices[i] !== tools[step]) return
            audio.cues.star(step)
            if (++step === 3) order()
            else unwrap()
          },
        )
      }
      unwrap()
    } else if (chapter === 2) {
      const [title, ...pair] = recipes[room % roomsPerChapter]
      const extras = catalog[room].items.map((k) => names[k]).filter((n) => !pair.includes(n))
      const pieces = mix([...pair, ...extras.slice(0, 4)])
      const selected = new Set()
      function craft() {
        play(
          title + '! Combine ' + pair.join(' + ').toLowerCase() + '.',
          '<div class="playrow craft">' +
            pieces.map((n, i) => pick(i, n, picture(n), selected.has(n) ? 'picked' : '')).join('') +
            '</div>',
          (i) => {
            const name = pieces[i]
            if (!pair.includes(name)) return
            selected.add(name)
            audio.cues.star(selected.size)
            if (selected.size === 2) order()
            else craft()
          },
        )
      }
      craft()
    } else if (chapter === 3) {
      const friend = ['Butterflies', 'Birds', 'Fish'][room % 3]
      play(
        'Catch the little traveler to find a digging spot.',
        '<div class="meadow">' + pick(0, friend, picture(friend), 'traveler') + '</div>',
        () => {
          audio.chime(710)
          play(
            'Dig where the traveler landed.',
            '<div class="playrow">' +
              repeat(3, (i) =>
                pick(
                  i,
                  i === target ? 'Dig underneath' : 'Dig here',
                  i === target ? picture(friend) : picture('Leaves'),
                  'earth',
                ),
              ) +
              '</div>',
            (i) => {
              if (i === target) order()
            },
          )
        },
      )
    } else {
      const key = Math.floor(Math.random() * 9)
      const lit = new Set()
      function shine() {
        play(
          lit.has(key)
            ? 'Tap the glowing key to open the secret compartment.'
            : 'Shine your torch on the night sky. Find a key!',
          '<div class="playrow nightgrid">' +
            repeat(9, (i) =>
              pick(
                i,
                lit.has(i) ? (i === key ? 'Take key' : 'Star') : 'Light tile ' + (i + 1),
                lit.has(i) ? (i === key ? picture('Keys') : ico('star')) : ico('twinkle'),
                lit.has(i) ? 'lit' : '',
              ),
            ) +
            '</div>',
          (i) => {
            if (i === key && lit.has(key)) return order()
            for (let j = 0; j < 9; j++)
              if (Math.abs((i % 3) - (j % 3)) + Math.abs(Math.floor(i / 3) - Math.floor(j / 3)) <= 1)
                lit.add(j)
            audio.chime(490 + lit.size * 30)
            shine()
          },
        )
      }
      shine()
    }
  }
  $('secret').onclick = investigate
  $('secret').onfocus = () => board.reveal($('secret'))
  return {
    investigate,
    pick: (button) => choose?.(+button.dataset.pick),
    album: () => album(game.run.chapter),
    older: () => album(page - 1),
    newer: () => album(page + 1),
  }
}
