import { papers, renderHouse } from '../render/house.js'
import { art, renderPreviews } from '../render/previews.js'
import { collection, decor, placeGift } from '../game/keepsakes.js'
import { levels } from '../game/catalog.js'
import { $, action } from './dom.js'
import { sparkle } from './motion.js'

export function homeControls(game, { panel, save, audio, celebrate }) {
  const { data } = game,
    { house } = data
  let slot = 0,
    page = 0
  const perPage = 8
  const back = () => (game.run.pieces.length ? 'pause' : 'won')
  const stage = '<div class="dollhouse"><canvas id="house"></canvas></div>'
  function picture(party = false, lit = false) {
    const spots = renderHouse($('house'), data, party, lit)
    if (party) return
    spots.forEach(([x, y], i) => {
      const marker = document.createElement('button')
      marker.className = 'spot'
      marker.setAttribute('aria-pressed', String(i === slot))
      marker.setAttribute('aria-label', 'Decorate spot ' + (i + 1))
      marker.textContent = i + 1
      marker.dataset.cmd = 'spot'
      marker.dataset.index = i
      marker.style.left = x + '%'
      marker.style.top = y + '%'
      $('house').parentElement.append(marker)
    })
  }
  function home() {
    const items = collection(data)
      .reverse()
      .sort(
        (a, b) =>
          Number(Math.floor(b / 4) === game.run.level) - Number(Math.floor(a / 4) === game.run.level),
      )
    const gifts = items.slice(page * perPage, (page + 1) * perPage)
    const wins = Object.keys(data.best).length
    const buttons = gifts
      .map((id) => {
        const t = decor(id)
        return (
          '<button data-cmd="place" data-index="' +
          id +
          '" aria-label="Place ' +
          t.label +
          '" aria-pressed="' +
          (house.slots[slot] === id) +
          '">' +
          art(t, t.label) +
          '</button>'
        )
      })
      .join('')
    panel(
      'home',
      'Pip & Poppy’s house',
      stage +
        (items.length
          ? '<p>Pick a spot, then a treasure.</p><div class="cabinet">' +
            buttons +
            '</div><div class="line">' +
            (page ? action('Prev', 'prevGifts', true) : '') +
            (house.slots[slot] ? action('Pack up', 'pack', true) : '') +
            (items.length > (page + 1) * perPage ? action('More', 'nextGifts', true) : '') +
            '</div>'
          : '<p>Finish a room or find a secret to bring something home.</p>') +
        '<div class="line">' +
        action('Walls · ' + papers[house.wall], 'paper', true) +
        (wins >= 15 ? action('Party shirt', 'shirt', true) : '') +
        '</div>' +
        (data.best[levels] ? action('Throw the party', 'party') : '') +
        '<div class="line">' +
        action('Album', 'album', true) +
        action('Done', back()) +
        '</div>',
      back(),
    )
    picture()
    renderPreviews($('panel'))
  }
  function place(id) {
    placeGift(house, id, slot)
    save()
    home()
    audio.chime(520 + slot * 64)
    sparkle($('panel').querySelector('.spot[aria-pressed=true]'))
  }
  function party(lit = true) {
    panel(
      'party',
      lit ? 'Surprise, Pip!' : 'Happy birthday!',
      stage +
        (lit
          ? '<p>All your treasures are ready. Make a wish!</p>' + action('Blow out the candle', 'wish')
          : '<p>Pip and his duck spin together. You made a party to remember!</p>' +
            action('Visit home', 'home')) +
        action('Back', back(), true),
      back(),
    )
    picture(true, lit)
    if (!lit) {
      celebrate()
      audio.cues.star(2)
    }
  }
  return {
    home: () => {
      slot = Math.max(0, house.slots.indexOf(null))
      page = 0
      home()
    },
    spot: (b) => {
      slot = +b.dataset.index
      home()
    },
    place: (b) => place(+b.dataset.index),
    pack: () => place(null),
    nextGifts: () => {
      page++
      home()
    },
    prevGifts: () => {
      page--
      home()
    },
    paper: () => {
      house.wall = (house.wall + 1) % papers.length
      save()
      home()
    },
    shirt: () => {
      house.outfit = (house.outfit + 1) % 3
      save()
      home()
    },
    party: () => party(),
    wish: () => party(false),
  }
}
