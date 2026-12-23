import { itemMesh, modelPalette } from './models.js'
import { puppy } from './restoration.js'

export function decorateHouse(m, { wins, outfit, party, lit, ornaments, furniture }) {
  const { egg: E, rod: R, disc: D } = m
  const white = '#ffefc9'
  for (const {
    name,
    position: { u, v, z },
    variant,
  } of ornaments) {
    if (name === 'Pip') puppy(m, u, v, z)
    else m.add(itemMesh(name, variant), u, v, z, -0.75, 62)
  }
  if (wins >= 15) {
    R(22, 303, 263, 22, 466, 263, 8, '#a95536')
    m.add(itemMesh('Shirts', [0, 1, 5][outfit]), 48, 385, 192, Math.PI / 2, 80, -Math.PI / 2)
  }
  if (wins >= 2 || party) {
    const n = party || wins >= 50 ? 13 : 6
    let prev
    for (let i = -n; i <= n; i++) {
      const u = Math.max(i * 93, 0) + 35,
        v = Math.max(-i * 93, 0) + 35,
        z = 296 + 50 * Math.cos(i * 0.9)
      if (prev) R(...prev, u, v, z, 4, '#65383d')
      prev = [u, v, z]
      const r = party || wins >= 50 ? 26 : 15
      E(u, v, z - r, r, r, r * 1.2, modelPalette[(i + n) % 8])
      E(u + 4, v + 9, z - r * 0.36, 5, 5, 6, white)
    }
  }
  if (party) {
    const { u, v } = furniture.find((b) => b.id === 'coffee')
    D(u, v, 124, 145, 26, white, 145, 48)
    m.add(itemMesh('Cakes', 0), u, v, 137, -0.75, 127)
    R(u, v, 221, u, v, 342, 13, '#43bda7')
    if (lit) {
      E(u, v, 369, 19, 19, 32, '#ffad18')
      E(u + 10, v + 10, 366, 10, 10, 17, '#ffff94')
    }
  }
}
