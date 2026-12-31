/**
 * The year of worlds: 365 places, each with one animal nookling.
 * One line each: place, animal, name. Twelve kinds of world with thirty
 * places, plus five special days. The order here is not the calendar.
 * The first 12 of each kind, one more and the special days are drawn (150 in
 * all, ADR 0049); the rest are ideas for later.
 */
export type Entry = { realm: string; place: string; animal: string; name: string };

const LISTS: Record<string, string> = {
  'Sea': `Kelp forest, sea otter, Ollopod
Coral garden, seahorse, Curlique
Tide pool, hermit crab, Pinchley
Moon jelly drift, baby octopus, Inkabel
Mangrove roots, mudskipper, Flopkin
Sea cave, puffin, Bobbeak
Sunken ship, pufferfish, Spikelet
Whale fall, isopod, Rollomer
Seagrass meadow, manatee calf, Dugalo
Giant clam bed, clownfish, Tangerlo
Deep trench, anglerfish, Glimsy
Lighthouse rock, gull chick, Skreel
Sandbar at low tide, sandpiper, Teetle
Iceberg underside, narwhal calf, Spirelle
Anemone field, cleaner shrimp, Prawnella
Sardine swirl, dolphin calf, Splishet
Pearl farm, oyster catcher, Nacrey
Message in a bottle, sea slug, Slurple
Coconut island, coconut crab, Kokomo
Harbor ropes, harbor seal, Bargley
Driftwood beach, sanderling, Skitterin
Blue hole, eagle ray, Winglet
Sponge towers, cuttlefish, Cuttlebee
Storm swell, petrel, Petrelo
Sargasso raft, sea turtle, Paddlewick
Hydrothermal vents, yeti crab, Fuzzlow
Cockle shore, shore crab, Sidlow
Glowing bay, firefly squid, Sparquid
Sea stack arch, cormorant, Cormelot
Starfish cove, sea urchin, Prickabee`,
  'Sky': `Cloud island, long-tailed tit, Flurrit
Swallow nest cliff, swallow, Swoopet
Dandelion drift, ladybird, Dottabel
Storm cloud, swift, Zipwing
Kite-high treetops, flying squirrel, Glidget
Star field, luna moth, Lunelle
Rainbow's end, parakeet, Prismo
Hot-air balloon basket, dove, Coobert
Crescent moon hammock, moon rabbit, Mochiko
Floating islands, macaw, Tropo
Sunset cloud deck, crane chick, Cranberry
Snow cloud, snow bunting, Buntling
Mountain updraft, condor chick, Loftus
Kite festival, kestrel, Kestabel
Church bell tower, jackdaw, Jackadoo
Meteor shower, nightjar, Jarrow
Chimney tops, stork chick, Storkum
Treehouse village, magpie, Magsy
Paper lantern sky, firefly, Glintern
Cirrus feathers, tern, Ternabee
Windmill sails, starling chick, Whirlo
Rooftop dovecote, pigeon, Pidgewick
Cherry petal wind, white-eye bird, Petalou
Dawn chorus wires, finch, Finchley
Eagle eyrie, eaglet, Aerlin
Planet rings, orbiting beetle, Orbitle
Thermal spiral, butterfly, Flitterby
Weather vane, rooster chick, Cockadoo
Milky Way river, swan cygnet, Cygnella
Eclipse sky, crow, Corvin`,
  'Underground': `Under the roots, star-nosed mole, Delvin
Ant city, leafcutter ant, Anthea
Rabbit warren, rabbit, Warrick
Badger sett, badger cub, Brockley
Truffle hollow, hedgehog, Trufflo
Fossil bed, pill bug, Tuckaroo
Cicada nursery, cicada nymph, Hummock
Prairie dog town, prairie dog, Yippet
Worm tunnels, earthworm, Wrigley
Mole rat halls, naked mole rat, Nubbins
Fox den, fox cub, Foxglen
Bulb cellar, vole, Tuliver
Wombat burrow, wombat, Wombley
Buried treasure, scarab, Scarabelle
Old mine cart, canary, Canarino
Root cellar jars, house mouse, Pantrick
Kiwi burrow, kiwi, Kiwabel
Termite cathedral, aardvark, Aardlow
Onion patch below, mole cricket, Chirrock
Peanut plot below, kangaroo rat, Peanibb
Buried temple, burrowing owl, Digsby
Mycelium web, springtail, Sproink
Clay banks, bee-eater, Beeka
Potato field below, potato beetle, Spudley
Echidna dugout, echidna, Quillow
Buried teapot, bumblebee queen, Teaby
Armadillo tunnel, armadillo, Armando
Pangolin den, pangolin, Pangolo
Marble bank, marmot, Marmaduke
Winter den, bear cub, Snoozle`,
  'Old forest': `Moonlit oak, little owl, Hushwing
Fallen giant, chipmunk, Chippance
Fern gully, shrew, Shrewla
Fairy ring, dormouse, Dozer
Woodpecker wall, woodpecker, Tappity
Misty pines, pine marten, Martlet
Redwood hollow, banana slug, Bananoo
Stepping-stone stream, wood frog, Croakley
Bluebell carpet, fawn, Speckla
Autumn maples, red squirrel, Russet
Mushroom staircase, toad, Toadimus
Lichen boulders, glass lizard, Lichette
Charcoal clearing, robin chick, Cinderella
Bramble tunnel, wren chick, Brambo
Birch bark curls, moose calf, Moosely
Snowdrop dell, blackbird, Merlow
Holly thicket, waxwing, Waxley
Ivy ruins, slow worm, Ivor
Log bridge, raccoon, Rascoon
Beech cathedral, jay, Jaybee
Beard-moss swamp, opossum, Possley
Hazel coppice, nuthatch, Hatchet
Pinecone drift, crossbill, Crossby
Carved stump village, stag beetle, Staggle
Elderflower glade, polecat, Elderic
Wolf ridge, wolf pup, Howlet
Forest library tree, bookworm moth, Papelle
Rain-soaked alders, salamander, Alderby
Acorn harvest, wild boar piglet, Hoggle
Witch hazel hollow, black cat, Hexley`,
  'Still water': `Lotus pond, tree frog, Ribbert
Beaver lodge, beaver kit, Lodgely
Reed maze, water vole, Reedle
Duckweed cove, duckling, Quackle
Bog of sundews, newt, Newtella
Foggy marsh, heron chick, Heronimo
Bulrush island, moorhen chick, Moorella
Willow curtain, kingfisher, Fishbert
Stone garden pool, koi, Koiko
Cranberry bog, sandhill crane, Bogsby
Beaver dam steps, muskrat, Muskadel
Rowing boat, swan, Swanley
Paper boat puddle, pond skater, Skimmy
Frogspawn shallows, tadpole, Wiggletad
Water lily night, axolotl, Axabel
Flooded forest, river dolphin, Botolo
Old canal lock, grebe, Grebekah
Mossy well, crested newt, Wellby
Bird bath, sparrow, Splashow
Iris bank, damselfly, Irisol
Jetty at dawn, otter cub, Dockley
Crocodile lagoon, crocodile hatchling, Snapling
Capybara springs, capybara, Capybo
Papyrus marsh, shoebill chick, Shoebert
Peat pools, raft spider, Peatrice
Terrapin log, terrapin, Terrabel
Waterwheel pool, dipper, Dipsy
Oxbow lake, platypus, Platterby
Teacup pond, water snail, Snailor
Mirror lake, loon, Loonelle`,
  'Snow and ice': `Northern lights, harp seal pup, Snowbell
Ice cave, arctic fox, Frostine
Penguin beach, penguin chick, Waddlow
Frozen river, ermine, Ermintrude
Alpine peak, pika, Pikabel
Snowy birches, snowshoe hare, Hareld
Igloo village, husky pup, Huskins
Glacier blue, polar bear cub, Bjornie
Snow globe town, snow mouse, Globert
Frozen waterfall, snow leopard cub, Leopolda
Ski slope, ptarmigan, Ptarmy
Reindeer moss plain, reindeer calf, Rudella
Icicle eaves, snow sparrow, Iciclette
Snowman meadow, cardinal, Cardamon
Hot spring in snow, snow monkey, Yukimo
Tundra bloom, lemming, Lemmy
Ice floe, walrus calf, Walrusty
Snowed-in cabin, tabby kitten, Mittenby
Frost flower field, winter moth, Rimelle
Antarctic night, emperor penguin, Emperette
Frozen lake skaters, musk ox calf, Muskoxy
Snowy owl tundra, snowy owl, Alabastra
Crevasse bridge, snow petrel, Crevette
Ice castle, ice worm, Icicley
Avalanche pines, wolverine, Wolverley
Sled trail, malamute pup, Musher
Frosted window, bullfinch, Bullifinch
Snow fort, stoat, Stoatley
Winter market, reindeer mouse, Nutmeg
Yak pass, yak calf, Yakkety`,
  'Fire and stone': `Ember springs, fire salamander, Cindle
Black sand beach, turtle hatchling, Tidder
Geyser field, bison calf, Bisonette
Basalt steps, rock hyrax, Hyraxel
Obsidian lake, dragonfly, Obsidia
Ash garden, sunbird, Ashling
Lava tube, blind cricket, Magmelo
Rainbow spring, painted lizard, Spectro
Smoking crater, iguana, Iguanabel
Pumice shore, booby bird, Pumicia
Copper cliffs, ibex kid, Ibexley
Campfire ring, raccoon dog, Tanukio
Blacksmith forge, fire beetle, Forgewin
Mud pots, warthog piglet, Mudwig
Red lava falls, phoenix chick, Phoenixie
Stone circle, hare, Harewin
Marble quarry, wall lizard, Quarrel
Balancing rocks, bighorn lamb, Teeterby
Dragon bones, skink, Skinkley
Kiln yard, robin mouse, Kilner
Sulfur terraces, brine fly, Sulfie
Lava rock tide pools, marine iguana, Brinley
Petrified forest, horned lizard, Petrafina
Volcano garden, honeycreeper, Creepette
Cinder cone, pocket mouse, Cinderby
Hoodoo spires, cliff swallow, Hoodabel
Cooling lava plain, lava heron, Heronby
Meteor crater, tardigrade, Tardibelle
Slate mountain, mountain goat kid, Slatery
Lantern caldera, glow beetle, Calderon`,
  'Tiny world': `Inside the hive, honeybee, Humbry
Dewdrop web, jumping spider, Hopsilk
Sunflower face, bumblebee, Bumbert
Inside a tulip, hoverfly, Hoverlyn
Moss jungle, snail, Whorlow
Strawberry patch, field cricket, Berrick
Leaf vein road, caterpillar, Munchley
Under a toadstool, woodlouse, Loushka
Bookshelf canyon, silverfish, Sylvester
Button box, moth, Buttonia
Teacup garden, garden spider, Teasel
Windowsill jungle, mealybug, Sillabel
Sugar bowl, sugar ant, Sugarloo
Pea pod, pea weevil, Peasley
Inside an apple, apple grub, Appleton
Snail shell house, dwarf hamster, Hamlin
Clover forest, leafhopper, Cloverly
Picnic blanket, black ant, Picnico
Raindrop leaf, tree hopper, Hopperling
Foxglove tower, carder bee, Foxabel
Pocket of a coat, pygmy shrew, Pocketta
Music box, cicada, Melodine
Cactus flower, cactus wren, Spindra
Seed packet shed, seed bug, Seedrick
Thimble town, thimble mouse, Stitchlow
Butterfly meadow, monarch butterfly, Monarcha
Cocoon branch, silkworm, Silkamore
Bark beetle galleries, bark beetle, Etchley
Honey jar, wasp, Waspinella
Dollhouse attic, attic mouse, Attica`,
  'Caves and crystals': `Geode cave, fruit bat, Flittle
Glow-worm tunnel, cave cricket, Chirabel
Salt cavern, olm, Olmo
Amber vault, gecko, Ambrose
Underground falls, blind fish, Finnow
Echo chamber, swiftlet, Echola
Selenite swords, cave spider, Selenie
Painted cave, aurochs calf, Ochrelle
Mushroom grotto, glow snail, Lumello
Opal seam, opal beetle, Opaline
Crystal ball room, chinchilla, Chinchabel
Cave pearls, crayfish, Clawdia
Ruby hollow, ruby mouse, Rubina
Stalactite organ, horseshoe bat, Organelo
Emerald lake, cave shrimp, Emmeral
Quartz garden, white scorpion, Quartzley
Ice crystal cave, snow bat, Glacielle
Sunbeam chamber, cave swallow, Beamish
Gold vein, pack rat, Nuggets
Turquoise mine, collared lizard, Turquino
Moonmilk cave, white moth, Moonette
Fluorite steps, cave beetle, Fluorin
Dragon hoard, dragonet, Hoardley
Lost lantern, ghost bat, Lanternix
Amethyst cathedral, violet frog, Amethie
Pyrite cubes, brass beetle, Pyrabel
Whispering well, cave salamander, Whisperlin
Garnet cliffs, garnet newt, Garnetta
Sinkhole garden, tree kangaroo, Sinkabel
Labradorite night, starling moth, Labrielle`,
  'Dry lands': `Red canyon, jerboa, Skittabo
Dune sea, sand cat, Sandrina
Oasis, chameleon, Chamelo
Baobab plain, meerkat, Meerabel
Salt flat, flamingo chick, Flaminka
Night desert, elf owl, Elfowl
Cactus garden, hummingbird moth, Cactabel
Acacia shade, giraffe calf, Girabel
Savanna waterhole, elephant calf, Trunkle
Termite mound plain, bat-eared fox, Earlow
Sandstone arch, roadrunner, Beepley
Desert bloom, desert tortoise, Tortellina
Ghost town, tumbleweed mouse, Tumblewyn
Pyramid steps, sphynx kitten, Sphinxie
Caravan camp, camel calf, Camelot
Tall grass sea, lion cub, Leonello
Joshua trees, kit fox, Joshling
Kopje rocks, dik-dik, Dikabel
Outback red rock, joey, Hopalong
Eucalyptus stand, koala, Eucaline
Spinifex plain, thorny devil, Thornley
Date palm grove, desert hedgehog, Datelyn
Dry riverbed, gazelle fawn, Gazella
Mirage lake, ostrich chick, Ostrabel
Singing dunes, golden mole, Hummole
Prickly pear hill, peccary, Peccabel
Sand waterfall, sidewinder, Sidewyn
Pampas grass, guinea pig, Pampasso
Quiver trees, sociable weaver, Weavabel
Badlands stripes, black-footed ferret, Ferriss`,
  'Fields and gardens': `Pumpkin harvest, harvest mouse, Wheatle
Lavender rows, hummingbird, Hummlin
Tea terraces, wren, Teawren
Orchard in bloom, robin, Rosalind
Rice paddies, rice frog, Paddle
Windmill hill, lamb, Lambkin
Hay bale field, barn cat, Haywick
Vegetable patch, bunny kit, Radisha
Scarecrow corner, crow chick, Strawbert
Tulip fields, dachshund pup, Tulipup
Greenhouse, tree snail, Glasswin
Vineyard, starling, Vinnie
Chicken yard, chick, Peepsy
Duck pond farm, gosling, Goslow
Poppy field, field mouse, Poppet
Wildflower verge, goldfinch, Vergil
Hedge maze, peacock chick, Peacabel
Rose arbor, rose chafer, Rosebud
Allotment shed, toadlet, Shedwin
Beehive orchard, bee fly, Orchardo
Barn loft, barn owl, Lofty
Lily garden, butterfly koi, Lilikoi
Wheat at sunset, skylark, Larkin
Melon patch, fennec, Melonie
Zen garden, tanuki pup, Zenko
Snowdrop lawn, polecat kit, Dropsy
Pig meadow, piglet, Truffles
Alpaca hill, alpaca, Alpacino
Laundry line garden, blue tit, Pegsworth
Garden pond gnome, goldfish, Gnomeo`,
  'Jungle': `Behind the waterfall, red panda, Rumbun
Orchid canopy, dart frog, Dartle
Bamboo grove, panda cub, Bambette
Sunken temple, leaf-tailed gecko, Templeton
Banana leaf tent, white bat, Bananabelle
Vine bridge, baby sloth, Slowbert
Kapok crown, toucan, Tookie
Bromeliad cup, tiny treefrog, Bromley
Monsoon forest, tiger cub, Tigelo
River bend, hoatzin chick, Hoatley
Cacao grove, agouti, Cocoa
Strangler fig, slow loris, Lorelei
Giant water lily river, jacana, Jacabel
Army ant trail, tamandua, Tamando
Cloud forest, quetzal, Quetzie
Mossy idol, squirrel monkey, Monkeen
Passionflower vine, heliconia butterfly, Passia
Pitcher plant slope, tree shrew, Pitchley
Hibiscus thicket, sunbird chick, Hibby
Mango tree, lemur, Lemuriel
Rafflesia glade, tapir calf, Tapioca
Glowing fungus jungle, tarsier, Tarsabel
Cassowary path, cassowary chick, Cassidy
Rope swing pool, marmoset, Marmalade
Leaf litter floor, leaf insect, Leafabel
Rubber tree rain, glass frog, Vitrelle
Treetop village, bushbaby, Galago
Palm frond nest, orangutan baby, Orangelo
Black lagoon, caiman hatchling, Caimanie
Fern tree valley, bird of paradise, Paradiso`,
  'Special days': `New Year fireworks, snow finch, Fizzabel
Heart garden, lovebird, Lovelyn
Painted egg meadow, bilby, Easterby
Midsummer bonfire, glow moth, Solstina
Lantern pumpkin night, vampire bat, Batrick`,
};

export const YEAR: readonly Entry[] = Object.entries(LISTS).flatMap(([realm, list]) => list.split('\n').map((row) => {
  const [place = '', animal = '', name = ''] = row.split(', ');
  return { realm, place, animal, name };
}));
