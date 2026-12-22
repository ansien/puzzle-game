// Fit the space between the controls. Keep the amount of floor roughly
// constant on phones, with enough depth for the furniture on wide screens.
function roomCamera(type, w, h, top = 0, bottom = h) {
  const space = Math.max(1, bottom - top)
  const scale = Math.min(w / 1040, space / 1200, Math.sqrt((w * space) / (1040 * 1460)))
  const width = w / scale,
    height = h / scale
  const area = {
    // At the widest aspect the angled walls leave only the front corners usable.
    width: Math.min(3600, Math.round(width)),
    height: Math.min(1900, Math.round(space / scale)),
  }
  const left = 720 - width / 2,
    upper = area.height / 2 - 60 - (top + bottom) / 2 / scale
  return { left, upper, width, height, scale, area, box: [left, upper, width, height].join(' ') }
}

export { roomCamera }
