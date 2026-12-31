/** Words for the 150 worlds that the drawings can't supply. */

/** Lore for places whose scene comment describes the drawing; the rest use their comment. */
export const LORE: Record<string, string> = {
  kelp: 'A forest that sways instead of standing still.',
  clouds: 'Land with no ground under it, and nobody minding.',
  burrow: 'Rooms, roots, and a very full pantry.',
  owlTree: 'Tall enough to be neighbours with the moon.',
  pond: 'One lotus the size of a parlour.',
  aurora: 'The sky puts on a show; the snow pretends not to look.',
  volcano: 'Hot stone, blue pools, warm toes.',
  hive: 'Six walls to a room, and honey in half of them.',
  cave: 'Glow-worms above, a still lake below.',
  canyon: 'Red all day, redder at sundown.',
  harvest: 'Rows to the hills, and one enormous pumpkin.',
  falls: 'The loudest door in the jungle.',
  coral: 'A garden that waves back.',
  swallows: 'Mud houses, sea views, everyone home by dusk.',
  ants: 'Lamps lit, ladders up, leaves coming through.',
  fallen: 'It fell long ago and has been useful ever since.',
  lodge: 'A house in a lake, and the same house upside down.',
  iceCave: 'Blue behind blue behind blue, then daylight.',
  blackBeach: 'Black sand, white surf, and somebody hatching.',
  web: 'After rain, the finest jewelry on the lane.',
  glowworm: 'A river under a ceiling of blue sparks.',
  dunes: 'The sand moves. The painted jar stays put.',
  lavender: 'Purple to the horizon, humming all the way.',
  orchid: 'High in the canopy, one flower with room to spare.',
  tidePool: 'The sea went out and left the best bits.',
  dandelion: 'Make a wish; everyone here is leaving on one.',
  warren: 'Wipe your feet. All four.',
  fernGully: 'Giant ferns, one still deciding whether to get up.',
  reeds: 'First light, soft mud, and no straight lines.',
  penguins: 'A bright cold shore, and half the colony in the way.',
  geysers: 'The ground clears its throat every hour.',
  sunflower: 'It turns to look at you. Be polite.',
  saltCave: 'All pink, all square corners, over water like glass.',
  oasis: 'Palms, a pool, and a striped tent in the shade.',
  tea: 'Green steps in the mist, and the tea already made.',
  bamboo: 'Taller every time you look up.',
  moonJelly: 'Open water at night, lit by the guests.',
  sett: 'Bunks, quilts, and one good lamp.',
  duckweed: 'Half above the water, half below it, green on top.',
  frozenRiver: 'The river is resting. Walk softly.',
  sundews: 'Sticky red suns, every hair with its bead.',
  redwood: 'One tree, or at least the bottom corner of it.',
  newYear: 'Three, two, one, everyone out of bed.',
  heartGarden: 'Plant one kind word, water weekly.',
  eggMeadow: 'Somebody hid the eggs. Somebody hid in the eggs.',
  midsummer: 'The longest day, kept up past its bedtime.',
  pumpkinNight: 'The scariest thing here is the bedtime.',
};

/** Where "Something is rustling ..." happens; every other place reads "in the <place>". */
export const WHERE: Record<string, string> = {
  burrow: 'under the roots', hive: 'inside the hive', falls: 'behind the waterfall', tulip: 'inside a tulip', toadstool: 'under a toadstool',
  rainbowEnd: 'at the rainbow’s end', aurora: 'under the northern lights', oasis: 'at the oasis', volcano: 'by the ember springs', web: 'by the dewdrop web',
  mangrove: 'among the mangrove roots', obsidian: 'by the obsidian lake', undergroundFalls: 'by the underground falls', whaleFall: 'at the whale fall',
  steppingStones: 'by the stepping-stone stream', rainbowSpring: 'by the rainbow spring', waterhole: 'at the savanna waterhole', riverBend: 'at the river bend',
  sandstoneArch: 'under the sandstone arch', lichenBoulders: 'among the lichen boulders', campfire: 'by the campfire', cavePearls: 'among the cave pearls',
  sunflower: 'in a sunflower’s face', bluebells: 'in the bluebells', newYear: 'under the New Year fireworks', midsummer: 'by the midsummer bonfire', pumpkinNight: 'on lantern pumpkin night',
  ...Object.fromEntries(
    ([['clouds', 'cloud island'], ['blackBeach', 'black sand beach'], ['penguins', 'penguin beach'], ['swallows', 'swallow nest cliff'], ['leafVein', 'leaf vein road'], ['frozenRiver', 'frozen river'], ['alpine', 'alpine peak'], ['saltFlat', 'salt flat'], ['baobab', 'baobab plain'], ['basalt', 'basalt steps'], ['windmill', 'windmill hill'], ['vineBridge', 'vine bridge'], ['bulrushIsland', 'bulrush island'], ['mushroomStairs', 'mushroom staircase'], ['beaverDam', 'beaver dam steps'], ['skiSlope', 'ski slope'], ['copperCliffs', 'copper cliffs'], ['floatingIslands', 'floating islands'], ['cloudDeck', 'sunset cloud deck'], ['pumiceShore', 'pumice shore'], ['termitePlain', 'termite mound plain'], ['lighthouse', 'lighthouse rock'], ['reindeerPlain', 'reindeer moss plain'], ['tea', 'tea terraces']] as const).map(([key, words]) => [key, `on the ${words}`])
  ),
};

/** What each kind of world leaves behind: a yard prop in its colors, a gift, and what drifts through the air. */
export const REALMS: Record<string, { keepsake: string; gift: string; air: string }> = {
  'Sea': { keepsake: 'shell', gift: 'shells', air: 'mote' },
  'Sky': { keepsake: 'flowers', gift: 'bunting', air: 'mote' },
  'Underground': { keepsake: 'mushroom', gift: 'toadstool', air: 'mote' },
  'Old forest': { keepsake: 'tree', gift: 'pinecones', air: 'leaf' },
  'Still water': { keepsake: 'reeds', gift: 'lantern', air: 'butterfly' },
  'Snow and ice': { keepsake: 'pine', gift: 'pinecones', air: 'mote' },
  'Fire and stone': { keepsake: 'stone', gift: 'lantern', air: 'mote' },
  'Tiny world': { keepsake: 'flowers', gift: 'honeypot', air: 'butterfly' },
  'Caves and crystals': { keepsake: 'crystal', gift: 'crystals', air: 'firefly' },
  'Dry lands': { keepsake: 'cactus', gift: 'cactus', air: 'mote' },
  'Fields and gardens': { keepsake: 'berrybush', gift: 'flowerpot', air: 'butterfly' },
  'Jungle': { keepsake: 'tree', gift: 'flowerpot', air: 'firefly' },
  'Special days': { keepsake: 'lantern', gift: 'bunting', air: 'firefly' },
};

/** The rarest visitors. Special days are always legendary. */
export const LEGENDARY = ['starField', 'amber', 'snowGlobe', 'rainbowEnd', 'crystalBall', 'deepTrench'];
export const RARE = ['aurora', 'cave', 'blackBeach', 'orchid', 'moonJelly', 'temple', 'obsidian', 'fairyRing', 'echoChamber', 'sunkenShip', 'selenite', 'whaleFall', 'moonHammock', 'opalSeam', 'cloudDeck', 'cavePearls'];
