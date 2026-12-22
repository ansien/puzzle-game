import { $ } from './dom.js'
import { ico, repeat } from './icons.js'
import { names } from '../game/collectibles.js'
import { titles } from '../game/catalog.js'
import { timeText } from '../game/rules.js'
import { art, renderPreviews } from '../render/previews.js'
export function renderHud(s, capacity, undo, hintCount) {
  $('level').innerHTML = '<small>Level ' + s.level + '</small>' + titles[s.room]
  $('timer').innerHTML = ico('timer') + timeText(s.time)

  $('goals').innerHTML = s.goals
    .map(
      (k, i) =>
        '<div id="target' +
        i +
        '" class="goal">' +
        (k === null
          ? art({ k: names.indexOf('Stars'), v: 2 }) + '<b>Sorted!</b>'
          : art({ k, v: s.chapter % 8 }) +
            '<div><b class="' +
            (names[k].length > 9 ? 'long' : '') +
            '">' +
            names[k] +
            '</b><div class="progress"><i style="width:' +
            (100 * s.counts[k]) / s.totals[k] +
            '%"></i><span>' +
            s.counts[k] +
            ' / ' +
            s.totals[k] +
            '</span></div></div>') +
        '</div>',
    )
    .join('')
  $('slots').innerHTML = repeat(7, (i) =>
    i >= capacity
      ? '<div class="extra" aria-label="Locked slot">' + ico('lock') + '</div>'
      : '<div id="slot' + i + '">' + (s.tray[i] ? art(s.tray[i]) : '') + '</div>',
  )
  renderPreviews($('goals'))
  renderPreviews($('slots'))
  $('undo').style.opacity = undo.length ? '1' : '.76'
  $('hint').innerHTML = ico('hint') + '<em>' + hintCount + '</em>'
}
export function fly(s, el, target) {
  if (!target || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const b = el.getBoundingClientRect(),
    to = target.getBoundingClientRect(),
    f = document.createElement('div')
  f.className = 'fly'
  f.style.cssText =
    'width:' +
    b.width +
    'px;height:' +
    b.height +
    'px;left:' +
    b.left +
    'px;top:' +
    b.top +
    'px;rotate:' +
    el.style.getPropertyValue('--angle')
  // The moving icon uses the same art as the goal and tray.
  f.innerHTML = art(s.pieces.find((p) => p.id === +el.dataset.id))
  renderPreviews(f)
  document.body.append(f)
  let x = to.x + to.width / 2 - b.x - b.width / 2,
    y = to.y + to.height / 2 - b.y - b.height / 2
  f.animate(
    [
      { transform: 'scale(1)' },
      { transform: 'scale(1.12)', offset: 0.22 },
      { transform: 'translate(' + x + 'px,' + y + 'px) scale(.27)', opacity: 0.3 },
    ],
    { duration: 340, easing: 'ease-in-out' },
  ).onfinish = () => f.remove()
}
