// The hosted bundle lives beside its assets. Desktop builds embed them.
const script = document.currentScript
const embedded = JSON.parse(document.getElementById('media')?.textContent ?? '{}')
export function asset(name) {
  return embedded[name] ?? new URL(name, script.src).href
}
