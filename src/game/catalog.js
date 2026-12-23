import { names } from './collectibles.js'
const roomsPerChapter = 12
// Each entry specifies a floor plan, palette, setting and inventory.
const chapterNames = ['At home', 'Market street', 'Made by hand', 'Out and about', 'After sunset']
const catalog = `
Sunny Study|study honey day|Notebooks Photos Pencils Calculators Rulers Clips Erasers Books Glasses Cameras Headsets Keys Letters Mugs Plants Envelopes Scissors Stamps Bulbs
Mint Bedroom|bedroom mint day|Hats Shorts Slippers Pillows Hangers Socks Teddies Bows Shoes Scarves Shirts Books Brushes Combs Mirrors Watches Headbands Bags Photos
Cozy Lounge|lounge peach day|Remotes Mugs Pillows Gamepads Plants Books Teddies Photos Headsets Cookies Keys Slippers Glasses Popcorn Records Tea Candles Dice Cards Socks
Garden Nook|garden mint garden|Plants Flowers Cans Seeds Shovels Butterflies Bees Leaves Hats Bottles Apples Boots Berries Carrots Mushrooms Birds Pears Jars Pumpkins Sponges
Art Studio|studio coral loft|Paint Palettes Tubes Paintbrushes Pencils Rolls Rulers Notebooks Scissors Photos Jars Erasers Clips Sponges Flowers Books Mugs Feathers Bottles Stars
Lilac Loft|loft lilac stars|Socks Scarves Teddies Stars Pillows Moons Notebooks Photos Mugs Glasses Slippers Candles Books Yarn Mittens Headsets Plants Shoes Hats Watches
Pancake Kitchen|kitchen butter tiles|Pancakes Pans Eggs Whisks Milk Jam Berries Bowls Apples Bread Mugs Cherries Jars Spoons Plates Tea Pears Grapes Bottles Sponges
Laundry Day|laundry sea tiles|Towels Soap Hangers Socks Shirts Sponges Shorts Bottles Brushes Shoes Scarves Bows Slippers Pillows Mittens Hats Headbands Clips Bags Boots
Dog Park|kennel leaf park|Bones Collars Paws Maps Balls Whistles Brushes Bowls Bottles Towels Bows Ropes Leaves Hats Birds Shoes Bags Bells Frisbees Flowers Boots
Toy Fort|fort candy stars|Trucks Blocks Robots Teddies Rockets Planes Boats Balls Dice Cards Pawns Ducks Gamepads Aliens Stars Balloons Dominoes Pillows Drums Guitars
Dressing Room|dressing rose stripe|Perfume Mirrors Combs Brushes Hangers Bows Watches Glasses Bags Shoes Hats Rings Pearls Scarves Shirts Towels Headbands Slippers Fans Masks
Bubble Bath|bath sky tiles|Ducks Soap Toothbrushes Sponges Towels Boats Bottles Brushes Candles Jars Combs Mirrors Slippers Shells Starfish Flowers Headbands Fish Perfume Plants
Dawn Bakery|bakery peach shop|Bread Pretzels Cookies Cakes Donuts Macarons Milk Bags Jars Eggs Whisks Spoons Jam Plates Berries Cherries Breadsticks Mugs Apples Rolls
Tea House|tea leaf bamboo|Tea Teapots Mugs Cakes Spoons Macarons Bowls Flowers Fans Jars Cookies Candles Milk Plates Jam Leaves Pears Books Bells Berries
Flower Stall|flowers rose street|Flowers Bows Leaves Scissors Plants Butterflies Cans Bags Seeds Envelopes Rolls Spools Jars Bees Cards Ropes Shovels Boots Bottles Feathers Pearls
Record Shop|records plum stripe|Records Tapes Headsets Guitars Notes Mics Drums Tickets Bags Coins Badges Stars Glasses Shirts Hats Photos Rolls Cameras Books Keys Notebooks
Sweet Shop|candy candy shop|Treats Macarons Cookies Limes Cherries Bows Bags Jars Gifts Cakes Donuts Coins Berries Cones Balloons Stars Popcorn Pretzels Grapes Bananas Scales
Post Office|post sky brick|Letters Stamps Envelopes Scales Rolls Scissors Bags Keys Coins Pencils Clips Rulers Notebooks Erasers Calculators Maps Ropes Cards Gifts Photos Badges
Fruit Market|market leaf street|Apples Grapes Pears Melons Pies Cherries Limes Carrots Bags Mushrooms Coins Jars Peppers Pumpkins Leaves Flowers Seeds Scales Berries Bananas
Skyline Office|office honey city|Calculators Clips Pencils Envelopes Letters Stamps Bags Tea Photos Notebooks Glasses Erasers Rulers Books Keys Mugs Plants Headsets Scissors Bulbs Watches
Ice Cream Bar|iceCream sea parlor|Cones Cherries Milk Limes Cookies Spoons Bowls Bottles Coins Treats Berries Macarons Melons Grapes Bananas Jars Towels Plates Pears Cakes Pretzels
Gift Boutique|gifts coral stripe|Gifts Balloons Bows Envelopes Cards Bags Scissors Rolls Stars Teddies Flowers Candles Rings Spools Bells Badges Perfume Watches Coins Treats Masks
Noodle Bar|noodle red city|Bowls Chopsticks Sushi Fish Carrots Mushrooms Tea Bottles Limes Jars Eggs Peppers Teapots Spoons Plates Towels Fans Leaves Lanterns Sponges Grapes
Clock Shop|clock walnut brick|Watches Gears Hourglasses Keys Bells Bolts Glasses Notebooks Pencils Coins Wrenches Batteries Rulers Magnets Bulbs Hammers Books Torches Circuits Rings Clips
Sewing Den|sewing rose stripe|Spools Scissors Bows Shirts Rolls Buttons Yarn Notebooks Glasses Rulers Pencils Clips Hangers Scarves Bags Hats Socks Shorts Mittens Headbands Feathers Rings
Pottery Shed|pottery clay garden|Bowls Jars Mugs Paint Paintbrushes Sponges Plants Bottles Towels Flowers Plates Teapots Palettes Tubes Notebooks Pencils Leaves Shovels Shells Soap Boots Rolls
Garage Bay|garage steel brick|Wrenches Gears Bolts Hammers Trucks Batteries Keys Goggles Torches Ropes Bulbs Magnets Bottles Rulers Notebooks Badges Boots Towels Brushes Sponges Cans Gloves
Photo Lab|photo plum dark|Film Cameras Photos Reels Clips Scissors Bottles Envelopes Glasses Letters Rolls Bulbs Notebooks Clappers Watches Jars Rulers Pencils Books Stamps Magnets Badges
Band Practice|band red loft|Notes Guitars Drums Mics Headsets Tapes Records Bottles Shirts Badges Tickets Glasses Hats Keys Ropes Photos Cameras Stars Bags Watches Batteries Rolls
Craft Club|craft butter day|Scissors Rolls Palettes Paint Tubes Pencils Cards Bows Spools Stars Feathers Buttons Clips Rulers Erasers Paintbrushes Gems Yarn Jars Envelopes Flowers Butterflies
Woodshop|wood honey loft|Hammers Rulers Pencils Bolts Wrenches Goggles Paintbrushes Tubes Notebooks Keys Gears Brushes Paint Boots Ropes Blocks Torches Bulbs Shovels Batteries Glasses Sponges Gloves
Dance Studio|dance rose dance|Shoes Headbands Bottles Towels Bags Mats Headsets Shirts Shorts Notes Bows Mirrors Hangers Socks Trophies Medals Mics Tapes Records Brushes Combs Pearls Stars
Test Lab|lab sea lab|Flasks Goggles Magnets Bulbs Batteries Notebooks Pencils Jars Leaves Gems Robots Calculators Rulers Books Sponges Bottles Plants Clips Gears Circuits Scales Hourglasses Torches
Yarn Cottage|yarn lilac garden|Yarn Scarves Mittens Socks Spools Scissors Mugs Glasses Bows Shirts Pillows Buttons Hats Rulers Clips Slippers Books Teddies Tea Notebooks Hangers Shoes Rings
Robot Lab|robot sky grid|Robots Circuits Bolts Wrenches Headsets Goggles Hammers Notebooks Watches Batteries Gears Bulbs Magnets Remotes Calculators Torches Rulers Pencils Gamepads Joysticks Rockets Gloves Keys
Stage Door|backstage plum theatre|Masks Crowns Perfume Brushes Hats Fans Shoes Feathers Bows Tickets Mirrors Combs Hangers Rings Pearls Mics Notes Flowers Scarves Glasses Stars Photos Shirts
Picnic Park|picnic leaf park|Apples Melons Bread Bottles Jam Balls Hats Cameras Maps Cherries Berries Plates Frisbees Mugs Pears Grapes Pretzels Sandwiches Spoons Butterflies Bees Flowers Books Cookies Bags
Grand Hotel|hotel red hotel|Bells Keys Bags Watches Books Hats Bottles Cameras Headsets Glasses Tickets Maps Towels Slippers Pillows Flowers Soap Toothbrushes Combs Perfume Shirts Hangers Shoes Letters Tea
Harbor Pier|pier sea pier|Boats Anchors Ropes Buoys Maps Compasses Binoculars Hats Cameras Bottles Fish Crabs Shells Starfish Lanterns Boots Towels Birds Flippers Tickets Torches Coins Bags Glasses Flags
Beach Hut|beach coral ocean|Shells Starfish Crabs Towels Flippers Buoys Glasses Balls Hats Bottles Cones Frisbees Goggles Melons Bags Boats Shorts Shirts Shovels Limes Tubes Fish Cameras Slippers Pearls
Forest Camp|camp leaf camp|Lanterns Tents Maps Compasses Pines Torches Bottles Bags Mushrooms Leaves Mugs Binoculars Hats Boots Acorns Ropes Books Cameras Shovels Apples Birds Fish Scarves Socks Berries
Pool Party|pool sky pool|Goggles Buoys Flippers Balls Ducks Shorts Treats Glasses Bottles Balloons Towels Frisbees Cones Melons Slippers Hats Bags Shirts Headbands Whistles Boats Fish Tubes Cherries Limes
Fit Club|gym mint gym|Dumbbells Kettlebells Mats Headbands Whistles Towels Shoes Shirts Socks Bottles Medals Trophies Shorts Watches Bags Headsets Balls Ropes Keys Gloves Scales Badges Apples Bananas Stopwatches
Tennis Club|tennis leaf court|Rackets Balls Trophies Medals Hats Headbands Shoes Socks Shorts Towels Bottles Shirts Whistles Stopwatches Bags Glasses Tickets Badges Flags Tubes Cameras Bananas Notebooks Pencils Keys
Airport Gate|airport steel runway|Planes Tickets Bags Maps Headsets Watches Cameras Hats Glasses Keys Books Pillows Passports Coins Photos Letters Bottles Shirts Shoes Socks Scarves Notebooks Pencils Badges Mugs
Bird Hide|hide honey pines|Binoculars Feathers Birds Cameras Seeds Leaves Notebooks Pencils Hats Bottles Maps Pines Acorns Boots Compasses Bags Books Torches Photos Butterflies Bees Flowers Scarves Lanterns Mugs
Snow Lodge|lodge ice lodge|Mittens Snowflakes Scarves Hats Socks Mugs Boots Bottles Cameras Lanterns Pines Pillows Goggles Maps Books Slippers Bags Candles Acorns Cookies Tea Headbands Shirts Torches Compasses
Coral Reef|reef sea reef|Fish Coral Crabs Starfish Pearls Shells Goggles Flippers Bottles Gems Coins Cameras Maps Anchors Ropes Buoys Compasses Keys Boats Chests Torches Crowns Rings Plants Lanterns Flags Photos
Movie Night|cinema plum cinema|Popcorn Tickets Film Reels Clappers Glasses Treats Bottles Donuts Bags Coins Remotes Stars Cameras Photos Pretzels Pizzas Headsets Mics Rolls Hats Keys Macarons Milk Cookies Hotdogs
Arcade Alley|arcade grape grid|Joysticks Gamepads Robots Tickets Coins Teddies Balls Badges Treats Headsets Dice Cards Aliens Stars Rockets Trophies Medals Batteries Rings Blocks Trucks Balloons Popcorn Dominoes Remotes Planes
Game Café|cafe walnut night|Dice Pawns Dominoes Cards Mugs Cookies Glasses Notebooks Pencils Bottles Cakes Coins Books Tea Gamepads Joysticks Pretzels Macarons Spoons Plates Calculators Erasers Hourglasses Pizzas Trophies Teapots
Harvest Fair|harvest clay dusk|Pumpkins Apples Mushrooms Leaves Jars Lanterns Candles Bread Bags Cherries Carrots Acorns Pears Grapes Peppers Flowers Berries Jam Pretzels Pies Seeds Butterflies Bees Hats Boots Cans
Glow Festival|festival coral festival|Lanterns Fans Masks Drums Flowers Balloons Treats Cameras Tickets Coins Bags Notes Mics Guitars Bells Stars Moons Flags Bows Feathers Cones Pretzels Badges Hats Candles Photos Gifts
Royal Hall|royal butter castle|Crowns Rings Gems Pearls Scrolls Feathers Cards Letters Candles Keys Gifts Fans Bells Hourglasses Swords Wands Books Coins Mirrors Flowers Goblets Teapots Plates Cakes Bows Masks Lanterns
Potion Room|potion grape potion|Flasks Mushrooms Moons Candles Gems Wands Jars Leaves Stars Bottles Scrolls Books Hourglasses Feathers Lanterns Acorns Pumpkins Flowers Bones Scales Keys Rings Pearls Shells Plants Teapots Mirrors
Pirate Cove|pirate walnut sea|Coins Maps Anchors Compasses Keys Gems Shells Bottles Lanterns Hats Feathers Ropes Boats Scrolls Rings Pearls Crowns Crabs Fish Starfish Torches Swords Chests Telescopes Hourglasses Flags Boots
Star Tower|observatory plum stars|Stars Moons Telescopes Planets Maps Compasses Notebooks Glasses Pencils Cameras Lanterns Watches Binoculars Rockets Satellites Books Scrolls Hourglasses Gems Calculators Rulers Torches Photos Candles Erasers Letters Batteries
Moon Base|moon steel space|Rockets Satellites Aliens Planets Robots Moons Bolts Wrenches Headsets Flasks Goggles Cameras Stars Circuits Magnets Batteries Gears Torches Telescopes Badges Boots Flags Remotes Maps Calculators Joysticks Bulbs Helmets
Cloud Palace|cloud sky cloud|Balloons Stars Crowns Feathers Gifts Wands Fans Gems Moons Bells Pearls Rings Birds Butterflies Flowers Pillows Scrolls Lanterns Candles Bows Masks Cakes Mirrors Perfume Books Teapots Macarons Tea
Midnight Gala|gala grape ballroom|Gifts Notes Stars Balloons Masks Crowns Candles Cakes Gems Bows Cameras Fans Rings Pearls Bells Drums Guitars Mics Flowers Perfume Feathers Tickets Envelopes Macarons Plates Glasses Hats Mirrors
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
