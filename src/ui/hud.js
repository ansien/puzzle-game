import { $ } from './dom.js'
import { ico, repeat } from './icons.js'
import { names } from '../game/collectibles.js'
import { itemLabel } from '../game/story.js'
import { titles } from '../game/catalog.js'
import { timeText } from '../game/rules.js'
import { art, renderPreviews } from '../render/previews.js'
export function renderHud(s, capacity, undo, hintCount) {
  $('level').innerHTML = '<small>Level ' + s.level + '</small>' + titles[s.room]
  $('timer').innerHTML = ico('timer') + timeText(s.time)

  const key = [s.room, s.totals[s.ending], ...s.goals, s.queue[0]].join(':')
  if ($('goals').dataset.key !== key) {
    $('goals').dataset.key = key
    $('goals').innerHTML = s.goals
      .map(
        (k, i) =>
          '<div id="target' +
          i +
          '" class="goal">' +
          (k === null
            ? art({ k: names.indexOf('Stars'), v: 2 }) + '<b>Sorted!</b>'
            : art({ k, v: s.chapter % 8 }, itemLabel(s, k)) +
              '<div><b class="' +
              (itemLabel(s, k).length > 9 ? 'long' : '') +
              '">' +
              itemLabel(s, k) +
              '</b><div class="progress"><i></i><span></span></div></div>') +
          '</div>',
      )
      .join('')
    if (s.queue.length) {
      const k = s.queue[0]
      $('goals').insertAdjacentHTML(
        'beforeend',
        '<div class="nextGoal" title="Next up · ' +
          names[k] +
          '">Next ×' +
          s.totals[k] +
          art({ k, v: s.chapter % 8 }) +
          '</div>',
      )
    }
    $('goals').classList.toggle('hasNext', !!s.queue.length)
    renderPreviews($('goals'))
  }
  s.goals.forEach((k, i) => {
    if (k === null) return
    const goal = $('target' + i)
    goal.querySelector('.progress i').style.width = (100 * s.counts[k]) / s.totals[k] + '%'
    goal.querySelector('span').innerHTML =
      s.counts[k] + ' / ' + s.totals[k] + (s.counts[k] === s.totals[k] ? ' ' + ico('check') : '')
  })
  const trayKey = [capacity, ...s.tray.map((p) => p && p.k + '-' + p.v)].join(':')
  if (s.queue.length) {
    const next = s.queue[0]
    const stored = s.tray.filter((p) => p?.k === next).length
    const card = $('goals').querySelector('.nextGoal')
    card.classList.toggle('primed', stored === s.totals[next])
    card.firstChild.textContent = stored
      ? 'Next ' + stored + '/' + s.totals[next]
      : 'Next ×' + s.totals[next]
  }
  if ($('slots').dataset.key !== trayKey) {
    $('slots').dataset.key = trayKey
    $('slots').innerHTML = repeat(7, (i) =>
      i >= capacity
        ? '<div class="extra" aria-label="Locked slot">' + ico('lock') + '</div>'
        : '<div id="slot' + i + '">' + (s.tray[i] ? art(s.tray[i]) : '') + '</div>',
    )
    renderPreviews($('slots'))
    if (s.tray.length === capacity - 1) $('slot' + s.tray.length).classList.add('last-space')
  }
  $('undo').style.opacity = undo.length ? '1' : '.76'
  $('hint').innerHTML = ico('hint') + '<em>' + hintCount + '</em>'
}
