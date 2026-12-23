import { meshBuilder } from './mesh.js'
import { itemMesh, modelPalette } from './models.js'
import { puppy } from './restoration.js'
import { roomRenderer } from './software.js'
import { names } from '../game/collectibles.js'
import { decor } from '../game/keepsakes.js'

const spots = [
  [115, 435, 146],
  [435, 115, 146],
  [180, 710, 94],
  [710, 180, 94],
  [590, 590, 96],
]
export const papers = ['Honey', 'Lagoon', 'Rose', 'Midnight']
const colors = ['#ffe19d', '#8adccd', '#ffb7c5', '#817fc4']
export function renderHouse(canvas, data, party = false, lit = false) {
  const { slots, wall, outfit } = data.house
  const wins = Object.keys(data.best).length
  const m = meshBuilder(),
    { box: B, egg: E, rod: R, disc: D } = m
  const wood = '#a95536',
    oak = '#f1a760',
    white = '#ffefc9',
    mint = '#43bda7'
  const prop = (name, x, y, z, r, v = 0) => m.add(itemMesh(name, v), x, y, z, -0.75, r)
  B(430, 430, -25, 880, 880, 50, wood, 12)
  for (let i = 0; i < 11; i++) B(430, 34 + 79 * i, 0, 876, 78, 11, i % 2 ? oak : '#e69a54', 4)
  for (const turned of [true, false]) {
    const wallUnit = meshBuilder()
    wallUnit.box(424, 0, 181, 888, 25, 368, colors[wall])
    wallUnit.box(424, 0, 370, 906, 39, 22, white, 6)
    wallUnit.box(424, 14, 30, 885, 28, 47, wood, 5)
    for (let i = 1; i <= 11; i++) {
      wallUnit.box(71 * i, 14, 210, 9, 4, 311, white)
      if (i % 2) wallUnit.box(71 * i + 34, 16, 270, 23, 6, 23, white, 2)
    }
    m.add(wallUnit.faces, 0, 0, 0, turned ? Math.PI / 2 : 0)
  }
  D(465, 465, 9, 342, 8, mint, 342, 48)
  D(465, 465, 14, 296, 4, white, 296, 48)
  D(465, 465, 17, 270, 4, '#ff8480', 270, 48)
  if (wins >= 2) {
    B(820, 16, 211, 42, 38, 306, wood, 6)
    B(16, 820, 211, 38, 42, 306, wood, 6)
    B(207, 18, 227, 196, 20, 180, white, 5)
    B(207, 30, 227, 162, 9, 151, wall === 3 ? '#494677' : '#73caf2')
    E(174, 38, 256, 26, 6, 26, '#ffdb68')
    B(208, 36, 227, 9, 10, 165, white)
    B(208, 36, 227, 165, 10, 9, white)
  }
  if (wins >= 4) prop('Plants', 90, 110, 6, 79, 1)
  if (wins >= 9) puppy(m, 384, 688, 17)
  if (wins >= 12) prop('Ducks', 710, 392, 17, 63)
  if (wins >= 15) {
    // Poppy's party clothes hang beside the window.
    R(22, 140, 270, 22, 280, 270, 8, wood)
    m.add(itemMesh('Shirts', [0, 1, 5][outfit]), 48, 210, 200, Math.PI / 2, 80, -Math.PI / 2)
  }
  if (wins >= 20) prop('Balloons', 104, 240, 8, 75, 3)
  if (wins >= 30) prop('Gifts', 240, 104, 8, 72, 5)
  if (wins >= 40) prop('Teddies', 766, 745, 6, 67, 0)
  for (const [i, [x, y, z]] of spots.entries()) {
    if (i === 4 || slots[i] || wins >= i + 1) {
      for (const u of [-1, 1])
        for (const v of [-1, 1]) B(x + u * 61, y + v * 61, z / 2, 22, 22, z, wood, 5)
      B(x, y, z - 15, 184, 184, 28, wood, 6)
      B(x, y, z - 6, 194, 194, 15, white, 5)
    }
    const id = slots[i]
    if (id) {
      const { k, v } = decor(id)
      prop(names[k], x, y, z + 2, 83, v)
    }
  }
  if (party || wins >= 50) {
    for (let i = 0; i < 13; i++) {
      const n = (i - 6) * 117
      const x = Math.max(n, 0) + 57,
        y = Math.max(-n, 0) + 57,
        z = 360 + 42 * Math.cos(n / 111)
      R(x, y, z, x, y, z - 55, 4, white)
      E(x, y, z - 57, 31, 31, 38, modelPalette[i % 8])
    }
  }
  if (party) {
    D(347, 347, 65, 136, 92, '#bf6331')
    D(347, 347, 120, 152, 22, white)
    prop('Cakes', 347, 347, 132, 103, 0)
    if (lit) {
      R(347, 347, 300, 347, 347, 404, 13, mint)
      E(347, 347, 429, 19, 19, 32, '#ffad18')
      E(357, 357, 426, 10, 10, 17, '#ffff94')
    }
  }
  const view = { left: -226, upper: -430, width: 1892, height: 1400 }
  roomRenderer(canvas, view, { preview: m.faces }, [], 0.19, 1)
  return spots.map(([x, y, z]) => [
    50 + ((x - y) * 100) / view.width,
    (((x + y) / 2 - z + 430) * 100) / view.height,
  ])
}
