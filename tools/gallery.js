import { catalog, roomsPerChapter } from '../src/game/catalog.js'
import { deal } from '../src/game/rules.js'
import { roomCamera } from '../src/render/camera.js'
import { roomRenderer } from '../src/render/software.js'
import { art, renderPreviews } from '../src/render/previews.js'
let portrait = false
function showRooms(m) {
  portrait = m
  document.querySelector('main').innerHTML = catalog
    .map(
      (s, i) =>
        '<article><canvas style="width:100%"></canvas><h2>' +
        (i + 1) +
        ' · ' +
        s.title +
        '</h2><p>' +
        s.items
          .map(
            (k) =>
              '<span title="' +
              names[k] +
              '">' +
              art({ k, v: Math.floor(i / roomsPerChapter) }) +
              '</span>',
          )
          .join('') +
        '</p></article>',
    )
    .join('')
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries)
      if (entry.isIntersecting && entry.target.isConnected) {
        const el = entry.target,
          i = +el.dataset.index
        const camera = m ? roomCamera(i, 390, 844, 140, 770) : roomCamera(i, 1440, 960, 108, 840)
        el.style.aspectRatio = camera.width + '/' + camera.height
        roomRenderer(el, camera, catalog[i], deal(i + 1, Math.random, camera.area).pieces, 0.48)
        renderPreviews(el.parentElement)
        observer.unobserve(el)
      }
  })
  document.querySelectorAll('article>canvas').forEach((el, i) => {
    el.dataset.index = i
    el.style.aspectRatio = m ? '1' : '2'
    observer.observe(el)
  })
}
document.querySelector('button').onclick = () => showRooms(!portrait)
showRooms(false)
