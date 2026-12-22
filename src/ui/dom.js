export const $ = (id) => document.getElementById(id)
let messageTimer
export function say(text, ms = 2600) {
  clearTimeout(messageTimer)
  $('message').textContent = text
  if (ms) messageTimer = setTimeout(() => ($('message').textContent = ''), ms)
}
export const action = (text, cmd, secondary = false) =>
  '<button data-cmd="' +
  cmd +
  '" class="action ' +
  (secondary ? 'secondary' : '') +
  '">' +
  text +
  '</button>'
