import { createGame } from './app.js'
import { gameRenderer } from './render/world.js'
import { say } from './ui/dom.js'
createGame(gameRenderer)
const worker = document.currentScript.dataset.worker
if (worker && 'serviceWorker' in navigator && location.protocol !== 'file:')
  navigator.serviceWorker
    .register(worker, { updateViaCache: 'none' })
    .catch(() => say('Online play only in this browser'))
