import { names } from '../game/collectibles.js'

// Movement and sound share a material, even for different color variants.
const families = {
  plush: ['Teddies Balls Yarn Plants Flowers Ducks Paws Treats', 19, -12, 0.23],
  fabric: ['Socks Bags Shorts Hats Bows Shirts Shoes Towels Mittens Scarves Boots Masks', 16, 20, 0.17],
  paper: [
    'Notebooks Photos Envelopes Cards Tapes Tickets Gifts Notes Letters Books Stamps Maps Rolls Planes',
    14,
    -24,
    0.06,
  ],
  metal: [
    'Keys Cameras Headsets Watches Whistles Scissors Hammers Bolts Wrenches Cans Shovels Compasses Lanterns Coins Crowns Rockets Remotes Binoculars Robots',
    11,
    48,
    0.02,
  ],
  ceramic: [
    'Glasses Mugs Milk Tea Bowls Bottles Perfume Jam Tubes Paint Flasks Gems Jars Shells',
    7,
    -7,
    0.015,
  ],
  wood: ['Pencils Brushes Spools Blocks Trucks Dice Paintbrushes Rackets Boats', 10, -62, 0.04],
  food: [
    'Fish Breadsticks Apples Bread Donuts Cookies Cakes Carrots Seeds Leaves Cherries Sushi Limes Mushrooms Popcorn',
    14,
    15,
    0.12,
  ],
  toy: [
    'Soap Candles Bones Balloons Stars Moons Feathers Cones Film Flippers Goggles Snowflakes Fans Badges Buttons Ropes Records',
    15,
    -20,
    0.09,
  ],
}
const profiles = new Map()
for (const [kind, [items, lift, turn, squish]] of Object.entries(families)) {
  for (const name of items.split(' ')) profiles.set(name, { kind, lift, turn, squish })
}
export function material(p) {
  return profiles.get(names[p.k]) ?? profiles.get('Buttons')
}
