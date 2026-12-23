import { roundItems } from './physics.js'
import { names } from './collectibles.js'
import { flatItems, smallItems, height } from './placement.js'

// Minimum peak occupancy on a normal solve.
export function difficulty(level) {
  const [end, fraction, depth, min, max] = [
    [1, 0.36, 2, 1, 1],
    [2, 0.43, 2, 1, 1],
    [4, 0.51, 2, 2, 2],
    [6, 0.61, 3, 2, 3],
    [12, 0.7, 3, 3, 4],
    [24, 0.74, 4, 3, 5],
    [36, 0.78, 4, 4, 5],
    [48, 0.81, 5, 4, 6],
    [60, 0.84, 5, 5, 6],
  ].find(([last]) => level <= last)
  return { fraction, depth, peak: max - ((end - level) % (max - min + 1)) }
}

// Each item has at most one direct cover. A wide cover may have two items
// beneath it. Never infer these relationships from camera-space intersections.
export function buildPiles(run, order, shuffle, random, simple) {
  const { depth, peak, fraction } = difficulty(run.level)
  const pools = order.map((k) => shuffle(run.pieces.filter((p) => p.k === k)))
  const target = Math.round(run.pieces.length * fraction)
  let stacked = 0
  function pile(bottom, above, sibling, required = false) {
    if (required) bottom.required = true
    const stack = [bottom, ...above]
    for (const [i, p] of stack.entries()) {
      p.pile = bottom.id
      p.layer = i
      if (stack[i + 1]) p.cover = stack[i + 1].id
    }
    if (sibling) {
      Object.assign(sibling, { pile: bottom.id, layer: 0, cover: above[0].id })
      stacked++
    }
    stacked += stack.length
  }
  // Reserve the first variant for the display cabinet, or an easy first tap.
  const display = pools[0].findIndex((p) => p.v === run.room % 8)
  pools[0].splice(Math.max(display, 0), 1)
  pools[1].shift()
  // Reserve later puzzles before the opening can consume their covers.
  // With two slots available, one route through the late puzzle parks
  // the entire upcoming pair. The other route saves part of the next set.
  const late = order.length - 5
  const middle = Math.floor(order.length * 0.4)
  const waves = order.length < 9 ? [] : order.length < 14 ? [late] : [late, middle]
  for (const i of waves) {
    const chain = i === late && peak >= 2
    for (const offset of [0, 1]) {
      const base = pools[i + offset]
      const covers = pools[i + 2 + (chain ? offset : 0)]
      pile(base.pop(), [covers.pop()], undefined, !simple)
      if (chain) pile(base.pop(), [covers.pop()], undefined, !simple)
    }
  }
  for (let i = 0; i + 3 < order.length; i += 2) {
    if (i && (i + 3 >= late || waves.some((w) => i <= w + 2 && i + 3 >= w))) continue
    const cost =
      i === 0
        ? peak
        : Math.min(
            peak,
            1 + Math.floor(random() * peak),
            pools[i].length,
            pools[i + 1].length,
            pools[i + 2].length,
            pools[i + 3].length,
          )
    if (!cost || (i && stacked + cost * 4 + 2 > target)) break
    const covers = shuffle([...pools[i + 2].splice(0, cost), ...pools[i + 3].splice(0, cost)])
    for (const base of [pools[i], pools[i + 1]]) {
      let left = cost
      while (left) {
        const tall = height(base.at(-1)) > 1 || height(covers[0]) > 1
        const layers = Math.min(left, tall || (simple && !i) ? 1 : depth - 1)
        const n = Math.max(Math.ceil(left / base.length), 1 + Math.floor(random() * layers))
        const above = covers.splice(0, n).sort((a, b) => height(a) - height(b))
        const share =
          !simple &&
          base.length > left + 1 &&
          !tall &&
          !smallItems.has(names[above[0].k]) &&
          (stacked === 0 || random() < 0.2)
        pile(base.pop(), above, share ? base.pop() : null, i === 0)
        left -= n
      }
    }
  }
  // Extra clutter is removable in queue order. Prefer broad bases and
  // keep bulky pieces loose where possible.
  const rank = new Map(order.map((k, i) => [k, i]))
  const pool = shuffle(pools.flat())
  const weight = (p) =>
    roundItems.has(names[p.k])
      ? -1
      : flatItems.has(names[p.k])
        ? 3
        : height(p) < 0.88
          ? 2
          : height(p) < 1.2
            ? 1
            : 0
  pool.sort((a, b) => weight(a) - weight(b))
  while (target - stacked >= 2 && pool.length >= 2) {
    const limit = weight(pool.at(-1)) < 2 ? 2 : depth
    const n = Math.min(target - stacked, pool.length, 2 + Math.floor(random() * (limit - 1)))
    const group = pool.splice(-n).sort((a, b) => rank.get(b.k) - rank.get(a.k) || weight(b) - weight(a))
    pile(group[0], group.slice(1))
  }
}

export function topOf(p, pieces) {
  while (p?.cover != null) p = pieces.find((q) => q.id === p.cover)
  return p
}

export function uncover(pieces, id) {
  for (const p of pieces) if (p.cover === id) delete p.cover
}
