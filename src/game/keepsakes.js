import { catalog, levels } from './catalog.js'
import { restoreLayout } from './furniture.js'
import { homeFurniture } from './rooms.js'
import { names, modelNames } from './collectibles.js'

const finds = [
  'Ducks Golden duck',
  'Moons Sleepy moon',
  'Remotes Magic remote',
  'Bees Queen bee',
  'Palettes Rainbow paint',
  'Stars Lucky star',
  'Pancakes Honey stack',
  'Socks Lost sock',
  'Bones Lucky bone',
  'Robots Tin friend',
  'Mirrors Magic mirror',
  'Boats Tugboat',
  'Cakes Duck cake',
  'Teapots Tea for two',
  'Flowers Rosebud',
  'Records Quack mix',
  'Treats Lemon drop',
  'Stamps First stamp',
  'Apples Candy apple',
  'Photos Baby Pip',
  'Cones Triple scoop',
  'Balloons Party balloon',
  'Chopsticks Lucky pair',
  'Watches Midnight watch',
  'Bows Silk bow',
  'Jars Clay jar',
  'Trucks Toy truck',
  'Cameras Little camera',
  'Guitars Stage guitar',
  'Butterflies Paper wings',
  'Blocks Tiny tower',
  'Shoes Dancing shoes',
  'Flasks Bubbly brew',
  'Mittens Cozy mittens',
  'Circuits Robot heart',
  'Masks Mystery mask',
  'Sandwiches Picnic treat',
  'Keys Brass key',
  'Anchors Sea anchor',
  'Shells Singing shell',
  'Tents Hideout',
  'Fish Flying fish',
  'Medals Gold medal',
  'Trophies Pip cup',
  'Planes Paper plane',
  'Birds Songbird',
  'Snowflakes First snow',
  'Pearls Moon pearl',
  'Popcorn Movie snack',
  'Aliens Space pal',
  'Dice Lucky six',
  'Pumpkins Pumpkin pie',
  'Lanterns Firefly light',
  'Crowns Tiny crown',
  'Wands Sparkler',
  'Chests Pirate loot',
  'Telescopes Stargazer',
  'Rockets Moon rocket',
  'Feathers Cloud feather',
  'Candles Birthday wish',
]
export const events = [
  ['Paint a rainbow', 'Paint', 'Palettes', 'Paintbrushes'],
  ['Build a toy fort', 'Blocks', 'Trucks', 'Robots'],
  ['Wrap a bouquet', 'Flowers', 'Rolls', 'Bows'],
  ['Mail the invites', 'Letters', 'Envelopes', 'Stamps'],
  ['Sew a party shirt', 'Spools', 'Buttons', 'Shirts'],
  ['Make a birthday card', 'Scissors', 'Paint', 'Cards'],
  ['Power up a robot', 'Bolts', 'Circuits', 'Robots'],
  ['Dive for pearls', 'Goggles', 'Shells', 'Pearls'],
  ['Prepare for takeoff', 'Passports', 'Tickets', 'Planes'],
  ['Win a plush toy', 'Coins', 'Joysticks', 'Teddies'],
  ['Brew a moon potion', 'Mushrooms', 'Moons', 'Flasks'],
  ['Light the cake', 'Cakes', 'Candles', 'Stars'],
]
export const recipes = [
  ['Tie a bow', 'Spools', 'Scissors'],
  ['Paint a mug', 'Paint', 'Mugs'],
  ['Fix the truck', 'Wrenches', 'Bolts'],
  ['Take a picture', 'Film', 'Cameras'],
  ['Play a solo', 'Guitars', 'Notes'],
  ['Paint a card', 'Palettes', 'Cards'],
  ['Build a shelf', 'Hammers', 'Rulers'],
  ['Get ready to dance', 'Shoes', 'Headbands'],
  ['Try an experiment', 'Flasks', 'Goggles'],
  ['Knit a scarf', 'Yarn', 'Scarves'],
  ['Wake a robot', 'Robots', 'Circuits'],
  ['Dress for the ball', 'Masks', 'Crowns'],
]
export function special(level) {
  return level % 5 === 0 ? events[level / 5 - 1] : null
}
export function unlockedSecret(run) {
  return run.pieces.length <= Object.values(run.totals).reduce((a, b) => a + b, 0) * 0.6
}
export function treasure(level) {
  const [name, ...label] = finds[level - 1].split(' ')
  return { k: names.indexOf(name), v: (level + 1) % 8, label: label.join(' ') }
}
export function gift(level, index) {
  if (index === 3) return treasure(level)
  const k = catalog[level - 1].items[index]
  return { k, v: (level + index) % 8, label: names[k] }
}
export function collection(data) {
  return Array.from({ length: levels }, (_, i) => i + 1).flatMap((level) => {
    const gifts = data.best[level] ? [0, 1, 2] : []
    if (data.found.includes(level)) gifts.push(3)
    return gifts.map((index) => 4 * level + index)
  })
}
// Reserve IDs outside the chapter rewards for the original home ornaments.
const ornaments = [
  [4, 'Plants', 'Potted plant', 272, 132, 1],
  [9, 'Pip', 'Pip', 502, 815, 0],
  [12, 'Ducks', 'Duck', 648, 897, 0],
  [20, 'Balloons', 'Balloons', 1045, 232, 3],
  [30, 'Gifts', 'Present', 1100, 675, 5],
  [40, 'Teddies', 'Teddy', 921, 928, 0],
].map(([wins, name, label, x, y, v]) => ({
  wins,
  id: 1000 + wins,
  start: [x, y],
  gift: { k: modelNames.indexOf(name), label, v },
}))
export function homeCollection(data) {
  const wins = Object.keys(data.best).length
  return collection(data).concat(ornaments.filter((o) => o.wins <= wins).map((o) => o.id))
}
export const originalSpot = (id) => ornaments.find((o) => o.id === id)?.start
export function decor(id) {
  if (id >= 1000) return ornaments.find((o) => o.id === id).gift
  return gift(Math.floor(id / 4), id % 4)
}
export function restoreHouse(data) {
  data.found = [
    ...new Set(
      (Array.isArray(data.found) ? data.found : []).filter(
        (l) => Number.isInteger(l) && l > 0 && l <= levels,
      ),
    ),
  ]
  const available = new Set(homeCollection(data))
  const slots = Array.isArray(data.house?.slots)
    ? data.house.slots.slice(0, levels * 4 + ornaments.length)
    : []
  const positions = {}
  const wins = Object.keys(data.best).length
  if (data.house && !data.house.movableOrnaments) {
    for (const o of ornaments) if (o.wins <= wins && !slots.includes(o.id)) slots.push(o.id)
  }
  const turns = {}
  for (const item of homeFurniture) {
    const n = data.house?.turns?.[item.key]
    if (item.wins <= wins && [1, 2, 3].includes(n)) turns[item.key] = n
  }
  data.house = {
    movableOrnaments: true,
    furniture: restoreLayout(data.house?.furniture, wins, turns),
    turns,
    positions,
    slots: Array.from({ length: Math.max(5, slots.length) }, (_, i) => {
      const id = slots?.[i]
      if (!available.delete(id)) return null
      const xy = data.house.positions?.[id]
      if (Array.isArray(xy) && xy.length === 2 && xy.every(Number.isFinite)) positions[id] = xy
      return id
    }),
    wall: [0, 1, 2, 3].includes(data.house?.wall) ? data.house.wall : 0,
    outfit: [0, 1, 2].includes(data.house?.outfit) ? data.house.outfit : 0,
  }
}
export function placeGift(house, id, slot) {
  const other = house.slots.indexOf(id)
  if (id && other >= 0) house.slots[other] = house.slots[slot]
  house.slots[slot] = id
}
