// Stable IDs for inventory, saves and model lookup.
const names =
  'Notebooks Photos Glasses Socks Cameras Bags Shorts Keys Hats Mugs Headsets Pencils Teddies Watches Envelopes Donuts Plants Balls Apples Bread Jam Milk Tea Cookies Cakes Carrots Bowls Bottles Bows Shirts Shoes Towels Soap Brushes Perfume Candles Trucks Blocks Ducks Bones Fish Yarn Spools Scissors Paint Tubes Records Tapes Dice Cards Tickets Gifts Balloons Hammers Bolts Wrenches Flowers Seeds Cans Shovels Leaves Shells Gems Stars Moons Rockets Maps Compasses Lanterns Coins Crowns Flasks Feathers Treats Cones Letters Stamps Film Remotes Flippers Goggles Rackets Whistles Paws Cherries Snowflakes Scarves Mittens Rolls Sushi Breadsticks Jars Fans Badges Planes Boats Notes Masks Mushrooms Limes Popcorn Binoculars Buttons Books Ropes Boots Paintbrushes Robots Dumbbells Kettlebells Medals Trophies Mats Headbands Pancakes Eggs Spoons Pans Whisks Pears Berries Grapes Melons Peppers Macarons Pretzels Pizzas Chopsticks Plates Teapots Pillows Slippers Hangers Mirrors Combs Toothbrushes Sponges Collars Frisbees Calculators Rulers Clips Erasers Palettes Gears Batteries Circuits Bulbs Magnets Torches Guitars Drums Mics Tents Pines Acorns Butterflies Bees Birds Buoys Anchors Crabs Starfish Pearls Coral Joysticks Gamepads Pawns Dominoes Reels Clappers Pumpkins Bells Rings Wands Scrolls Hourglasses Telescopes Planets Satellites Aliens Flags Chests Swords Goblets Helmets Scales Bananas Passports Hotdogs Pies Sandwiches Gloves Stopwatches'.split(
    ' ',
  )

// Pip has a model and a home inventory icon, but isn't a puzzle category.
const modelNames = [...names, 'Pip']
export { names, modelNames }
