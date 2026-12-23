// The canvas spans the entire room. Only frameWidth is on screen at once.
// Keeping the original projection scale makes a swipe reveal new objects
// without making any of the tap targets smaller.
export const roomPixelDensity = 0.25
export const roomWidth = 2400
export function roomCamera(type, w, h, top = 0, bottom = h) {
  const space = Math.max(1, bottom - top)
  // Keep the entire depth of the decorated floor accessible on every phone.
  const scale =
    type === 'house'
      ? space / 1440
      : Math.min(w / 1040, space / 1200, Math.sqrt((w * space) / (1040 * 1460)))
  const frameWidth = w / scale
  const width = Math.max(roomWidth, frameWidth + Math.min(1360, frameWidth * 0.85))
  const height = h / scale
  const area = {
    width: Math.min(4200, Math.round(width)),
    height: Math.min(1900, Math.round(space / scale)),
  }
  const left = 720 - width / 2,
    upper = area.height / 2 - 60 - (top + bottom) / 2 / scale
  return {
    left,
    upper,
    width,
    frameWidth,
    height,
    scale,
    area,
    box: [left, upper, width, height].join(' '),
  }
}
