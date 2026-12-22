import { asset } from './assets.js'
import { $, action } from './dom.js'
import { ico } from './icons.js'
export function setupInstall(game, board, { pause, panel, closePanel }) {
  let installer
  // Allow the browser's install banner alongside the in-game shortcuts.
  window.addEventListener('beforeinstallprompt', (e) => {
    installer = e
    e.userChoice?.then(() => {
      if (installer === e) installer = null
    })
  })
  let installed = navigator.standalone || matchMedia('(display-mode: standalone)').matches
  const installButton = $('installGame')
  installButton.insertAdjacentHTML('afterbegin', ico('install'))
  installButton.onclick = install
  installButton.hidden = installed
  window.addEventListener('appinstalled', () => {
    installer = null
    installed = true
    installButton.hidden = true
    board.setInstalled(true)
    board.layout()
    if (game.modal === 'pause') pause()
    if (game.modal === 'install') closePanel()
  })
  function install() {
    const back = game.modal === 'pause' ? 'pause' : 'resume'
    panel(
      'install',
      'Install Pocket Tidy',
      (installer ? action('Install on this device', 'prompt') : '') +
        '<div class="guide"><strong>iPhone &amp; iPad · Safari</strong>' +
        '<ol>' +
        '<li>Tap <b>Share</b> (the box with an up arrow).<img width="186" src="' +
        asset('install-share.png') +
        '" alt="Share is the leftmost toolbar icon."></li>' +
        '<li><img width="74" src="' +
        asset('install-more.png') +
        '" alt="Down arrow labeled View More.">Tap <b>View More</b> if the actions are hidden.</li>' +
        '<li>Choose <b>Add to Home Screen</b>.<img src="' +
        asset('install-home.png') +
        '" alt="Add to Home Screen has a plus in a square."></li>' +
        '<li>Turn on <b>Open as Web App</b> if shown, then tap <b>Add</b>.<img src="' +
        asset('install-add.png') +
        '" alt="The switch is on and Add is at the top right."></li>' +
        '</ol><details><summary>' +
        ico('chevron') +
        'Android &amp; desktop</summary>Choose Install app or Add to Home screen in your browser menu if available.</details>' +
        '<p>Open the game from its new icon once while online to play offline.</p></div>' +
        action(back === 'pause' ? 'Back' : 'Got it', back),
      back,
    )
    $('panel').scrollTop = 0
  }

  board.setInstalled(installed)
  return {
    install,
    get installed() {
      return installed
    },
    prompt() {
      installer?.prompt()
      installer = null
      closePanel()
    },
  }
}
