import { names } from './collectibles.js'

export const storyTitle = 'Pip’s party'

// An item reserves two pickups by default. Give it a single-item label
// to reserve just one, keeping the plural catalog name for model lookup.
export const story = [
  // At home
  {
    item: 'Letters',
    single: 'Letter',
    prompt: 'Open Poppy’s letter!',
    text: 'Poppy’s letter says, “Let’s throw Pip a surprise birthday party!”',
  },
  { text: 'Pip’s asleep. “What does he like best?” whispers Poppy.' },
  {
    item: 'Photos',
    single: 'Photo',
    prompt: 'Find Pip’s baby photo.',
    text: 'In the photo, baby Pip hugs a yellow duck.',
  },
  { text: '“A duck party!” Poppy whispers. Only the bees hear her.' },
  { text: 'You paint ducks on the party invites.' },
  {
    item: 'Stars',
    prompt: 'Pick two stars for the invites.',
    text: 'One gold star sticks to an invite. The other sticks to Poppy.',
  },
  { text: 'Poppy makes duck pancakes. They look like potatoes.' },
  { text: 'While you wash off the syrup, a puppy steals your ribbon!' },
  {
    item: 'Bows',
    prompt: 'Grab the bows for Poppy.',
    text: 'The puppy brings it back, tied into two bows.',
  },
  {
    item: 'Ducks',
    single: 'Duck',
    prompt: 'Find Pip’s rubber duck.',
    text: 'There’s Pip’s rubber duck, hiding behind a teddy!',
  },
  { text: 'One bow fits the duck. Poppy wears the other.' },
  {
    item: 'Boats',
    prompt: 'Pick two boats to race.',
    text: 'You test two boats for the birthday race. One leaks!',
  },
  // Market street
  {
    item: 'Cakes',
    single: 'Cake',
    prompt: 'Pick up Pip’s birthday cake.',
    text: 'On Market Street, the baker has Pip’s duck cake ready.',
  },
  { text: 'Over tea, Poppy asks, “Can I eat the beak?”' },
  {
    item: 'Flowers',
    single: 'Flower',
    prompt: 'Pick a flower for the cake.',
    text: 'You tuck the flower behind the duck’s head. Poppy sneezes.',
  },
  {
    item: 'Records',
    single: 'Record',
    prompt: 'Pick a record for the party.',
    text: 'Poppy plays the record. It’s all quacks!',
  },
  { text: 'You fill the party bags with lemon sweets.' },
  {
    item: 'Stamps',
    single: 'Stamp',
    prompt: 'Find the last stamp.',
    text: 'You stick the stamp on the last invite. Off it goes!',
  },
  { text: 'Poppy picks berries for the ice cream bar.' },
  { text: 'You check the guest list. “Does Pip’s duck need a chair?”' },
  {
    item: 'Cherries',
    prompt: 'Top the ice cream with cherries.',
    text: 'Poppy adds cherries to the berry ice cream. “Taste it!”',
  },
  {
    item: 'Balloons',
    prompt: 'Grab two party balloons.',
    text: 'You tie both balloons to the duck’s very own chair.',
  },
  { text: 'Over noodles, Poppy asks, “Could we make Pip’s duck dance?”' },
  {
    item: 'Gears',
    prompt: 'Find two gears for the dance floor.',
    text: '“Turn this gear,” says the clockmaker. Both gears spin!',
  },
  // Made by hand
  { text: 'Poppy sews the duck a tiny skirt.' },
  {
    item: 'Plates',
    single: 'Plate',
    prompt: 'Find a round plate.',
    text: '“Just the right size for a duck dance floor!” says Poppy.',
  },
  {
    item: 'Bolts',
    prompt: 'Find two bolts for the plate.',
    text: 'You fasten the plate to the gears with both bolts.',
  },
  { text: 'Click! You get a photo of the duck’s first spin.' },
  {
    item: 'Notes',
    prompt: 'Pick two notes for the duck.',
    text: 'The band copies two notes from the record. “Quack, quack!”',
  },
  { text: 'You cut out paper duck footprints to lead Pip to the party.' },
  { text: 'A little wooden box keeps the gears safe.' },
  {
    item: 'Shoes',
    single: 'Dance shoes',
    prompt: 'Find Poppy’s dance shoes.',
    text: '“My shoes feel funny.” Poppy looks down. “Oops. Wrong feet!”',
  },
  { text: 'The duck spins so fast it lands in a jar!' },
  { text: 'You knit a soft rug for the next landing.' },
  {
    item: 'Robots',
    prompt: 'Get the robots to help.',
    text: 'The robots slow the gears down. Now the duck can dance!',
  },
  {
    item: 'Masks',
    prompt: 'Choose two duck masks.',
    text: 'In duck masks, the robots carry the stage to Cloud Palace.',
  },
  // Out and about
  { text: 'At lunch, Poppy unpacks the boats. “This one still leaks!”' },
  { text: 'The hotel handyman patches the boat. “Try the beach!”' },
  {
    item: 'Compasses',
    single: 'Compass',
    prompt: 'Find the compass.',
    text: 'You follow the compass north to the beach.',
  },
  { text: 'The waves are too big for such tiny boats.' },
  { text: 'A camper points through the trees. “Try our pool!”' },
  {
    item: 'Ducks',
    prompt: 'Find two ducks to steer.',
    text: 'Pip cheers as the ducks race their boats across the pool.',
  },
  {
    item: 'Medals',
    prompt: 'Get the winners’ medals.',
    text: 'It’s a tie! Pip gives both ducks medals at Fit Club.',
  },
  { text: 'Pip plays tennis while you sneak off to meet his grandparents.' },
  {
    item: 'Tickets',
    prompt: 'Find Grandma and Grandpa’s tickets.',
    text: 'You check their tickets. “They’re landing by the snow lodge!”',
  },
  { text: 'Through the binoculars, you spot their plane above the trees.' },
  { text: 'At the lodge, Grandpa shows you his film about the reef.' },
  {
    item: 'Pearls',
    prompt: 'Collect Grandpa’s pearls.',
    text: '“See those pearls? I brought them for Pip’s treasure hunt!”',
  },
  // After sunset
  { text: 'As the film ends, you draw a map on a popcorn bag.' },
  { text: 'Here comes Pip! “Want to play pirates?” asks Poppy.' },
  {
    item: 'Dice',
    prompt: 'Grab the dice for Pip’s game.',
    text: 'Pip rolls both dice. “Six! Where do I start?”',
  },
  { text: 'Poppy checks the map. “Six steps past the pumpkins!”' },
  {
    item: 'Lanterns',
    single: 'Lantern',
    prompt: 'Light Pip’s lantern.',
    text: 'Pip lifts the lantern. Something gold glitters on the path.',
  },
  {
    item: 'Crowns',
    single: 'Crown',
    prompt: 'Pick up the golden crown.',
    text: 'Pip tries on the crown. It slips over his eyes.',
  },
  { text: 'A magic drop shrinks the crown. Now Pip sees two chests!' },
  {
    item: 'Chests',
    prompt: 'Open both treasure chests.',
    text: 'Pip finds a pearl in each chest. He gives one to Poppy.',
  },
  { text: 'Paper duck footprints lead Pip to the tower’s moon rocket.' },
  { text: 'From the moon, Pip hears quacking down at Cloud Palace.' },
  {
    item: 'Birds',
    prompt: 'Find the birds by the curtain.',
    text: '“Surprise!” Two birds pull back the curtain. “My duck!” cries Pip.',
  },
  {
    item: 'Candles',
    single: 'Candle',
    prompt: 'Put the candle on Pip’s cake!',
    text: 'Pip blows out the candle. His duck spins! Pip spins too.',
  },
]

// Saved rooms keep their original items and counts, including old pairs.
export function itemLabel(run, k) {
  return k === run.ending && run.totals[k] === 1 ? (story[run.room].single ?? names[k]) : names[k]
}

export function storyPrompt(run) {
  const page = story[run.room]
  if (page.item !== names[run.ending] || (page.single && run.totals[run.ending] !== 1))
    return 'Collect the starred ' + names[run.ending].toLowerCase() + '!'
  return page.prompt
}
