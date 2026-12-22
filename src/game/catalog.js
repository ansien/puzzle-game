import { names } from './collectibles.js'
const roomsPerChapter = 12
// Each entry specifies the stage, light, scenery, furniture and the actual inventory.
const chapterNames = ['At home', 'Market street', 'Made by hand', 'Out and about', 'After sunset']
const catalog = `
Sunny Study|study honey day shelf lamp pots|Notebooks Photos Glasses Cameras Pencils Headsets Keys Books Letters Mugs
Mint Bedroom|bed mint day pillows bed shelf|Hats Shorts Socks Shirts Teddies Bows Shoes Scarves Books Brushes
Cozy Lounge|lounge peach day shelf sofa plant|Bags Mugs Remotes Plants Teddies Photos Headsets Cookies Keys Books Hats Glasses Socks
Garden Nook|corner mint garden buckets plant pots|Plants Flowers Cans Seeds Shovels Leaves Hats Bottles Apples Boots
Art Studio|bench coral loft pins easel paints|Paint Tubes Pencils Paintbrushes Notebooks Scissors Rolls Photos
Lilac Loft|floor lilac stars chair loftbed books|Socks Scarves Teddies Stars Notebooks Photos Mugs Glasses
Pancake Kitchen|island butter tiles fridge cooker pantry|Milk Bowls Apples Jam Bread Mugs Cherries Jars
Laundry Day|split sea tiles basket washer rack|Towels Soap Socks Shirts Shorts Bottles Brushes Shoes Scarves Bows
Puppy Porch|mat leaf garden fence kennel plant|Bones Paws Balls Brushes Bowls Bottles Towels Bows
Toy Fort|floor candy stars blocks tent toys|Trucks Blocks Robots Teddies Balls Rockets Planes Boats
Dressing Room|vanity rose stripe clothes mirror drawers|Perfume Bows Brushes Watches Glasses Bags Shoes Hats
Bubble Bath|tiers sky tiles towels tub vanity|Ducks Soap Towels Bottles Brushes Candles Jars Boats
Dawn Bakery|island peach shop oven breadcase mixer|Bread Breadsticks Cookies Cakes Donuts Milk Bags Jars
Tea House|round leaf garden lantern teapot shelf|Tea Mugs Cakes Bowls Flowers Fans Jars Cookies Candles
Flower Stall|steps rose street bouquets cart buckets|Flowers Bows Leaves Scissors Plants Cans Bags Seeds Envelopes
Record Shop|split plum stripe records deck speaker|Records Tapes Headsets Notes Bags Coins Glasses Tickets
Sweet Shop|pods candy shop jars dispenser sweets|Treats Coins Cookies Limes Cherries Bows Bags Jars Gifts
Post Office|counter sky brick cubbies postbox scale|Letters Stamps Envelopes Pencils Rolls Scissors Bags Keys Coins
Fruit Market|bins leaf street crates canopy scale|Apples Cherries Limes Carrots Bags Mushrooms Coins Jars
Book Loft|corner honey loft books ladder books|Books Glasses Pencils Envelopes Letters Stamps Bags Tea Photos
Ice Cream Bar|curve sea shop freezer cones jars|Cones Cherries Milk Limes Cookies Bowls Bottles Coins Treats
Gift Boutique|steps coral stripe gifts bowtree rack|Gifts Balloons Bows Envelopes Cards Bags Scissors Rolls Stars
Noodle Bar|counter red city lantern kitchen lantern|Bowls Sushi Fish Carrots Mushrooms Tea Bottles Limes Jars
Clock Shop|oval walnut brick clocks pendulum tools|Watches Keys Bolts Glasses Notebooks Pencils Coins Wrenches
Sewing Den|split rose stripe cloth sewing mannequin|Spools Scissors Bows Shirts Rolls Buttons Yarn Notebooks Glasses
Pottery Shed|round clay garden pots wheel pots|Bowls Jars Mugs Paint Paintbrushes Plants Bottles Towels Flowers
Garage Bay|bench steel brick tires auto tools|Wrenches Bolts Hammers Trucks Bottles Keys Goggles Notebooks Badges
Photo Lab|tiers plum dark photos enlarger films|Film Cameras Photos Bottles Envelopes Scissors Glasses Letters Rolls
Band Practice|stage red loft guitar drums speaker|Notes Headsets Tapes Records Bottles Shirts Badges Tickets Glasses
Craft Club|pods butter day pins scissors shelf|Scissors Rolls Paint Tubes Pencils Cards Bows Spools Stars Feathers
Woodshop|bench honey loft tools saw lumber|Hammers Bolts Pencils Wrenches Paintbrushes Tubes Notebooks Goggles Keys
Dance Studio|floor rose city mirror barre clothes|Shoes Bows Bottles Towels Bags Headsets Shirts Shorts Notes
Test Lab|island sea tiles microscope chemistry shelf|Flasks Goggles Bottles Notebooks Pencils Jars Leaves Gems Robots
Yarn Cottage|oval lilac garden chair knit basket|Yarn Scarves Mittens Socks Spools Scissors Mugs Glasses Bows
Robot Lab|corner sky grid console robot tools|Robots Remotes Bolts Wrenches Headsets Goggles Hammers Notebooks Watches
Stage Door|vanity plum theatre rack bulbs costume|Masks Crowns Perfume Brushes Hats Fans Shoes Feathers Bows Tickets
Picnic Hill|mat leaf meadow tree hamper kite|Apples Bread Bottles Jam Balls Hats Cameras Cookies Maps Cherries
Train Cabin|split red hills luggage rail seat|Tickets Maps Bags Watches Books Hats Bottles Cameras Headsets Glasses
Harbor Pier|boardwalk sea ocean buoy sailboat dock|Boats Fish Ropes Shells Maps Compasses Binoculars Hats Cameras Bottles
Beach Hut|bins coral ocean parasol surf chair|Shells Flippers Goggles Towels Shorts Glasses Balls Hats Bottles Cones
Forest Camp|floor leaf pines tree campfire tent|Lanterns Compasses Maps Bottles Bags Mushrooms Leaves Mugs Binoculars Hats
Pool Party|pods sky pool float ladderpool parasol|Goggles Towels Flippers Balls Ducks Shorts Treats Glasses Bottles Balloons
Sports Hall|court mint gym lockers hoop bench|Balls Whistles Shoes Shirts Socks Bottles Badges Towels Shorts Watches
Tennis Club|split leaf garden bench net scoreboard|Rackets Balls Hats Shoes Socks Shorts Towels Bottles Shirts Whistles
Airport Gate|counter steel runway sign jet luggage|Planes Tickets Bags Maps Headsets Watches Cameras Hats Glasses Keys
Bird Hide|steps honey pines tree feeder binocular|Binoculars Feathers Seeds Cameras Leaves Notebooks Pencils Hats Bottles Maps
Snow Lodge|mat ice snow skis hearth chair|Mittens Snowflakes Scarves Hats Socks Mugs Boots Bottles Cameras Lanterns
Coral Reef|curve sea reef coral sub coral|Fish Shells Goggles Flippers Bottles Gems Coins Cameras Maps Stars
Movie Night|stage plum theatre popcorn screen seat|Popcorn Tickets Film Remotes Glasses Treats Bottles Donuts Bags Coins
Arcade Alley|split grape grid arcade pinball arcade|Coins Tickets Robots Dice Remotes Teddies Balls Badges Treats Headsets
Game Café|round walnut night shelf chess chair|Dice Cards Mugs Coins Cookies Glasses Notebooks Pencils Bottles Cakes
Harvest Fair|bins clay dusk pumpkins stand hay|Carrots Apples Mushrooms Leaves Jars Lanterns Candles Bread Bags Cherries
Glow Festival|boardwalk coral night lantern pavilion lantern|Lanterns Fans Masks Flowers Treats Cameras Tickets Coins Bags Balloons
Royal Hall|steps butter castle banner throne banner|Crowns Gems Coins Feathers Cards Letters Candles Keys Gifts Fans
Potion Room|corner grape dark herbs cauldron jars|Flasks Mushrooms Moons Candles Gems Feathers Jars Leaves Stars Bottles
Pirate Cove|island walnut sea cave treasure palm|Coins Gems Maps Compasses Keys Shells Bottles Lanterns Hats Feathers
Star Tower|oval plum stars charts telescope books|Stars Moons Compasses Maps Notebooks Glasses Pencils Cameras Lanterns Watches
Moon Base|bench steel space console moon rover|Rockets Robots Stars Moons Bolts Wrenches Headsets Flasks Goggles Cameras
Cloud Palace|cloud sky cloud rainbow balloon tower|Balloons Stars Crowns Feathers Gifts Bows Fans Gems Cameras Moons
Midnight Gala|stage grape night piano chandelier gifts|Gifts Notes Stars Balloons Masks Crowns Candles Cakes Gems Bows Cameras Fans
`
  .trim()
  .split('\n')
  .map((line, i) => {
    const [title, scene, inventory] = line.split('|')
    const [layout, tone, view, left, hero, right] = scene.split(' ')
    const items = inventory.split(' ').map((item) => {
      const id = names.indexOf(item)
      if (id < 0) throw new Error('Unknown item ' + item + ' in ' + title)
      return id
    })
    return { title, layout, tone, view, left, hero, right, items, index: i }
  })
const titles = catalog.map((c) => c.title)
const levels = catalog.length

export { catalog, levels, titles, chapterNames, roomsPerChapter }
