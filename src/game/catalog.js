import { names } from './collectibles.js'
const roomsPerChapter = 12
// Each entry specifies a floor plan, palette, setting and inventory.
const chapterNames = ['At home', 'Market street', 'Made by hand', 'Out and about', 'After sunset']
const catalog = `
Sunny Study|study honey day|Notebooks Photos Glasses Cameras Pencils Headsets Keys Books Letters Mugs
Mint Bedroom|bedroom mint day|Hats Shorts Socks Shirts Teddies Bows Shoes Scarves Books Brushes
Cozy Lounge|lounge peach day|Bags Mugs Remotes Plants Teddies Photos Headsets Cookies Keys Books Hats Glasses Socks
Garden Nook|garden mint garden|Plants Flowers Cans Seeds Shovels Leaves Hats Bottles Apples Boots
Art Studio|studio coral loft|Paint Tubes Pencils Paintbrushes Notebooks Scissors Rolls Photos
Lilac Loft|loft lilac stars|Socks Scarves Teddies Stars Notebooks Photos Mugs Glasses
Pancake Kitchen|kitchen butter tiles|Milk Bowls Apples Jam Bread Mugs Cherries Jars
Laundry Day|laundry sea tiles|Towels Soap Socks Shirts Shorts Bottles Brushes Shoes Scarves Bows
Dog Park|kennel leaf park|Bones Paws Balls Brushes Bowls Bottles Towels Bows
Toy Fort|fort candy stars|Trucks Blocks Robots Teddies Balls Rockets Planes Boats
Dressing Room|dressing rose stripe|Perfume Bows Brushes Watches Glasses Bags Shoes Hats
Bubble Bath|bath sky tiles|Ducks Soap Towels Bottles Brushes Candles Jars Boats
Dawn Bakery|bakery peach shop|Bread Breadsticks Cookies Cakes Donuts Milk Bags Jars
Tea House|tea leaf bamboo|Tea Mugs Cakes Bowls Flowers Fans Jars Cookies Candles
Flower Stall|flowers rose street|Flowers Bows Leaves Scissors Plants Cans Bags Seeds Envelopes
Record Shop|records plum stripe|Records Tapes Headsets Notes Bags Coins Glasses Tickets
Sweet Shop|candy candy shop|Treats Coins Cookies Limes Cherries Bows Bags Jars Gifts
Post Office|post sky brick|Letters Stamps Envelopes Pencils Rolls Scissors Bags Keys Coins
Fruit Market|market leaf street|Apples Cherries Limes Carrots Bags Mushrooms Coins Jars
Skyline Office|office honey city|Books Glasses Pencils Envelopes Letters Stamps Bags Tea Photos
Ice Cream Bar|iceCream sea parlor|Cones Cherries Milk Limes Cookies Bowls Bottles Coins Treats
Gift Boutique|gifts coral stripe|Gifts Balloons Bows Envelopes Cards Bags Scissors Rolls Stars
Noodle Bar|noodle red city|Bowls Sushi Fish Carrots Mushrooms Tea Bottles Limes Jars
Clock Shop|clock walnut brick|Watches Keys Bolts Glasses Notebooks Pencils Coins Wrenches
Sewing Den|sewing rose stripe|Spools Scissors Bows Shirts Rolls Buttons Yarn Notebooks Glasses
Pottery Shed|pottery clay garden|Bowls Jars Mugs Paint Paintbrushes Plants Bottles Towels Flowers
Garage Bay|garage steel brick|Wrenches Bolts Hammers Trucks Bottles Keys Goggles Notebooks Badges
Photo Lab|photo plum dark|Film Cameras Photos Bottles Envelopes Scissors Glasses Letters Rolls
Band Practice|band red loft|Notes Headsets Tapes Records Bottles Shirts Badges Tickets Glasses
Craft Club|craft butter day|Scissors Rolls Paint Tubes Pencils Cards Bows Spools Stars Feathers
Woodshop|wood honey loft|Hammers Bolts Pencils Wrenches Paintbrushes Tubes Notebooks Goggles Keys
Dance Studio|dance rose dance|Shoes Bows Bottles Towels Bags Headsets Shirts Shorts Notes
Test Lab|lab sea lab|Flasks Goggles Bottles Notebooks Pencils Jars Leaves Gems Robots
Yarn Cottage|yarn lilac garden|Yarn Scarves Mittens Socks Spools Scissors Mugs Glasses Bows
Robot Lab|robot sky grid|Robots Remotes Bolts Wrenches Headsets Goggles Hammers Notebooks Watches
Stage Door|backstage plum theatre|Masks Crowns Perfume Brushes Hats Fans Shoes Feathers Bows Tickets
Picnic Park|picnic leaf park|Apples Bread Bottles Jam Balls Hats Cameras Cookies Maps Cherries
Grand Hotel|hotel red hotel|Tickets Maps Bags Watches Books Hats Bottles Cameras Headsets Glasses
Harbor Pier|pier sea pier|Boats Fish Ropes Shells Maps Compasses Binoculars Hats Cameras Bottles
Beach Hut|beach coral ocean|Shells Flippers Goggles Towels Shorts Glasses Balls Hats Bottles Cones
Forest Camp|camp leaf camp|Lanterns Compasses Maps Bottles Bags Mushrooms Leaves Mugs Binoculars Hats
Pool Party|pool sky pool|Goggles Towels Flippers Balls Ducks Shorts Treats Glasses Bottles Balloons
City Gym|gym mint gym|Balls Whistles Shoes Shirts Socks Bottles Badges Towels Shorts Watches
Tennis Club|tennis leaf court|Rackets Balls Hats Shoes Socks Shorts Towels Bottles Shirts Whistles
Airport Gate|airport steel runway|Planes Tickets Bags Maps Headsets Watches Cameras Hats Glasses Keys
Bird Hide|hide honey pines|Binoculars Feathers Seeds Cameras Leaves Notebooks Pencils Hats Bottles Maps
Snow Lodge|lodge ice lodge|Mittens Snowflakes Scarves Hats Socks Mugs Boots Bottles Cameras Lanterns
Coral Reef|reef sea reef|Fish Shells Goggles Flippers Bottles Gems Coins Cameras Maps Stars
Movie Night|cinema plum cinema|Popcorn Tickets Film Remotes Glasses Treats Bottles Donuts Bags Coins
Arcade Alley|arcade grape grid|Coins Tickets Robots Dice Remotes Teddies Balls Badges Treats Headsets
Game Café|cafe walnut night|Dice Cards Mugs Coins Cookies Glasses Notebooks Pencils Bottles Cakes
Harvest Fair|harvest clay dusk|Carrots Apples Mushrooms Leaves Jars Lanterns Candles Bread Bags Cherries
Glow Festival|festival coral festival|Lanterns Fans Masks Flowers Treats Cameras Tickets Coins Bags Balloons
Royal Hall|royal butter castle|Crowns Gems Coins Feathers Cards Letters Candles Keys Gifts Fans
Potion Room|potion grape potion|Flasks Mushrooms Moons Candles Gems Feathers Jars Leaves Stars Bottles
Pirate Cove|pirate walnut sea|Coins Gems Maps Compasses Keys Shells Bottles Lanterns Hats Feathers
Star Tower|observatory plum stars|Stars Moons Compasses Maps Notebooks Glasses Pencils Cameras Lanterns Watches
Moon Base|moon steel space|Rockets Robots Stars Moons Bolts Wrenches Headsets Flasks Goggles Cameras
Cloud Palace|cloud sky cloud|Balloons Stars Crowns Feathers Gifts Bows Fans Gems Cameras Moons
Midnight Gala|gala grape ballroom|Gifts Notes Stars Balloons Masks Crowns Candles Cakes Gems Bows Cameras Fans
`
  .trim()
  .split('\n')
  .map((line, i) => {
    const [title, scene, inventory] = line.split('|')
    const [layout, tone, view] = scene.split(' ')
    const items = inventory.split(' ').map((item) => {
      const id = names.indexOf(item)
      if (id < 0) throw new Error('Unknown item ' + item + ' in ' + title)
      return id
    })
    return { title, layout, tone, view, items, index: i }
  })
const titles = catalog.map((c) => c.title)
const levels = catalog.length

export { catalog, levels, titles, chapterNames, roomsPerChapter }
