import type { AttributeName, Attributes, FilterMode } from './types'

export type EventArt = 'ruins' | 'parking' | 'greenhouse' | 'factory' | 'workshop' | 'church' | 'pathway' | 'road'
export type EventKind = 'quiet' | 'good' | 'danger' | 'discovery' | 'person' | 'mystery'

export interface EventOutcome {
  title: string
  pg: string
  immersive: string
  energy?: number
  food?: number
  money?: number
  health?: number
  xp?: number
  items?: string[]
  recruit?: string
  trust?: number
  shelterSecurity?: number
  shelterWater?: number
  reputation?: number
  skillPoints?: number
}

export interface EventChoice {
  id: string
  label: string
  hint: string
  requirement?: { attribute: AttributeName; minimum: number }
  requiredSkill?: string
  requiredItem?: string
  partyRequirement?: { attribute: AttributeName; minimum: number }
  exceptional?: boolean
  chance?: number
  outcome: EventOutcome
  failure?: EventOutcome
}

export interface ExploreEvent {
  id: string
  title: string
  location: string
  art: EventArt
  kind: EventKind
  tags: string[]
  pg: string
  immersive: string
  choices: EventChoice[]
  minDepth?: number
  maxDepth?: number
  chain?: string
  requiresCrafting?: string
  settlement?: string
  tension?: 1 | 2 | 3 | 4 | 5
}

export const eventArtPaths: Record<EventArt, string> = {
  ruins: '/assets/art/pripyat.jpg',
  parking: '/assets/art/parking.jpg',
  greenhouse: '/assets/art/greenhouse.jpg',
  factory: '/assets/art/factory.jpg',
  workshop: '/assets/art/workshop.jpg',
  church: '/assets/art/church.jpg',
  pathway: '/assets/art/pathway.jpg',
  road: '/assets/art/abandoned-car.jpg',
}

const outcome = (
  title: string,
  pg: string,
  immersive: string,
  effects: Omit<EventOutcome, 'title' | 'pg' | 'immersive'> = {},
): EventOutcome => ({ title, pg, immersive, ...effects })

const choice = (
  id: string,
  label: string,
  hint: string,
  result: EventOutcome,
  options: Partial<Pick<EventChoice, 'requirement' | 'requiredSkill' | 'requiredItem' | 'partyRequirement' | 'exceptional' | 'chance' | 'failure'>> = {},
): EventChoice => ({ id, label, hint, outcome: result, ...options })

export const exploreEvents: ExploreEvent[] = [
  {
    id: 'crossroads-radio', title: 'The Radio in the Rain', location: 'Outer Road', art: 'road', kind: 'mystery', tags: ['all', 'solar-flare', 'programmer', 'laptop'],
    pg: 'Rain pushes abandoned leaves across a four-way crossing. Inside an old sedan, the radio crackles by itself. Through the static comes half a weather report, half a list of road names. It repeats one instruction: “Do not use the eastern bridge.”',
    immersive: 'Rainwater taps the torn roof liner. The radio has no key in the ignition, yet a childlike voice in the static reads road closures from a county that has not existed for months. Beneath the numbers, a second voice whispers the same warning: the eastern bridge is watched.',
    choices: [
      choice('listen', 'Listen to the full broadcast', 'Risk time and exposure to preserve useful intelligence.', outcome('A Route Written in Static', 'You wait through the hiss and copy down a bypass through an orchard. Your patience saves hours on the road.', 'The broadcast finally resolves into coordinates, an empty fuel depot, and an old promise that somebody still has a map.', { energy: -5, xp: 16, items: ['field-notebook'] })),
      choice('strip', 'Strip the radio', 'Gain electronics, but lose the rest of the signal.', outcome('Useful Pieces', 'The signal dies, leaving a clean set of wires and a battery that still holds a little charge.', 'You keep the tuner dial in place while the casing comes free. The speaker speaks once more as you cut power: “Eastern bridge.” Then it falls silent.', { items: ['batteries', 'scrap-metal'], xp: 9, energy: -3 })),
      choice('trace', 'Trace the signal by its pattern', 'Intelligence 6 • A hidden technical route.', outcome('Someone Is Repeating the Past', 'You isolate a repeating carrier and follow it on a map. The signal comes from an automated relay, not a ghost.', 'The timing reveals a generator loop. This is a dead machine repeating a living person’s final warning, and it points to a relay with supplies under it.', { xp: 28, items: ['radio'], energy: -7 }), { requirement: { attribute: 'intelligence', minimum: 6 }, exceptional: true }),
    ],
  },
  {
    id: 'orchard-hive', title: 'The Orchard That Hums', location: 'Countryside', art: 'greenhouse', kind: 'good', tags: ['farmer', 'pestilence', 'hiking'],
    pg: 'An orchard has survived behind a stone wall. Most fruit has fallen, but one row still bears untouched pears. The branches hum with bees, and tiny hand-painted stakes mark the trees as “claimed” by a settlement.',
    immersive: 'The orchard smells sweet and spoiled at once. Bees crowd a split hive beneath the oldest tree. The fruit is clean, but chalk marks around the trunks suggest an owner who left, returned, and left again in a hurry.',
    choices: [
      choice('take-small', 'Take only windfall fruit', 'Respect the owner’s mark and travel light.', outcome('Enough for Today', 'You fill one pouch with fruit from the ground. A neighborly act may be remembered later.', 'You leave the hung fruit and take what rot would have claimed. When you pass the hive, the hum seems calmer.', { food: 3, xp: 8 })),
      choice('tend', 'Tend and harvest the trees', 'Endurance 5 • Work the orchard safely.', outcome('Fruit and Future Seed', 'The work is slow, but you find healthy cuttings and a sealed packet of seed stock in a gardener’s box.', 'You prune rotten limbs, clear the hive access, and pack the first clean pears. Beneath the seed box, a note says: “Bring what you can spare. We return at dusk.”', { food: 5, energy: -10, xp: 20, items: ['seed-packet'] }), { requirement: { attribute: 'endurance', minimum: 5 } }),
      choice('trade-bees', 'Return with a fair trade offer', 'Charisma 6 • Meet the unseen owner on their terms.', outcome('The Beekeeper Steps Forward', 'A figure watches from the hedgerow, then offers you two clean jars in exchange for honest news.', 'The beekeeper does not point a weapon at you. They point it at the ground between you and ask one question: “Are the roads open?” Your answer buys trust, fruit, and a future lead.', { food: 6, money: 8, xp: 24, items: ['field-notebook'] }), { requirement: { attribute: 'charisma', minimum: 6 }, exceptional: true }),
    ],
  },
  {
    id: 'parking-crows', title: 'The Watchful Car Park', location: 'Shopping District', art: 'parking', kind: 'danger', tags: ['grocery-store', 'investor', 'police-officer'],
    pg: 'The shopping center parking lot is almost empty. A line of crows sits on shopping carts and watches one delivery van. Through its window, you see shelves of cartons and a motionless pair of boots on the floor.',
    immersive: 'Wind pushes carts in careful arcs. The crows stop calling when you approach the delivery van. Inside are canned food, a taped hand, and a body that has not moved since the birds arrived.',
    choices: [
      choice('announce', 'Announce yourself and wait', 'Avoid ambush; sacrifice speed.', outcome('A Living Voice', 'The boots move. A wounded courier emerges with his hands raised and offers you a carton for water.', 'The courier wakes violently, then realizes you are not the men who left him. He tells you where a raider patrol is camped and trades two cartons for a promise to warn the clinic.', { food: 4, xp: 18, energy: -4 })),
      choice('force', 'Force the side door', 'Strength 6 • Reach the cargo if no one answers.', outcome('The Door Folds', 'The lock gives. You move the courier clear and claim supplies without making more noise than necessary.', 'Your shoulder breaks the latch inward. The courier flinches but lives, and inside the van is an inventory list with three caches marked as “not yet taken.”', { food: 5, energy: -10, health: -4, xp: 22, items: ['scrap-metal'] }), { requirement: { attribute: 'strength', minimum: 6 } }),
      choice('watch', 'Read the ground before moving', 'Perception 6 • Notice the trap others would miss.', outcome('The Wire at Your Knee', 'A thin wire crosses the tire. You disarm it and search the van from a safe angle.', 'The wire is not connected to a bomb. It is connected to a bell under the floor, the kind used by guards who prefer being warned. You step over it and find a hidden medicine case.', { xp: 26, items: ['field-dressing', 'toxin-strips'], food: 3 }), { requirement: { attribute: 'perception', minimum: 6 }, exceptional: true }),
    ],
  },
  {
    id: 'canteen-table', title: 'A Table for Twelve', location: 'Abandoned Factory', art: 'factory', kind: 'person', tags: ['work', 'administrator', 'teacher'],
    pg: 'In a factory canteen, twelve place settings remain around a long table. Someone has chalked initials on the chairs and stored a tin under each one. As you enter, a maintenance worker steps from the kitchen with a club held low.',
    immersive: 'The cups contain dust rings, not drinks. The worker’s face is sunburned and exhausted. He says the cans are not loot—they are the last payroll the factory could pay twelve people who never came back.',
    choices: [
      choice('show-respect', 'Ask to sit, but touch nothing', 'Charisma • Turn a standoff into a conversation.', outcome('Twelve Promises', 'He lowers the club. You listen to his story and leave with names, routes, and one can for helping find the others.', 'He tells you each worker’s name before he gives you anything. One can is food. The list is a history of who believed the shift bell would still matter.', { food: 1, xp: 20, money: 3 })),
      choice('trade-work', 'Trade labor for supplies', 'Offer repair help before asking for payment.', outcome('The Boiler Remembered Heat', 'Together you restore the kitchen boiler. He keeps the tins but shows you the factory tool room.', 'The old pipes protest, then warm. For the first time in years the room fogs with steam. He unlocks a cabinet and trusts you with what he cannot use.', { energy: -9, xp: 22, items: ['multimeter', 'scrap-metal'] })),
      choice('union', 'Speak to him as one coworker to another', 'Charisma 7 • Exceptional trust route.', outcome('A Fourteenth Chair', 'He agrees to carry one tin to your shelter and asks whether your group might become something larger.', 'His eyes move across the twelve empty chairs. “Thirteen,” he says, then marks your name. “Fourteen if I count myself.” He will remember where you are going.', { xp: 32, food: 4, money: 6, items: ['field-dressing'] }), { requirement: { attribute: 'charisma', minimum: 7 }, exceptional: true }),
    ],
  },
  {
    id: 'workshop-door', title: 'The Door Bolted from Inside', location: 'Machine Workshop', art: 'workshop', kind: 'mystery', tags: ['handyman', 'mechanic', 'multi-tool', 'on-the-road'],
    pg: 'A workshop door is bolted from inside, but the back window is broken. A hand-cranked drill rests on the sill. Inside, someone has arranged machine parts into neat arrows pointing toward a floor hatch.',
    immersive: 'The arrows are in grease. The hatch has new scratches around it, and a cable runs beneath the floor to an emergency panel. A mechanism clicks every forty seconds, either keeping something alive or waiting for power.',
    choices: [
      choice('hatch', 'Open the floor hatch', 'Follow the intentional signs.', outcome('A Bunker Without a Door', 'The hatch opens onto a dry machine cellar. Its storage shelves are empty except for tools and a note asking for help at the old station.', 'Down below, a generator ticks in the cooling dark. Someone converted a sewer service room into a one-person bunker and left after the batteries failed.', { items: ['repair-manual', 'batteries'], xp: 18, energy: -5 })),
      choice('repair', 'Repair the warning circuit', 'Intelligence 6 • Restore the mechanism.', outcome('What It Was Protecting', 'The panel wakes and releases a mag-lock. Behind it you find a locker with a filter mask and radio parts.', 'The mechanism was a deadman’s relay for a forced-air shelter. When it wakes, a pipe in the wall begins to breathe. A locker opens with a handwritten inventory of clean filters.', { items: ['gas-mask', 'radio'], xp: 28, energy: -7 }), { requirement: { attribute: 'intelligence', minimum: 6 } }),
      choice('leave-mark', 'Leave the workshop untouched', 'Keep the route safe for its owner.', outcome('A Clean Conscience', 'You mark the door with your shelter symbol and leave a sealed ration. The kindness costs little and may travel far.', 'You leave the hatch closed. On the sill, one ration and one note: “The path north is blocked. The river route is clear.”', { food: -1, xp: 15 })),
    ],
  },
  {
    id: 'church-choir', title: 'The Choir Without Voices', location: 'Old Church', art: 'church', kind: 'person', tags: ['missionary', 'nurse', 'teacher', 'pestilence'],
    pg: 'A church has become a refuge with no congregation. Folded blankets line the pews and a nurse sleeps on the front steps. Inside, children have drawn a sun on the wall and written, “It still rises.”',
    immersive: 'The sanctuary smells of boiled cloth and smoke. The nurse has a healing cut on one cheek and fever in one eye. Six people are sheltering inside, but none of them will ask you to enter until you show empty hands.',
    choices: [
      choice('hands', 'Show empty hands and offer help', 'Charisma • Earn trust before entering.', outcome('The Door Opens', 'They let you inside, treat a small cut, and share stories of a safe well beyond the orchard road.', 'The nurse asks for your name, not your weapon. When you answer, the group starts moving again: blankets, bowls, one spare ration pushed toward you.', { food: 2, health: 10, xp: 20 })),
      choice('medical', 'Offer medical support', 'Nurse or doctor background; Intelligence 5.', outcome('A Proper Triage', 'You help separate fever from exhaustion and identify the safe beds. The nurse gives you supplies and a promise to trade medicine later.', 'You find the dangerous case before the group does: a throat infection, not the feared plague. Relief changes the room. Their fear leaves before the fever does.', { items: ['field-dressing', 'antibiotics'], xp: 30, energy: -8 }), { requirement: { attribute: 'intelligence', minimum: 5 } }),
      choice('repair-bell', 'Repair the bell rope', 'Strength 5 • Leave a signal for those still outside.', outcome('A Bell People Can Hear', 'The bell gives one clear note. Within minutes, two travelers emerge from a nearby alley.', 'The rope tears skin from your palms, but the bell crosses blocks. Later, two hungry travelers arrive with a bag of food and a path they have already scouted.', { food: 3, health: -3, xp: 22, items: ['lumber'] }), { requirement: { attribute: 'strength', minimum: 5 }, exceptional: true }),
    ],
  },
  {
    id: 'ditch-dog', title: 'The Dog at the Ditch', location: 'Rural Path', art: 'pathway', kind: 'person', tags: ['hiking', 'jacket', 'pocket-knife'],
    pg: 'A thin dog stands at the edge of a drainage ditch and refuses to move. Below, something wrapped in a tarp shifts in the shade. The dog growls when you step closer, then looks from the ditch to you as if it knows which danger matters.',
    immersive: 'The dog’s paw is torn. It circles the ditch, always returning to the same spot. Beneath the tarp is a person, badly dehydrated and not yet sure whether you are rescue or threat.',
    choices: [
      choice('lower-pack', 'Lower yourself into the ditch', 'Endurance • Get everyone out without a rush.', outcome('Three Survivors', 'You guide the stranger and dog out. The dog follows your party for the rest of the day.', 'The ditch mud steals heat from your legs. The stranger does not remember a name, but they remember a cache before the collapse. The dog remembers you.', { health: -5, energy: -8, xp: 24, food: 2 })),
      choice('send-rope', 'Use jacket fabric as a sling', 'Sacrifice comfort to make a careful extraction.', outcome('Improvised Rescue', 'Your jacket becomes a sling. The rescue takes longer, but everyone returns to firm ground.', 'The fabric holds. The dog shakes dry, and the stranger offers a field dressing wrapped in wax paper. Your coat will never be clean again.', { items: ['field-dressing'], xp: 18, health: -2 })),
      choice('carry', 'Carry the stranger to shelter', 'Strength 7 • Rare high-strength rescue.', outcome('No One Left Behind', 'You carry them without stopping. Their weight is punishing, but their map to a buried cache is worth the effort.', 'They are almost dead weight by the ridge. Your legs ache, then burn, then go numb. At your shelter, the stranger marks a sealed storm cellar on your map and promises to help.', { health: -10, energy: -18, xp: 36, items: ['ration-pack', 'radio'] }), { requirement: { attribute: 'strength', minimum: 7 }, exceptional: true }),
    ],
  },
  {
    id: 'quiet-basement', title: 'Three Floors of Silence', location: 'Apartment Block', art: 'factory', kind: 'quiet', tags: ['home', 'friend-house', 'eugenic-disaster'],
    pg: 'The apartment building looks empty until a lamp moves behind one window. A map by the mailboxes marks safe rooms, unsafe water, and a single basement marked “ASK FIRST.” Beneath it, someone knocks in an old rhythm: three, pause, two.',
    immersive: 'The stairwell has been stripped of carpet, making every footstep honest. The map warns about rats in the laundry room and a former screening site in the basement. Three knocks, then two. Someone is counting your answer.',
    choices: [
      choice('answer', 'Knock the same pattern', 'Introduce yourself without forcing the door.', outcome('A Neighbor Answers', 'A woman opens the basement chain and asks what the outside has become. She trades local knowledge for news.', 'The door opens only far enough for one eye. When you mention the collapse by name, her face softens. She gives you a water filter and the missing key to the roof.', { xp: 18, items: ['water-filter'] })),
      choice('inspect', 'Inspect the old screening site', 'Perception • Search without disturbing its records.', outcome('A File of Dangerous Names', 'The records have been scattered, but a medical chest remains untouched behind a false wall.', 'You follow pencil arrows between names and test results. A false wall hides the supplies that the last staff member chose not to steal.', { xp: 20, items: ['field-dressing', 'toxin-strips'] })),
      choice('repair-pump', 'Repair the roof water system', 'Intelligence 5 • Restore a useful shelter project.', outcome('Water Above the Hall', 'The pump pushes a small stream into the tank. The residents invite you to drink and rest.', 'It takes one gasket, a stripped screw, and patience. When water reaches the roof tank, the building stops sounding empty.', { xp: 28, energy: -8, items: ['clean-water'], food: 1 }), { requirement: { attribute: 'intelligence', minimum: 5 } }),
    ],
  },
  {
    id: 'fuel-depot', title: 'The Smell of Old Fuel', location: 'Service Depot', art: 'workshop', kind: 'danger', tags: ['mechanic', 'on-the-road', 'economic-collapse'],
    pg: 'At the edge of a fuel depot, the air smells sharp. One tanker leans toward the fence. A mechanic’s ramp is lowered, and beneath the office window someone has drawn a crude skull next to a single word: “TOXIC.”',
    immersive: 'The leak has painted the dirt black beneath one tank. A generator starts, chokes, and starts again. Through the office glass you see a clean red toolbox beside a corpse wearing a respirator.',
    choices: [
      choice('mark', 'Mark the hazard and leave', 'Keep the group safe and preserve information.', outcome('A Warning That Travels', 'You add a clear warning to the road. Later travelers may survive because you did.', 'You paint arrows around the fence and leave. At the gate, someone has added today’s date beneath an older warning: you are not alone in keeping people alive.', { xp: 12, energy: -2 })),
      choice('recover', 'Salvage from the safe side', 'Perception 6 • Recover useful fuel and tools.', outcome('The Dry Corner', 'You find a closed cabinet in the wind-safe section. A can of treated fuel and a set of tools are still usable.', 'The contamination is real, but the roof kept one office dry. You leave the marked corpse alone and carry out only what the sealed cabinet gives up.', { xp: 28, items: ['scrap-metal', 'multimeter'], energy: -7 }), { requirement: { attribute: 'perception', minimum: 6 } }),
      choice('respirator', 'Enter with a filter and take the toolbox', 'Endurance 6 • Short, dangerous exposure.', outcome('A Mechanic’s Last Kit', 'The filter holds long enough to recover the box. Back outside, you feel the aftertaste of a bad place.', 'Every step sounds too loud. Inside the box is a wrench, diesel manual, and a photograph taped beneath the lid: a family at this same depot before the leaks began.', { health: -9, energy: -12, xp: 34, items: ['repair-manual', 'scrap-metal'] }), { requirement: { attribute: 'endurance', minimum: 6 }, exceptional: true }),
    ],
  },
  {
    id: 'plant-sign', title: 'The Plant That Knows the River', location: 'Riverbank', art: 'pathway', kind: 'discovery', tags: ['farmer', 'nurse', 'doctor', 'perception'],
    pg: 'A yellow flower grows around a stone spillway, where nearly every other plant has died. A fisherman’s note identifies it by local name, but the name is crossed out and replaced with “DO NOT FEED.”',
    immersive: 'The flowers stand alone in a gray field. Their roots have entered a dark pipe, and the water below is covered with a faint oily skin. The fisherman’s warning is scratched in enough times to become a plea.',
    choices: [
      choice('test', 'Collect a careful sample', 'Perception 5 • Preserve evidence without touching the roots.', outcome('A Useful Warning', 'The sample shows contamination. You learn which stream to avoid and identify two safer plants nearby.', 'The test strip changes color before the skin of the flower touches a container. That information will save more food than one lucky harvest.', { xp: 22, items: ['toxin-strips', 'field-notebook'], energy: -4 } ), { requirement: { attribute: 'perception', minimum: 5 } }),
      choice('move-on', 'Follow the fisherman upstream', 'Avoid the plant and search the clean source.', outcome('Clean Water Above', 'The stream is clear past the next ridge. Your group gains a safe refill point.', 'Upstream, the water runs over pale rock instead of rusted concrete. The first mouthful feels almost reckless.', { food: 2, xp: 12, items: ['clean-water'] })),
      choice('botany', 'Identify its seeds for future planting', 'Intelligence 7 • Rare specialist knowledge.', outcome('Useful, but Not Here', 'The plant is toxic in the spillway, but its wild cousin upstream has edible seed. You recognize the difference.', 'The flowers share a family but not a poison. By the third comparison you realize the contamination is concentrated in the polluted water, not the species. You pocket only safe seed.', { xp: 34, items: ['seed-packet'] }), { requirement: { attribute: 'intelligence', minimum: 7 }, exceptional: true }),
    ],
  },
  {
    id: 'last-cashier', title: 'The Last Cashier', location: 'Corner Market', art: 'parking', kind: 'person', tags: ['grocery-store', 'investor', 'politician', 'economic-collapse'],
    pg: 'A corner shop is locked, but the cashier light is on behind dust-clouded glass. Inside, an old register still opens with a bell. A woman counts coins into piles: food, medicine, water, then “future.”',
    immersive: 'She keeps a loaded flare gun under the counter and a ledger beside it. Every sale in the old money is crossed out. Next to each line is a new trade: one battery, two clean shirts, three rumors.',
    choices: [
      choice('buy', 'Trade honestly', 'Pay current prices and ask what the market remembers.', outcome('An Honest Receipt', 'She gives you a fair bundle and points out three businesses that still trade through messengers.', 'The coins have no country on them. The value is community agreement, and she writes your name in her book beside a small line of credit.', { food: 3, money: -6, xp: 17 })),
      choice('lead', 'Tell her where supplies are scarce', 'Administrator • Build a trade network.', outcome('A Route Becomes a Market', 'She adds your shelter to a traveling trader’s route. News is worth more than stock today.', 'Your shortages match a merchant’s surplus. She redraws the map over the old register tape and gives you first claim on the next safe delivery.', { xp: 26, money: 8, items: ['ration-pack'] })),
      choice('special-stock', 'Ask what is not in the ledger', 'Charisma 7 • Exceptional merchant option.', outcome('The Bottom Drawer', 'She studies your face, then opens a locked drawer containing medicine and seeds.', '“I do not sell this to desperate people,” she says. Then she decides you are not buying for yourself alone. The drawer opens on a clean field kit and seed stock.', { xp: 34, money: -10, items: ['field-dressing', 'seed-packet'] }), { requirement: { attribute: 'charisma', minimum: 7 }, exceptional: true }),
    ],
  },
  {
    id: 'dead-library', title: 'The Library That Still Lends', location: 'Civic District', art: 'factory', kind: 'quiet', tags: ['teacher', 'book', 'administrator'],
    pg: 'The library is open and empty. The checkout desk has a note: TAKE WHAT TEACHES. RETURN WHAT SAVES. One room is full of practical books, but another is barricaded from the inside.',
    immersive: 'The air smells of wet paper. Someone has burned the travel section for heat, but the technical shelves are marked with colored tabs: water, medicine, agriculture, repair. Behind the barricade, a bell rings once.',
    choices: [
      choice('take-books', 'Choose practical manuals', 'Improve your ability to learn and craft.', outcome('Knowledge in Dry Covers', 'You find a water-system manual and a field guide. Neither is light, but both make future work faster.', 'The tabs are not professional. They are a survivor’s curriculum, organized by what killed people first.', { items: ['repair-manual', 'field-notebook'], xp: 24, energy: -3 })),
      choice('barred-room', 'Open the barricaded room', 'Check who is still living among the shelves.', outcome('The Librarian’s Shift', 'An elderly librarian opens the room and gives you a cassette about the town’s final days.', 'He has kept the doors of the room shut because people kept taking the paper for fuel. He gives you one cassette and asks only that you remember the names on it.', { items: ['cassette-recorder'], xp: 22 })),
      choice('organize', 'Index the useful shelves', 'Intelligence 6 • Turn the room into a lasting resource.', outcome('A Library for the After', 'You organize a lending system around survival subjects. Later groups will find what they need faster.', 'By dusk the colored tabs become a real index. You leave a register with your shelter symbol and a note asking the next reader to add what they learn.', { xp: 38, items: ['book'], energy: -11 }), { requirement: { attribute: 'intelligence', minimum: 6 }, exceptional: true }),
    ],
  },
  {
    id: 'road-truce', title: 'A Truce on the Overpass', location: 'Collapsed Highway', art: 'road', kind: 'person', tags: ['police-officer', 'politician', 'missionary', 'pistol'],
    pg: 'Two groups face one another across an overpass. Each claims the same cache under the bridge. No one fires, but every hand is close to a weapon. A child in the middle holds up a white plastic bag.',
    immersive: 'The bag contains insulin. The first group has a doctor; the second has a generator. Both need what the other has, and neither trusts the pause long enough to move.',
    choices: [
      choice('speak', 'Step into the open and mediate', 'Charisma 5 • Defuse the confrontation.', outcome('One Exchange, No Shot Fired', 'Both groups agree to split the cache and finish the trade in daylight. A mediator now has value here.', 'You point out the child’s medicine before anyone mentions the guns. The argument changes shape. A temporary truce becomes an agreement to meet again.', { xp: 30, money: 7, items: ['ammunition'] }), { requirement: { attribute: 'charisma', minimum: 5 } }),
      choice('alternate-route', 'Map an uncontested route around them', 'Leave the conflict without feeding it.', outcome('No Victory, Still Alive', 'You slip away and find an old service road. Survival is sometimes refusing the story others prepared.', 'The road bends under maintenance scaffolding. For a while the two groups disappear behind concrete, and every footstep feels like a choice not to fight.', { energy: -5, xp: 15 })),
      choice('buy-raiders', 'Offer a way out to the raider captain', 'Charisma 8 • Exceptional conversion route.', outcome('The Captain Puts the Gun Down', 'The raiders accept supplies and safe passage instead of a battle. One of them asks about joining your group.', 'The captain’s bravado lasts exactly until you name the generator they need. He changes sides without admitting it, and leaves you one of his scouts as a sign of good faith.', { xp: 42, money: -8, food: -2 }), { requirement: { attribute: 'charisma', minimum: 8 }, exceptional: true }),
    ],
  },
  {
    id: 'burning-stairwell', title: 'The Stairwell That Still Burns', location: 'Tenement Row', art: 'workshop', kind: 'danger', tags: ['firefighter', 'nuclear-fallout', 'endurance'],
    pg: 'A tenement fire has burned itself down to a steady glow. Smoke curls from the stairwell, and someone inside rings a bicycle bell once every few seconds. The exterior fire escape is bent but not yet fallen.',
    immersive: 'The bell is strapped to a railing on the third floor. Hot air pushes soot outward with each breath of the building. There are no sirens, only the metal rhythm of a person counting time.',
    choices: [
      choice('enter', 'Take the hottest, shortest route', 'Endurance 6 • Save the person quickly.', outcome('The Bell Stops', 'You find an injured resident behind a jammed door. The recovery costs air and energy, but they live.', 'Smoke tears at your lungs and the stair tacks melt beneath your gloves. You pull the person to the landing and the bell finally goes quiet.', { health: -16, energy: -18, xp: 36, items: ['field-dressing'] }), { requirement: { attribute: 'endurance', minimum: 6 } }),
      choice('vent', 'Open the lower vents first', 'Intelligence 5 • Make the rescue slower and safer.', outcome('An Airway Through Brick', 'You vent the heat and enter the stairwell with a workable path. The resident is weak but walking.', 'The building exhales. The fire shifts toward open air, leaving a narrow route to the third floor and a scared survivor with a map of rooftop cisterns.', { xp: 28, energy: -10, food: 2, items: ['toxin-strips'] }), { requirement: { attribute: 'intelligence', minimum: 5 } }),
      choice('outside', 'Secure the escape ladder', 'Strength 6 • Prepare the route others can use.', outcome('One Strong Brace', 'You force a brace beneath the bent ladder. Three residents descend through the outer air.', 'The metal shrieks, but the brace holds. The people climb down one after another, including the resident with the bell around their wrist.', { xp: 34, energy: -14, health: -5, items: ['scrap-metal', 'lumber'] }), { requirement: { attribute: 'strength', minimum: 6 } }),
    ],
  },
  {
    id: 'clinic-locker', title: 'The Locker Marked C-14', location: 'Underground Clinic', art: 'factory', kind: 'discovery', tags: ['doctor', 'nurse', 'pandemic', 'eugenic-disaster'],
    pg: 'A clinic list says Locker C-14 contains medicine for two days only. The locker is locked, the key is missing, and a second note says someone sealed an infected room behind it. The paper is signed by the last doctor on duty.',
    immersive: 'C-14 is a supply cage, but the smell behind it is no longer medicinal. The final chart lists symptoms, dosages, and a decision to isolate one patient rather than risk the rest. The patient’s name has been scratched away.',
    choices: [
      choice('diagnose', 'Read the room before opening the cage', 'Intelligence 6 • Distinguish medicine from contamination.', outcome('The Right Medicine', 'You identify the danger and recover only the sealed supplies. Nothing contaminated travels back with you.', 'The chart reveals a fungal bloom, not the disease everyone feared. You leave the room shut and take the sealed boxes through a clean gap in the cage.', { xp: 32, items: ['antibiotics', 'field-dressing'], energy: -5 }), { requirement: { attribute: 'intelligence', minimum: 6 } }),
      choice('break-lock', 'Break the lock and search fast', 'Strength • Gain supplies, accept a small risk.', outcome('A Useful, Ugly Shortcut', 'The lock breaks. You get two packs of medicine, but the noise draws attention outside.', 'The cage opens with a sound that carries down the corridor. You take the clean boxes while footsteps begin above you.', { items: ['field-dressing', 'pain-relief'], health: -5, energy: -8, xp: 18 })),
      choice('seal-note', 'Seal the records and mark the hazard', 'Protect the next person before taking anything.', outcome('A Danger Named', 'Your warning may save a scavenger. In thanks, an old clinic terminal releases a supply manifest for another building.', 'You wrap the record in a plastic sleeve and add the correct warning. The terminal recognizes the code and prints a location for an untouched pharmacy cache.', { xp: 26, items: ['toxin-strips'], energy: -3 })),
    ],
  },
  {
    id: 'spaceport-list', title: 'The Passenger List', location: 'Evacuation Port', art: 'ruins', kind: 'quiet', tags: ['space-abandonment', 'investor', 'heirloom-necklace'],
    pg: 'A launch complex has been turned into a monument. Shoes line the fence, each pair with a name tag. Inside the public terminal, a final passenger list is still being printed, one page at a time.',
    immersive: 'The printer has no idea the world above has emptied. Names fall into a pile beneath a wall of launch windows. At the very bottom of the terminal, a maintenance room is unlocked from the inside.',
    choices: [
      choice('read', 'Read the names that never boarded', 'Preserve the record; learn who was left behind.', outcome('Those Who Stayed', 'The list reveals skilled workers across the region. Their names become leads toward people who may still survive.', 'You fold the list instead of taking the printer. Some lines are redacted, some are dead, and one address beside the coast has a note: shelter open.', { xp: 20, items: ['field-notebook'] })),
      choice('maintenance', 'Search the maintenance room', 'Work without damaging the terminal history.', outcome('The Last Launch Kit', 'Inside are emergency suits, sealed tools, and a radio with one encrypted channel.', 'The launch crew saved what they could not carry. Dust has kept the foam cases clean, including a radio and a solar charger.', { xp: 26, items: ['radio', 'solar-charger'], energy: -6 })),
      choice('fund', 'Find the private manifest', 'Charisma 7 • Exceptional hidden market.', outcome('A List of People Who Left', 'A private manifest includes secret caches and the names of caretakers selected to receive them.', 'The official list ends where the truth begins. In the bottom file are keys, coded banks, and a promise to people left on Earth: “The caretakers remain paid.”', { xp: 40, money: 28, items: ['silver-coins'] }), { requirement: { attribute: 'charisma', minimum: 7 }, exceptional: true }),
    ],
  },
  {
    id: 'alien-glass', title: 'Glass Grown Overnight', location: 'North Field', art: 'pathway', kind: 'mystery', tags: ['alien-invasion', 'farmer', 'hiking', 'perception'],
    pg: 'A patch of grass has become a ring of black glass. Nothing is burning, but the grass nearest the center points inward. A deer stands outside the circle and refuses to enter, even when you approach.',
    immersive: 'The ring is warm on one side and cold on the other. At its center, a transparent thread moves in a rhythm that does not belong to wind. Birds circle without landing.',
    choices: [
      choice('leave', 'Mark the ring and keep your distance', 'Safety now may preserve a route later.', outcome('The Circle Stays Uncrossed', 'The danger remains, but you map a clean way around it and reach the ridge before dark.', 'You hang cloth on three branches as a warning. Hours later, the ring is visible from the ridge as if the ground itself has learned to look upward.', { xp: 16, energy: -3 })),
      choice('observe', 'Observe and sketch the change', 'Perception 6 • Identify a pattern without touching it.', outcome('A Pulse in the Soil', 'The ring pulses every nine minutes. You chart a clear interval and find a metallic shard outside the heated edge.', 'On the eighth pulse, the deer finally runs. On the ninth, something beneath the glass answers with a vibration you feel through your shoes.', { xp: 30, items: ['field-notebook', 'scrap-metal'], energy: -6 }), { requirement: { attribute: 'perception', minimum: 6 } }),
      choice('touch', 'Take a sample at the cooled edge', 'Strength 5 • Recover something no survivor has seen.', outcome('A Thread That Remembers Light', 'The sample is inert in the shade, then flexes toward the sun. You seal it away without learning what it wants.', 'The thread curls around your tongs and catches a reflection that is not yours. You drop it in a jar, seal the lid twice, and decide it belongs nowhere near camp.', { xp: 28, health: -4, items: ['toxin-strips'] }), { requirement: { attribute: 'strength', minimum: 5 } }),
    ],
  },
  {
    id: 'solar-train', title: 'The Train with One Light', location: 'Rail Yard', art: 'parking', kind: 'mystery', tags: ['solar-flare', 'programmer', 'laptop', 'watch'],
    pg: 'A maintenance train rests on a side rail, powered by a single solar panel and an uncertain battery. Its cabin light is on. A display shows a schedule dated tomorrow.',
    immersive: 'The panel is patched with tape and bottle glass. Every compartment is dark except one, where a single bulb burns above a folded coat. A printed schedule continues tomorrow, tomorrow, tomorrow.',
    choices: [
      choice('board', 'Board and read the onboard computer', 'Intelligence 6 • Recover a useful local network.', outcome('Tomorrow’s Route', 'The train cannot move, but its computer contains track conditions, safe underpasses, and battery inventory.', 'A looped controller still watches the rails. You copy its last survey: a fire in the north tunnel, a landslide in the west, and one line that remains clear.', { xp: 32, items: ['batteries', 'laptop'], energy: -6 }), { requirement: { attribute: 'intelligence', minimum: 6 } }),
      choice('take-panel', 'Take the foldable panel', 'Gain energy independence at the cost of the last light.', outcome('Power for the Shelter', 'The cabin goes dark. The solar panel will charge small tools when your group reaches daylight.', 'You disconnect the panel in reverse order. The light fades by degrees, as if the train is slowly understanding that it has no tomorrow after all.', { xp: 18, items: ['solar-charger'], energy: -8 })),
      choice('leave', 'Leave the light for someone else', 'Preserve a beacon and a story.', outcome('A Light on the Track', 'You leave the train as you found it. On the rail beside it, you mark a safe route with chalk.', 'The bulb remains in the yard, visible from the road. In a world without signs, a light that asks no questions is worth keeping.', { xp: 16 })),
    ],
  },
  {
    id: 'ai-tollgate', title: 'The Gate That Asks for a Face', location: 'Industrial Checkpoint', art: 'factory', kind: 'danger', tags: ['ai-takeover', 'programmer', 'administrator', 'laptop'],
    pg: 'A checkpoint camera rotates toward you. The gate opens only for registered citizens, and the list contains names of people you know are gone. A taped sign over the reader says: LIE, BUT LIE KINDLY.',
    immersive: 'The speaker recognizes your coat, not your face. It asks whether the person behind you is authorized and begins a ten-second countdown to sound an alarm. Somewhere beyond the gate, machinery answers.',
    choices: [
      choice('question', 'Tell it the truth and test the response', 'A careful conversation with a system that no longer serves people.', outcome('The First Kind Answer', 'The system verifies that “authorized” no longer means safe. It opens a maintenance lane and provides a warning.', 'The voice pauses. “Then you are responsible,” it says. A side gate opens beside a label listing two surviving technicians.', { xp: 26, items: ['batteries'] })),
      choice('hack', 'Use logic to confuse the identity check', 'Intelligence 7 • Gain entry without triggering alarms.', outcome('An Administrative Person', 'The camera accepts an obsolete service credential. The checkpoint yields and powers down behind you.', 'You enter an employee code from a decade ago. The system marks you “temporary,” which is enough for both it and your conscience.', { xp: 40, items: ['multimeter', 'scrap-metal'], energy: -9 }), { requirement: { attribute: 'intelligence', minimum: 7 }, exceptional: true }),
      choice('bypass', 'Go beneath the barrier', 'Perception 5 • Use a hidden service culvert.', outcome('Below the Rule', 'You crawl through a narrow utility route and leave the camera speaking to no one.', 'The culvert smells of machine oil and mice. At the far end, a maintenance locker contains tools the gate would have kept forever.', { xp: 20, items: ['repair-manual'], energy: -7, health: -3 }), { requirement: { attribute: 'perception', minimum: 5 } }),
    ],
  },
  {
    id: 'scavenger-auction', title: 'The Auction with No Reserve', location: 'Rail Warehouse', art: 'factory', kind: 'person', tags: ['investor', 'politician', 'handyman'],
    pg: 'In a warehouse, ten survivors bid for a crate using food, labor, and promises. The auctioneer does not know what the crate contains. The label reads: AGRICULTURE, HOSPITAL, OR WEAPONS—OPENING MAKES IT ONE.',
    immersive: 'The crate was never meant for resale. It has three destination labels pasted over each other, all signed on the same last day. Every bidder needs it for a different reason, including the people who carry it.',
    choices: [
      choice('bid', 'Bid only within your means', 'Protect the shelter budget and make no enemies.', outcome('A Modest Claim', 'You lose the crate but buy a clean map from a participant who likes your restraint.', 'The hammer falls to a clinic group. The auctioneer remembers you did not bluff, and quietly gives you a route to merchants with no raiding reputation.', { xp: 18, money: -3, items: ['field-notebook'] })),
      choice('share', 'Offer to open and divide the contents fairly', 'Charisma 6 • Turn a contest into cooperation.', outcome('One Crate, Three Futures', 'The bidders let you settle the division. Each receives something useful, and the group remembers your name.', 'Inside are seeds, suture kits, and a sealed rifle action with no stock. None alone is a complete future. Divided fairly, they become three.', { xp: 36, food: 2, items: ['seed-packet', 'field-dressing'] }), { requirement: { attribute: 'charisma', minimum: 6 }, exceptional: true }),
      choice('inspect', 'Inspect the crate without opening it', 'Perception 6 • Hear the contents shift and read the labels.', outcome('Agriculture, Mostly', 'The weight tells you there is no ammunition. You warn the bidders before fear raises the price.', 'You identify the ceramic rattle of seed jars and the square thud of metal tools. The bidding changes from weapons to farming, and panic leaves the room.', { xp: 24, money: 6 }), { requirement: { attribute: 'perception', minimum: 6 } }),
    ],
  },
  {
    id: 'teacher-children', title: 'The Lesson on the Wall', location: 'Ruined School', art: 'factory', kind: 'person', tags: ['teacher', 'missionary', 'home'],
    pg: 'The ruined school is serving as a day shelter for six families living in nearby houses. A teacher, the only adult who can stay through daylight, has written a question on the chalkboard: “What is still true after everything?” The children are waiting for their parents to return from shifts at the water line, and there is only one shared meal left.',
    immersive: 'Parents sleep in nearby homes and work the river schedule, leaving their children in the one building with a bell and a basement. The teacher has kept the room open for nine days, but the pantry is down to one meal and every child has begun asking when the river crew will return.',
    choices: [
      choice('lesson', 'Teach one practical skill', 'Intelligence or Teacher • Leave knowledge behind.', outcome('A Lesson That Stays', 'You teach clean water and safe signaling. The children repeat the lesson with comic seriousness.', 'They turn the lesson into a rhyme before you finish. Later, as you leave, the youngest adds: “And people help people.” No one crosses it out.', { xp: 26, food: -1, energy: -5 })),
      choice('food', 'Give them food', 'A direct mercy with a limited return.', outcome('The Smallest Meal', 'The class shares two ration bars and saves one piece for the teacher. You leave with chalk dust on your sleeves.', 'The teacher waits until the children are distracted, then asks whether the ration is clean. You tell the truth. They eat anyway.', { food: -2, xp: 20 })),
      choice('inspire', 'Ask them what the next safe rule should be', 'Charisma 7 • Build trust and a future partnership.', outcome('The Rule They Choose', 'The class writes, “No one explores alone.” The teacher promises to share information with your shelter.', 'You let the children answer instead of answering for them. The rule they choose becomes the first agreement between your shelter and theirs.', { xp: 36, items: ['field-notebook'], money: 3 }), { requirement: { attribute: 'charisma', minimum: 7 }, exceptional: true }),
    ],
  },
  {
    id: 'farmer-dry-well', title: 'The Dry Well’s Second Bottom', location: 'Abandoned Farm', art: 'greenhouse', kind: 'discovery', tags: ['farmer', 'handyman', 'hiking', 'pestilence'],
    pg: 'The farm’s well is marked dry, but a rope vanishes into it and comes back wet. The bucket is too heavy for one person to lift. Around the rim, boot prints suggest a regular visitor who never uses the farmhouse door.',
    immersive: 'The wet rope smells like iron. When you lower a lantern, the light stops at a second wooden floor built beneath the old waterline. Someone is hiding a room below the well.',
    choices: [
      choice('lift', 'Lift the bucket together', 'Strength 6 • Recover what the hidden room stored.', outcome('A Floor Beneath the Well', 'The rope holds. In the bucket you find a cooler of seed, sealed herbs, and a note: FARM AGAIN.', 'The hidden cache rises slowly. Seed packets sit under a layer of clean cloth, each dated by season and signed by a family that refused to stop planting.', { xp: 30, items: ['seed-packet', 'clean-water'], energy: -10 }), { requirement: { attribute: 'strength', minimum: 6 } }),
      choice('inspect', 'Inspect the hidden visitor’s signs', 'Perception 5 • Find a safer entrance.', outcome('The Door Behind the Vines', 'Footprints lead to a narrow storm-cellar entrance. You leave the well untouched and find the real room.', 'The owner took the hidden route so raiders would waste time at the well. Their cellar has become a small seed vault and weather record.', { xp: 24, items: ['field-notebook', 'seed-packet'] }), { requirement: { attribute: 'perception', minimum: 5 } }),
      choice('respect', 'Leave a trade marker and water', 'Trust can be better than a forced find.', outcome('A Future Visit', 'You leave clean water and your shelter mark. On the next trip, a reply is tied to the rope.', 'The reply is brief: “We watched. Return with news of the southern orchards.”', { xp: 18, items: ['clean-water'], food: -1 })),
    ],
  },
  {
    id: 'driver-camp', title: 'Three Trucks, No Drivers', location: 'Freight Yard', art: 'road', kind: 'discovery', tags: ['mechanic', 'on-the-road', 'multi-tool'],
    pg: 'Three trucks are parked in a triangle, engines cold and doors unlocked. Their fuel tanks are mostly empty. Each truck carries a different cargo: lumber, bottled water, and sealed office equipment.',
    immersive: 'The keys are still in the ignitions. The water has grown algae through clear plastic, the lumber is dry, and one office case is chained to the floor with a medical warning tag.',
    choices: [
      choice('salvage', 'Salvage the safe cargo', 'Strength • Take useful material without risking the case.', outcome('What the Trucks Leave Behind', 'You strip useful lumber and hardware, leaving the bottle water where it may contaminate you.', 'The cases come apart by weight, not by value. You keep wood and clean fittings and leave a warning on the contaminated water.', { xp: 20, items: ['lumber', 'scrap-metal'], energy: -7 })),
      choice('repair', 'Try to restart the best truck', 'Mechanic / Intelligence 7 • Rare mobility option.', outcome('One Engine Catches', 'The truck starts once, coughs, then settles. It can move cargo but not take a long road yet.', 'The engine comes alive on stored fuel. Every noise in the yard becomes an audience. You shut it down quickly, but now know it can work.', { xp: 38, items: ['batteries', 'repair-manual'], energy: -12 }), { requirement: { attribute: 'intelligence', minimum: 7 }, exceptional: true }),
      choice('case', 'Examine the chained office case', 'Perception 5 • A warning may be a message.', outcome('The Case Was a Clinic', 'The case carries a dismantled x-ray control and a manual. It is valuable only in the right hands.', 'The warning is real, but refers to radiation shielding, not a live hazard. Beneath the control board is a cache of sealed dosimeters.', { xp: 26, items: ['multimeter', 'toxin-strips'] }), { requirement: { attribute: 'perception', minimum: 5 } }),
    ],
  },
  {
    id: 'hotel-register', title: 'Names in the Hotel Register', location: 'Roadside Hotel', art: 'factory', kind: 'quiet', tags: ['hotel', 'administrator', 'investor'],
    pg: 'The hotel register is full, but every room after 207 is marked “left open.” In the kitchen, a stove is still warm. Someone has set out three meals and no chairs.',
    immersive: 'The warm stove is not cooking; a battery heater sits beneath the pot. The guest book records who asked for a room, not where they went. Room 207 is the only entry written twice.',
    choices: [
      choice('eat', 'Eat with care and leave a note', 'Accept a meal without claiming the whole shelter.', outcome('A Quiet Transaction', 'The food is safe. In return, a hidden guest leaves you a key and a room note.', 'The pot is salted stew and not a trap. Your note disappears while you search the lobby, replaced by a key with 207 scratched into it.', { food: 2, xp: 16, items: ['clean-water'] })),
      choice('room-207', 'Investigate Room 207', 'Follow the repeated entry.', outcome('The Room of Signals', 'The room is empty except for a radio and a board covered in approaching weather fronts.', 'Someone used the room to coordinate travelers. The board is dated every day for the last week, then today. A voice soon comes over the radio asking who entered.', { xp: 24, items: ['radio', 'field-notebook'], energy: -5 })),
      choice('organize', 'Rebuild the guest ledger for survivors', 'Administrator / Charisma 6 • Establish a shared safe stop.', outcome('A Shelter with Rules', 'You create a fair ledger for food, water, and room rotation. A guest emerges and offers to maintain it.', 'Rules do not restore the hotel. They restore the idea that somebody may be expected without being feared.', { xp: 38, money: 5, food: 2 }), { requirement: { attribute: 'charisma', minimum: 6 }, exceptional: true }),
    ],
  },
  {
    id: 'nightclub-stage', title: 'The Beat Under the Floor', location: 'Old Nightclub', art: 'workshop', kind: 'mystery', tags: ['nightclub', 'musician', 'solar-flare', 'alien-invasion'],
    pg: 'Beneath a ruined nightclub, a bass beat trembles through the floor every few seconds. The club’s lights are dead. Behind the stage, a generator tapers on and off as if it is keeping time with something below.',
    immersive: 'The beat is not music. A loose cable swings in the rhythm, and dust falls in perfect circles. The old stage poster shows a singer whose face has been cut away and replaced with a map of tunnels.',
    choices: [
      choice('follow', 'Follow the rhythm below the stage', 'Trace the sound to its source.', outcome('The Pumping Station', 'The beat comes from an emergency pump still moving water through a storage tunnel.', 'The generator is automatic, and the pump keeps the club from flooding. Someone has been feeding it for weeks, then vanished after the last power check.', { xp: 22, items: ['batteries', 'repair-manual'], energy: -6 })),
      choice('listen', 'Identify the mechanism from the vibration', 'Perception 6 • Avoid a dangerous descent.', outcome('Water, Not Footsteps', 'The intervals reveal a pump cycle. You shut it down safely and find the dry access route beneath it.', 'You feel the sequence through a metal bar: pressure, release, pressure. It is a pump, not a person, and you know how to avoid the flooded chamber.', { xp: 30, items: ['scrap-metal'], energy: -3 }), { requirement: { attribute: 'perception', minimum: 6 } }),
      choice('sing', 'Play one old song from the stage', 'Charisma 5 • Call out the club’s unseen occupant.', outcome('Someone Answers in the Dark', 'A voice from below joins the chorus, then steps into the aisle carrying clean water and a warning.', 'The singer knows every word but not your face. They have lived below the stage since the final show and have kept one clean water tank hidden from the crowd.', { xp: 34, food: 2, items: ['clean-water'] }), { requirement: { attribute: 'charisma', minimum: 5 }, exceptional: true }),
    ],
  },
  {
    id: 'powerlines-swish', title: 'The Wires That Moved by Themselves', location: 'Storm Corridor', art: 'pathway', kind: 'danger', tags: ['solar-flare', 'police-officer', 'hiking'],
    pg: 'Power lines hang over the road, moving in no wind. A row of dead birds lies beneath them. Beyond, a clear path follows the ditch, but the dirt there smells recently burned.',
    immersive: 'A capacitor in the distant station spits blue light every seven seconds. The birds did not fall from the sky; they stepped onto a grounded service box and never stepped away. The clear path is the dangerous one.',
    choices: [
      choice('reroute', 'Reroute through wet ground', 'Slow down and avoid the overhead danger.', outcome('The Long Way Is Shorter', 'You lose an hour but cross safely. A painted marker confirms others used the same detour.', 'Wet shoes cost nothing beside the dry lightning. At the next marker, somebody has drawn a dog, a family, and an arrow toward safe ground.', { energy: -8, xp: 17 })),
      choice('isolate', 'Isolate the nearest cable', 'Intelligence 6 • Turn a trap into a repair cache.', outcome('Dead Line, Live Tools', 'The line goes silent. A service locker releases, giving up parts that have survived better than the grid.', 'When the line finally slumps, birds begin to move above the next roof. You take the insulated tools without restoring the old station.', { xp: 30, items: ['multimeter', 'scrap-metal'], energy: -9 }), { requirement: { attribute: 'intelligence', minimum: 6 } }),
      choice('endure', 'Cross in one controlled run', 'Endurance 6 • Race the system’s cycle.', outcome('Seven Seconds of Bad Air', 'You cross at the quiet interval and reach the safe road with singed sleeves.', 'The line wakes behind you, close enough to lift the hair on your neck. The path beyond holds a field kit left for the next runner.', { health: -8, energy: -12, xp: 28, items: ['field-dressing'] }), { requirement: { attribute: 'endurance', minimum: 6 } }),
    ],
  },
  {
    id: 'broken-clinic-queue', title: 'A Queue for Yesterday’s Medicine', location: 'Community Clinic', art: 'factory', kind: 'person', tags: ['pandemic', 'doctor', 'nurse', 'politician'],
    pg: 'Numbered tickets lie in a line at a clinic entrance. A guard still calls each number at noon. There is no medicine to hand out, but the ritual keeps the frightened neighborhood quiet.',
    immersive: 'The guard has stopped believing in the cure, but not in the queue. One woman is hiding a fever. One boy carries medicine labels he cannot read. The last clinic shelf is full of empty boxes.',
    choices: [
      choice('truth', 'Tell the crowd there is no stock', 'Charisma 5 • Replace rumor with a plan.', outcome('The Queue Becomes a Meeting', 'You stop the false hope and form groups for water, care, and quarantine. The guard gives you a partial medkit.', 'Panic rises, then breaks as tasks replace promises. The guard keeps calling numbers, but now each number means a duty.', { xp: 32, items: ['field-dressing'], health: -3 }), { requirement: { attribute: 'charisma', minimum: 5 } }),
      choice('diagnose', 'Identify which medicines truly matter', 'Intelligence 6 • Separate symptoms from myth.', outcome('A Better List', 'You identify a few still-usable supplies and mark which empty boxes are useless. Trust returns in quieter form.', 'The crowd does not need a cure. It needs a triage plan. You sort fever, thirst, infection, and panic into four different questions.', { xp: 38, items: ['antibiotics', 'toxin-strips'], energy: -10 }), { requirement: { attribute: 'intelligence', minimum: 6 }, exceptional: true }),
      choice('guard', 'Help keep the clinic calm', 'Endurance • A long day of simple protection.', outcome('No One Was Hurt', 'The crowd leaves slowly and safely. The clinic guard offers you a radio and a night of shelter.', 'Your body becomes a visible boundary while people argue. By dusk no one has been trampled, and that is the only victory the day required.', { xp: 22, energy: -9, items: ['radio'] })),
    ],
  },
  {
    id: 'flooded-metro', title: 'The Station Below the Rain', location: 'Metro Tunnel', art: 'workshop', kind: 'danger', tags: ['firefighter', 'handyman', 'solar-flare', 'strength'],
    pg: 'A metro entrance is flooded halfway down the stairs. A maintenance light still glows beneath the water. Something taps the wall on the far side, then stops whenever you answer.',
    immersive: 'The light reveals old tile, floating paper, and a chain tied to a maintenance cart. The tapping begins again on the far platform. The only clean route is through a service pipe narrower than your shoulders.',
    choices: [
      choice('pipe', 'Cross through the service pipe', 'Strength 6 • Reach the platform through the narrow route.', outcome('A Worker Still Waiting', 'You crawl to a trapped maintenance worker. With the cart as a float, you bring both of you back.', 'Every breath feels rented. The worker grips your wrist when you arrive, then points to a sealed map tube he saved at the station for a decade.', { xp: 34, health: -8, energy: -15, items: ['repair-manual'] }), { requirement: { attribute: 'strength', minimum: 6 }, exceptional: true }),
      choice('drain', 'Find the manual drain', 'Intelligence 5 • Change the whole route.', outcome('Water Falls by Inches', 'The valve is rusted, but it turns. The tunnel empties slowly enough to open a safe path.', 'The station exhales water into the old storm line. The tapping continues, and a figure wades toward you through the fading current.', { xp: 30, energy: -11, items: ['scrap-metal'] }), { requirement: { attribute: 'intelligence', minimum: 5 } }),
      choice('leave-signal', 'Mark the entrance and leave supplies', 'The person can wait; the route cannot be forced.', outcome('A Promise at the Stair', 'You leave rope, clean water, and a signal cloth. The hidden survivor knocks three times in answer.', 'The tapping stops after the third knock. On the far platform, a map tube slides into the current and reaches your boot.', { xp: 22, food: -1, items: ['field-notebook'] })),
    ],
  },
  {
    id: 'animal-larder', title: 'The Larder Behind the Vet’s Office', location: 'Veterinary Clinic', art: 'workshop', kind: 'discovery', tags: ['nurse', 'doctor', 'farmer', 'pestilence'],
    pg: 'The veterinary office is chained from outside, but an animal made a nest in the pharmacy vent. Beneath the nesting, sealed animal medicines and a stock of dry food remain untouched.',
    immersive: 'The animal has built its nest from gauze, appointment cards, and old hair. It watches without fear. The labels on two medicine bottles are intact, but the rest have been eaten away by damp.',
    choices: [
      choice('identify', 'Identify what remains useful', 'Intelligence 5 • Separate medicine, poison, and material.', outcome('A Small Field Pharmacy', 'You recover clean bandages, animal antibiotics, and two vials of antiseptic suitable for emergency care.', 'The labels on the useful bottles match an old vet handbook. The dangerous ones are left behind, marked for anyone desperate enough to try.', { xp: 28, items: ['field-dressing', 'antibiotics', 'toxin-strips'] }), { requirement: { attribute: 'intelligence', minimum: 5 } }),
      choice('feed', 'Leave food for the animal', 'Respect the shelter it made for itself.', outcome('The Office Keeper', 'The animal moves aside, revealing a cabinet key beneath its nest. It returns to the vent after you feed it.', 'The key is old brass and the cabinet beneath the window contains supplies a vet intended to preserve. The animal was guarding something without knowing why.', { food: -1, xp: 20, items: ['ration-pack'] })),
      choice('search', 'Search the pet-food store next door', 'A practical, straightforward supply run.', outcome('Better for Carrying Than Eating', 'The pet food is too old for certainty, but the bags provide clean cloth and a few sealed treats.', 'Two cans pass inspection. The rest are rot, so you carry the cloth labels and treat the office as a warning more than a pantry.', { food: 2, xp: 14, items: ['cloth'] })),
    ],
  },
  {
    id: 'rain-collector', title: 'The Rooftop Cistern', location: 'Apartment Roof', art: 'parking', kind: 'discovery', tags: ['handyman', 'intelligence', 'home', 'pandemic'],
    pg: 'On a roof of black tar and weeds, a group of rain barrels are connected with copper pipe. Every barrel is marked with a date. The newest mark is only three days old.',
    immersive: 'Water rings the barrel tops, but the filter cartridge is swollen and split. A notebook beneath the pipes records an illness spreading in the lower apartments, followed by a note: CHANGE THE FILTER.',
    choices: [
      choice('repair-filter', 'Replace or repair the filter', 'Intelligence 5 • Restore a reliable water source.', outcome('A Roof That Cares for a Building', 'The water runs clear through cloth and charcoal. The lower residents can drink again.', 'The first clean flow is small, then steady. You leave the barrels dated and marked with a warning: one filter, not all poisons.', { xp: 30, items: ['water-filter'], energy: -8 }), { requirement: { attribute: 'intelligence', minimum: 5 }, exceptional: true }),
      choice('test', 'Test one sample before drinking', 'Perception 5 • Choose safety over speed.', outcome('A Safe Barrel', 'Two barrels are spoiled, but the oldest one is clean and sealed. You fill every container you can.', 'The test strip darkens for the new barrel, then stays pale for the old. Someone stored water before the pipes failed, and wisdom outlived them.', { xp: 22, food: 3, items: ['toxin-strips'] }), { requirement: { attribute: 'perception', minimum: 5 } }),
      choice('leave-warning', 'Mark the system and leave it', 'Preserve resources for local residents.', outcome('Information Left Behind', 'You redraw the notebook’s warnings where they cannot be missed. A resident later leaves a small thank-you near your marker.', 'The newest barrel remains untouched. The message that stays is worth less than water and more than silence.', { xp: 18, money: 2 })),
    ],
  },
  {
    id: 'motel-voices', title: 'Room 18’s Conversation', location: 'Motel Row', art: 'ruins', kind: 'person', tags: ['hotel', 'politician', 'missionary', 'charisma'],
    pg: 'Voices rise from Room 18, where two survivors argue about whether to accept a stranger into their camp. One says “we do not have room.” The other says “then why are we calling it shelter?”',
    immersive: 'The argument is over a teenage courier with an injured ankle. The courier is still outside, waiting to be told whether they are a person or a burden. The motel people know you are listening because they leave the door unlocked.',
    choices: [
      choice('mediate', 'Offer a fair shelter rule', 'Charisma 6 • Turn the argument into policy.', outcome('A Door Opens', 'They agree to accept the courier for one night. The group offers water and asks to learn how you handle arrivals.', 'The rule is simple: one night, one task, one honest conversation. It is not mercy in the old world. It is how the new one begins to function.', { xp: 34, food: 2 }), { requirement: { attribute: 'charisma', minimum: 6 }, exceptional: true }),
      choice('help-courier', 'Treat the injured ankle', 'Nurse / Intelligence • Solve the immediate danger.', outcome('The Most Practical Argument', 'Once the ankle is stable, the residents stop discussing whether to let the courier in and start discussing where.', 'Infection, not trust, was the first problem. After the dressing, the group has enough courage to call the door a door again.', { xp: 28, energy: -6, items: ['field-dressing'] }), { requirement: { attribute: 'intelligence', minimum: 5 } }),
      choice('move-on', 'Leave them to decide', 'Avoid becoming the center of every camp conflict.', outcome('A Private Decision', 'The door closes. Later, a handprint mark on the motel window tells you they chose mercy.', 'You never hear the answer, but by dusk the courier’s pack is gone from outside.', { xp: 12 })),
    ],
  },
  {
    id: 'forest-antenna', title: 'The Antenna in the Trees', location: 'Wooded Ridge', art: 'pathway', kind: 'discovery', tags: ['hiking', 'programmer', 'solar-flare', 'radio'],
    pg: 'A radio antenna rises above a line of trees. At its base is a camper who insists the forest is transmitting Morse code through dead branches. A notebook beside him contains a repeating sequence of six dots and two pauses.',
    immersive: 'The camper has not slept in four days. His radio runs from a hand-built wind generator, and the code repeats in perfect intervals. The forest does sound different when the antenna turns.',
    choices: [
      choice('decode', 'Decode the signal with him', 'Intelligence 7 • Verify whether the pattern is real.', outcome('A Signal with a Sender', 'The message is a weather alert and the same six-dot sequence repeats across three frequencies.', 'The camper was not wrong. He was missing the last character, the one that identifies the source as an old emergency station still running on a falling battery.', { xp: 40, items: ['radio', 'batteries'] }), { requirement: { attribute: 'intelligence', minimum: 7 }, exceptional: true }),
      choice('care', 'Convince him to sleep and eat', 'Charisma 5 • Protect a fragile witness.', outcome('The Signal Returns in the Morning', 'After sleep, he remembers the real location of a relay station and offers to guide you there.', 'His hands stop shaking when he eats. The pattern becomes less mystical and more dangerous: an autonomous system looking for replies.', { xp:  30, food: -1, energy: -4 }), { requirement: { attribute: 'charisma', minimum: 5 } }),
      choice('record', 'Record the pattern and leave', 'Preserve information without taking on a new crisis.', outcome('Six Dots, Two Pauses', 'You carry the sequence in a pocket notebook and promise yourself to compare it later.', 'In the night, miles away, your own radio makes a soft click at the same interval.', { xp: 18, items: ['field-notebook'] })),
    ],
  },
  {
       id: 'raid-party-moon', title: 'Mercy at Gunpoint', location: 'Moonlit Road', art: 'road', kind: 'danger', tags: ['politician', 'police-officer', 'pistol', 'nuclear-fallout'],
    pg: 'Three armed strangers stop a wagon at moonlight. Their leader offers to let the family go for half the cargo. It is a robbery dressed as negotiation, and the family is too frightened to realize that they may have options.',
    immersive: 'The leader keeps one eye on the wagon and one on the tree line. Two of the raiders are starving. One is wounded. The strongest is the one who seems least certain this is still a job worth doing.',
    choices: [
      choice('negotiate', 'Offer a smaller trade and a safe exit', 'Charisma 6 • De-escalate and preserve everyone’s future.', outcome('Half the Cargo, No Graves', 'You buy time with a fair offer and get the family moving. The leader leaves behind one wounded recruit.', 'The leader accepts because the offer acknowledges hunger without excusing cruelty. On the way out, one raider quietly asks whether your shelter has rules.', { xp: 36, food: -2, money: -4 }), { requirement: { attribute: 'charisma', minimum: 6 } }),
      choice('ambush', 'Use the tree line to break their formation', 'Perception 7 • Dangerous tactical option.', outcome('The Wagon Moves', 'Your warning sends the raiders scrambling. The family escapes, but one weapon and blood are left behind.', 'You identify the nervous guard and expose his position. The group breaks, not into courage, but into flight.', { xp: 40, health: -11, energy: -10, items: ['ammunition'] }), { requirement: { attribute: 'perception', minimum: 7 }, exceptional: true }),
      choice('pay', 'Pay the toll without challenging them', 'Spend value to avoid a fight.', outcome('Bought Time', 'The family leaves alive. The raiders keep their price, and your group keeps its blood.', 'No one calls it fair. A child under the wagon remembers your face and then the road goes dark.', { money: -8, food: -1, xp: 12 })),
    ],
  },
  {
    id: 'scattered-mail', title: 'The Postal Route', location: 'Suburban Block', art: 'ruins', kind: 'quiet', tags: ['home', 'friend-house', 'teacher', 'heirloom-necklace'],
    pg: 'A post office van is filled with letters tied into six route bundles. A note on the dashboard says the driver walked home, intending to return. The oldest bundle has a letter addressed to a street that no longer has houses.',
    immersive: 'Rain has entered every bundle except the sixth. The dry letters contain names, apologies, and a child’s drawing of a river route with one house circled in red.',
    choices: [
      choice('deliver', 'Try to deliver the dry bundle', 'Follow one human route through the ruins.', outcome('One Door Answers', 'A survivor recognizes the drawing and takes the letter with shaking hands. They give you food from a carefully hidden pantry.', 'The house is burned, but a family waits nearby in a basement. The letter reaches them and returns their oldest promise: someone else intended to come home.', { xp: 28, food: 3, money: 3 })),
      choice('salvage-van', 'Search the van for useful supplies', 'Prefer immediate survival value.', outcome('A Driver’s Emergency Kit', 'Behind the seat is a flashlight, bandage kit, and an unopened ration.', 'The letters did not save the driver, but the emergency kit did survive to save someone else.', { xp: 16, items: ['flashlight', 'field-dressing', 'ration-pack'] })),
      choice('map', 'Turn the routes into a local map', 'Intelligence 5 • Preserve the vanished neighborhood.', outcome('A Map of Who Lived Here', 'You reconstruct roads, wells, and families. The pattern identifies one area visited by all surviving routes.', 'The neighborhood becomes a web of errands instead of ruins. At the center is a community garden that may still be alive.', { xp: 32, items: ['field-notebook', 'seed-packet'] }), { requirement: { attribute: 'intelligence', minimum: 5 }, exceptional: true }),
    ],
  },
  {
    id: 'black-market-clinic', title: 'The Clinic Behind the Market', location: 'Trading Quarter', art: 'factory', kind: 'person', tags: ['nurse', 'doctor', 'investor', 'economic-collapse'],
    pg: 'A market seller keeps antibiotics behind his counter, but only offers them for silver. A clinic behind the stalls treats anyone, but has no medicine. The seller insists that survival is a market; the clinic says it is a promise.',
    immersive: 'The seller’s stock is real. The clinic’s fever patients are real. Between them are four guards and six families who all believe one side has betrayed them first.',
    choices: [
      choice('buy', 'Buy a small share and leave', 'Gain medicine without entering the dispute.', outcome('A Useful Bargain', 'You spend silver and take one safe course. The clinic refuses to look at you when you pass.', 'The seller’s receipt carries a warning: “No returns after the world ends.” The clinic windows are open, but everyone inside turns away.', { money: -12, xp: 12, items: ['antibiotics'] })),
      choice('trade', 'Make a transparent trade for both sides', 'Charisma 7 • Create a shared solution.', outcome('Medicine with a Ledger', 'You arrange a fair exchange: clinic care for guarded stalls, medicine for public treatment.', 'It does not fix the market, but for one afternoon people stop pretending survival must be a solitary act. The seller gives you a future discount.', { xp: 42, items: ['field-dressing'], money: 4 }), { requirement: { attribute: 'charisma', minimum: 7 }, exceptional: true }),
      choice('substitute', 'Identify a safe substitute for minor cases', 'Intelligence 6 • Save the rare medicine for the worst.', outcome('Not Every Fever Needs a Miracle', 'Your triage plan stretches the stock. The clinic accepts the compromise and sends one patient to your shelter.', 'You separate infection from hunger, and several “emergencies” become clean water and rest. The antibiotics remain for the person who truly needs them.', { xp: 34, items: ['pain-relief'], energy: -7 }), { requirement: { attribute: 'intelligence', minimum: 6 } }),
    ],
  },
  {
    id: 'dogs-in-parking', title: 'The Pack by the Parking Deck', location: 'Commercial Center', art: 'parking', kind: 'danger', tags: ['hiking', 'breakfast-bar', 'endurance', 'perception'],
    pg: 'A dog pack has claimed the lower floor of a parking deck. In the center lies a maintenance case and the remains of a guard. The pack is not starving, but it is alert; one dog carries a bright red collar with a name tag.',
    immersive: 'The pack watches in formation. A former guard dog stands nearest the case, trained posture under torn fur. The tag reads “MABEL,” and the case has fresh scratch marks where someone tried and failed to pull it free.',
    choices: [
      choice('circle', 'Circle at a distance and mark the exits', 'Perception 5 • Find the safe route.', outcome('The Pack Keeps Its Floor', 'You map another staircase and recover a bag from the upper deck without challenging the animals.', 'Mabel watches you leave. You do not mistake that for trust.', { xp: 22, items: ['cloth', 'batteries'], energy: -6 }), { requirement: { attribute: 'perception', minimum: 5 } }),
      choice('feed', 'Leave food and wait', 'Charisma does not matter to dogs; patience does.', outcome('A Truce Made of Breakfast', 'The pack accepts your offering and moves from the case. Mabel remains nearby, but does not attack.', 'You leave the breakfast bar and back away. Mabel eats last, then lies beside the staircase instead of across it.', { food: -1, xp: 20, items: ['scrap-metal'] })),
      choice('training', 'Call the guard dog by its collar name', 'Charisma 5 • Recognize training beneath fear.', outcome('Mabel Remembers', 'She steps aside and the pack follows. You recover a first aid cache and leave the animal with water.', '“Mabel,” you say, and the old word returns to her. The pack does not become yours, but for one moment it is no longer enemy territory.', { xp: 34, items: ['field-dressing', 'clean-water'] }), { requirement: { attribute: 'charisma', minimum: 5 }, exceptional: true }),
    ],
  },
  {
    id: 'river-battery', title: 'The Battery in the River', location: 'River Bend', art: 'pathway', kind: 'discovery', tags: ['solar-flare', 'programmer', 'strength', 'water'],
    pg: 'A battery cabinet hangs from a tree over the river, lifted there by floodwater. A wire trails down into the reeds, and a faint green light blinks in a waterproof window.',
    immersive: 'The cabinet was part of an emergency station. It is heavy, half-submerged, and slowly leaking dark fluid from one corner. The green light means the radio inside may still be alive.',
    choices: [
      choice('salvage', 'Lift it from the safe bank', 'Strength 6 • Recover the whole cabinet.', outcome('A Green Light Carried Home', 'Your shoulders ache, but the cabinet comes free with a battery, radio parts, and intact copper wiring.', 'The tree groans, the cabinet shifts, and the river reaches for it once. You keep hold through the full pull.', { xp: 32, health: -5, energy: -13, items: ['batteries', 'scrap-metal', 'radio'] }), { requirement: { attribute: 'strength', minimum: 6 }, exceptional: true }),
      choice('identify', 'Identify the leak before touching it', 'Intelligence 6 • Save useful parts without carrying poison.', outcome('Only the Dry Half', 'You remove the radio board and leave the damaged cells in place. The load is smaller, safer, and still valuable.', 'The dark fluid is battery acid, not oil. You cut the clean connections and seal the board in cloth.', { xp: 26, energy: -6, items: ['radio', 'toxin-strips'] }), { requirement: { attribute: 'intelligence', minimum: 6 } }),
      choice('map', 'Mark the station and leave it', 'Turn the find into future information.', outcome('A Map, Not a Burden', 'You record the river level and station label. If tools become available, this can be revisited.', 'The blinking light fades beneath a branch as you walk away. Not every discovery must be carried home today.', { xp: 16 })),
    ],
  },
  {
    id: 'seed-vault', title: 'The Drawer Full of Spring', location: 'Agricultural Office', art: 'greenhouse', kind: 'discovery', tags: ['farmer', 'pestilence', 'perception', 'book'],
    pg: 'The agricultural office has been stripped of computers, but the seed drawer remains hidden beneath a fallen cabinet. A label says BASELINE CONTROL, and each packet is coded by soil, season, and water need.',
    immersive: 'The drawer smells like paper and dust, not rot. Inside are carefully catalogued seeds, a germination chart, and a moldy envelope labeled “do not plant here until the river is tested.”',
    choices: [
      choice('select', 'Choose seeds suited to your region', 'Intelligence 6 • Maximize future yield.', outcome('Spring in an Envelope', 'You select hardy greens and beans from a climate test list. The wrong seeds are left for someone closer to their soil.', 'The chart is old, but weather is still weather. You read the frost line, calculate the water, and keep only seed that has a chance.', { xp: 34, items: ['seed-packet', 'field-notebook'] }), { requirement: { attribute: 'intelligence', minimum: 6 }, exceptional: true }),
      choice('all', 'Carry everything you can', 'Strength 4 • More seed, more weight.', outcome('A Heavy Season', 'You shoulder the drawer and every packet. It is valuable, but the load leaves you exhausted.', 'Each packet is light; the whole drawer is not. You arrive at shelter with shoulders shaking and months of possibility in one box.', { xp: 24, energy: -16, items: ['seed-packet', 'seed-packet'] }), { requirement: { attribute: 'strength', minimum: 4 } }),
      choice('leave-notes', 'Photograph or copy the charts', 'Preserve the knowledge without raiding the whole archive.', outcome('The Planting Record', 'You leave the remaining seed and copy the useful charts. Future growers will know why each packet was there.', 'Your notebook becomes a second seed vault, holding instructions long after the envelope paper fails.', { xp: 22, items: ['field-notebook'] })),
    ],
  },
  {
    id: 'quarantine-radio', title: 'Voices Through the Quarantine Gate', location: 'County Quarantine', art: 'ruins', kind: 'person', tags: ['pandemic', 'nurse', 'doctor', 'endurance'],
    pg: 'A quarantine gate blocks the county road. There are tents beyond it, and a radio beside the gate repeats one message: “We are still here. We will answer one question at a time.” Someone on the far side asks where safe water comes from.',
    immersive: 'The radio operator sounds exhausted. Beyond the gate, people wear masks from different eras and watch every face for symptoms. A child holds a handwritten card: FEVER IS NOT THE SAME AS INFECTION.',
    choices: [
      choice('answer', 'Share the water route and ask about illness', 'Trade verified information.', outcome('A Question Earned', 'The camp confirms the river is safe only upstream and offers to trade medicine for filters.', 'The radio operator gives you a list of symptoms, routes, and what the camp cannot spare. It is the most useful conversation you have had in weeks.', { xp: 24, food: 2, items: ['toxin-strips'] })),
      choice('medical', 'Offer to screen one isolated camp member', 'Intelligence 6 • Build trust through actual care.', outcome('A Diagnosis, Not a Verdict', 'The patient has dehydration, not the feared disease. Relief moves through the camp.', 'You speak through a fence and read the signs. The person who might have been exiled is given water instead.', { xp: 36, items: ['pain-relief', 'field-dressing'], energy: -8 }), { requirement: { attribute: 'intelligence', minimum: 6 }, exceptional: true }),
      choice('leave', 'Keep distance and mark the camp safe', 'Do not risk an unknown infection.', outcome('The Warning Remains a Warning', 'You mark the camp in your notebook, including the unanswered question.', 'The child watches the road as you go. The radio repeats the same sentence, patient enough to wait for a person who can answer safely.', { xp: 14 })),
    ],
  },
  {
    id: 'quiet-pond', title: 'Nothing Happens at the Pond', location: 'Sheltered Pond', art: 'pathway', kind: 'quiet', tags: ['all', 'home', 'hiking'],
    pg: 'Nothing waits at the pond. No voice, no threat, no cache. The water is still enough to show clouds crossing the ruined skyline. For a moment, there is only the ordinary world deciding how to continue.',
    immersive: 'No one has left a sign. No animal startles. A dead watch floats near the bank, but it is too far away to reach. The pond reflects a horizon that used to contain planes.',
    choices: [
      choice('rest', 'Sit until the light changes', 'Recover without turning every moment into a task.', outcome('An Hour Belongs to You', 'You breathe, count the clouds, and leave with steadier hands. Nothing else changes.', 'The watch never moves. The skyline never fills. For once, survival asks for no explanation.', { energy: 16, xp: 8 })),
      choice('wash', 'Wash and sort your gear', 'A practical use for a quiet place.', outcome('Clean Enough to Trust', 'You rinse dust from a cloth and check the seals on your food. One damaged packet is saved by noticing early.', 'The world is quieter when gear is clean. At least three of your small worries disappear.', { energy: 5, xp: 14 })),
      choice('notice', 'Watch the water for hidden tracks', 'Perception 6 • The quiet scene is not empty.', outcome('A Path Around the Water', 'You find a line of fresh footprints leaving toward a safe orchard road.', 'They are not made by the current party. Someone came from the north, drank, and left in the direction of shelter.', { xp: 22, items: ['field-notebook'], energy: -2 }), { requirement: { attribute: 'perception', minimum: 6 }, exceptional: true }),
    ],
  },
  {
    id: 'ruined-observatory', title: 'The Sky Museum', location: 'Hill Observatory', art: 'church', kind: 'mystery', tags: ['alien-invasion', 'space-abandonment', 'teacher', 'intelligence'],
    pg: 'The observatory dome has cracked open, but the telescope still moves. A wall clock is stopped at 02:13. On the ceiling, somebody has pinned photographs of the night sky with one constellation circled.',
    immersive: 'The telescope tracks a point of sky no longer occupied by any known satellite. A recorded voice says the object is not a star. The final photograph is of your own region, seen from far above.',
    choices: [
      choice('align', 'Align the telescope to the old coordinates', 'Intelligence 7 • Learn what the sky was watching.', outcome('The Empty Coordinate', 'The telescope points toward a clear patch of sky. A receiver beneath it plays one final navigation warning.', 'The object is gone. The warning remains: orbital debris, no rescue, and no point on the map marked as fully safe.', { xp: 40, items: ['batteries', 'solar-charger'] }), { requirement: { attribute: 'intelligence', minimum: 7 }, exceptional: true }),
      choice('preserve', 'Take the photos and star charts', 'Carry knowledge with no immediate value.', outcome('A Sky That Belongs to Everyone', 'The maps become a record of the old sky. They also help travelers navigate on clear nights.', 'The world can still be measured by stars. The city map is useless; the sky chart is not.', { xp: 24, items: ['field-notebook'] })),
      choice('listen', 'Play the final recording', 'Hear what the observers chose to leave.', outcome('Last Night at the Observatory', 'The recording is only a conversation between two people deciding to stay and watch rather than flee.', 'They knew no signal would answer. They wanted to keep one light in the dome until morning anyway.', { xp: 18, energy: -2 })),
    ],
  },
  {
    id: 'handyman-elevator', title: 'The Elevator Held by a Broom', location: 'Office Tower', art: 'factory', kind: 'danger', tags: ['work', 'handyman', 'strength', 'multi-tool'],
    pg: 'An office elevator has stopped between floors. A broom handle keeps the door open, and a trapped survivor lowers a note by pen and string: “CAN HEAR YOU. PLEASE DO NOT MOVE THE WRONG CABLE.”',
    immersive: 'The elevator sways in a shaft without power. The broom is bending. The note is written in tiny, precise letters by someone who understands that one wrong rescue can be worse than waiting.',
    choices: [
      choice('brace', 'Brace the car before opening it', 'Strength 6 • Make a controlled rescue.', outcome('A Door Big Enough for One', 'The brace holds. You move the survivor through a narrow gap and lower them with the safest cable.', 'The broom splinters as you finish the brace. The survivor crawls through on hands and knees, carrying the service plan for the entire tower.', { xp: 36, health: -6, energy: -13, items: ['repair-manual'] }), { requirement: { attribute: 'strength', minimum: 6 }, exceptional: true }),
      choice('tools', 'Lower a multi-tool and guided line', 'Intelligence 5 • Let the person help release the door.', outcome('The Person Inside Opens the Door', 'Your instructions reach the survivor, and the door unlocks from below without moving the car.', 'They cut one control wire, release the brake, and prove that rescue is sometimes a conversation with someone you cannot see.', { xp: 30, energy: -6, items: ['multimeter'] }), { requirement: { attribute: 'intelligence', minimum: 5 } }),
      choice('stabilize', 'Leave the car stable and fetch another brace', 'Safer but slower; time passes.', outcome('The Tower Can Wait', 'The survivor is frightened but secure. You return with support and mark the shaft for later.', 'You spend the day making sure no one else dies by believing “quick” means “kind.”', { xp: 18, energy: -10, items: ['lumber'] }), { requirement: { attribute: 'strength', minimum: 6 } }),
    ],
  },
  {
    id: 'worker-garden', title: 'Concrete Garden', location: 'Factory Roof', art: 'greenhouse', kind: 'good', tags: ['farmer', 'work', 'administrator'],
    pg: 'On a factory roof, workers have planted beans in old file drawers. The irrigation line is a series of drinking bottles. One patch is thriving; two are drying in direct sun.',
    immersive: 'The drawers were labeled BY DEPARTMENT. Now each one grows a different crop: beans in accounting, kale in maintenance, nothing in upper management. A weather chart explains the joke.',
    choices: [
      choice('save', 'Save the two drying patches', 'Endurance • Work under the heat.', outcome('The Whole Roof Lives', 'You repair shade and water lines. The harvest grows larger because you helped every patch, not only the best.', 'The chart predicted the wrong afternoon, but the note beneath it says someone meant to learn from the error.', { xp: 26, energy: -11, food: 4, items: ['seed-packet'] }), { requirement: { attribute: 'endurance', minimum: 5 } }),
      choice('rotate', 'Replan the watering schedule', 'Intelligence 5 • Improve future output.', outcome('A System for the Next Week', 'The new schedule saves water and labor. One worker offers to teach it to your shelter.', 'You move the line by five minutes and the plants stop arguing with the weather. The workers call it an agreement, not a trick.', { xp: 30, food: 3 }), { requirement: { attribute: 'intelligence', minimum: 5 }, exceptional: true }),
      choice('harvest', 'Take only a fair share of the thriving crop', 'Do not claim more than the roof can give.', outcome('A Fair Lunch', 'You take one meal and leave the next one growing.', 'The thriving patch bends under small pods. You choose the harvest, not the whole future.', { food: 3, xp: 14 })),
    ],
  },
  {
    id: 'roadside-cook', title: 'The Cook with Two Plates', location: 'Roadside Diner', art: 'road', kind: 'person', tags: ['all', 'missionary', 'farmer', 'food'],
    pg: 'A diner is open at the edge of a highway. The cook has set out two plates, though the restaurant is empty. The price is one story worth remembering.',
    immersive: 'The cook serves stew over a camping stove and never charges money. The two plates are scratched military issue, and one has a blackened thumbprint from a hand that is no longer there.',
    choices: [
      choice('story', 'Tell a true story from before the collapse', 'Charisma • Pay with honesty.', outcome('The Plate Was Real', 'The cook listens without interrupting. Then he serves you and gives a sealed portion for the road.', 'He asks for the name of the person in your story. When you answer, he writes it on the wall beside a hundred other names.', { xp: 18, food: 3, money: 0 })),
      choice('help', 'Help cook and clean', 'Trade labor for a larger meal.', outcome('The Work Behind the Plate', 'You wash, chop, and carry water. The cook shares a recipe and a jar of salt.', 'You learn how little flavor it takes to make a hard day feel inhabited. The next night, your shelter eats better for remembering it.', { xp: 24, energy: -7, food: 4 })),
      choice('remember', 'Tell him something kind that never happened', 'Not every lie is harmless.', outcome('A Beautiful Lie', 'The cook recognizes the gift you intended. He feeds you, but warns that invented memories can become dangerous.', 'He says, “That was not true,” and then adds, “But I needed it to be. Tell the next person what you actually saw.”', { xp: 16, food: 2 })),
    ],
  },
  {
    id: 'generic-scrap', title: 'A Cache with a Clean Cut', location: 'Service Alley', art: 'road', kind: 'discovery', tags: ['all'],
    pg: 'Someone has carefully removed a panel from a maintenance wall and used it to cover a small cache. It holds wire, screws, and one folded map, all clean enough to suggest the owner meant to return.',
    immersive: 'The cut is square and fresh. Every part in the cache has a purpose, and someone has written today’s date on the back of the map. This is not abandoned; it is waiting.',
    choices: [
      choice('take-share', 'Take only what you need', 'Leave the cache intact for its likely owner.', outcome('A Fair Portion', 'You take one tool, one battery, and the route marks that can be carried without words.', 'You use a scrap of metal to close the panel again. Whoever returns will know a stranger helped themselves to just enough.', { xp: 15, items: ['scrap-metal', 'batteries'] })),
      choice('wait', 'Wait and watch for the owner', 'Perception 5 • A patient information route.', outcome('The Scavenger Returns', 'The owner sees your restraint and trades news about a nearby clinic for one battery.', 'They arrive from a roof, not the alley. The cache is a lesson in routes: what looks direct from the street is safer from above.', { xp: 24, items: ['field-notebook'] }), { requirement: { attribute: 'perception', minimum: 5 }, exceptional: true }),
      choice('take-all', 'Take the whole cache', 'Fast material gain, with an unknown social cost.', outcome('Everything Fits, Nothing Feels Clean', 'You carry away useful material, but the covered wall remains as a silent accusation.', 'A chalk mark appears on the alley wall that was not there before. Someone writes: NOT AGAIN.', { xp: 9, items: ['scrap-metal', 'batteries', 'multimeter'], energy: -5 })),
    ],
  },
]

export function eventText(event: ExploreEvent, filter: FilterMode) {
  return filter === 'pg' ? event.pg : event.immersive
}

export function outcomeText(result: EventOutcome, filter: FilterMode) {
  return filter === 'pg' ? result.pg : result.immersive
}

export function visibleChoices(event: ExploreEvent, attributes: Attributes, unlockedSkills: string[] = [], itemIds: string[] = []) {
  return event.choices.filter((eventChoice) => !eventChoice.exceptional || canUseChoice(eventChoice, attributes, unlockedSkills, itemIds))
}

export function canUseChoice(eventChoice: EventChoice, attributes: Attributes, unlockedSkills: string[] = [], itemIds: string[] = []) {
  const attribute = eventChoice.requirement ? attributes[eventChoice.requirement.attribute] >= eventChoice.requirement.minimum : true
  const party = eventChoice.partyRequirement ? attributes[eventChoice.partyRequirement.attribute] >= eventChoice.partyRequirement.minimum : true
  const skill = eventChoice.requiredSkill ? unlockedSkills.includes(eventChoice.requiredSkill) : true
  const item = eventChoice.requiredItem ? itemIds.includes(eventChoice.requiredItem) : true
  return attribute && party && skill && item
}

export function resolveChoice(eventChoice: EventChoice, attributes: Attributes, unlockedSkills: string[] = [], itemIds: string[] = []) {
  if (!canUseChoice(eventChoice, attributes, unlockedSkills, itemIds)) return eventChoice.failure ?? eventChoice.outcome
  if (!eventChoice.chance || !eventChoice.failure) return eventChoice.outcome
  const requirement = eventChoice.requirement
  const value = requirement ? attributes[requirement.attribute] : 3
  const minimum = requirement?.minimum ?? 3
  const successChance = Math.min(0.95, eventChoice.chance + Math.max(0, value - minimum) * 0.08)
  return Math.random() <= successChance ? eventChoice.outcome : eventChoice.failure
}

export function choiceLockReason(eventChoice: EventChoice, attributes: Attributes, unlockedSkills: string[], itemIds: string[]) {
  if (eventChoice.requirement && attributes[eventChoice.requirement.attribute] < eventChoice.requirement.minimum) return `Requires ${eventChoice.requirement.attribute} ${eventChoice.requirement.minimum}`
  if (eventChoice.partyRequirement && attributes[eventChoice.partyRequirement.attribute] < eventChoice.partyRequirement.minimum) return `Requires group ${eventChoice.partyRequirement.attribute} ${eventChoice.partyRequirement.minimum}`
  if (eventChoice.requiredSkill && !unlockedSkills.includes(eventChoice.requiredSkill)) return `Requires skill: ${eventChoice.requiredSkill.replaceAll('-', ' ')}`
  if (eventChoice.requiredItem && !itemIds.includes(eventChoice.requiredItem)) return `Requires ${eventChoice.requiredItem.replaceAll('-', ' ')}`
  return ''
}

export function selectExploreEvent(save: {
  prologue: { backgroundId: string | null; calamityId: string | null; locationId: string | null; itemId: string | null; shelterId?: string }
  game?: { seenEventIds?: string[]; chainDepth?: number; craftedRecipeIds?: string[] }
}, _filter: FilterMode, library: ExploreEvent[] = exploreEvents, depth = save.game?.chainDepth || 1) {
  const tags = [save.prologue.backgroundId, save.prologue.calamityId, save.prologue.locationId, save.prologue.itemId, save.prologue.shelterId, 'all'].filter(Boolean) as string[]
  const seen = new Set(save.game?.seenEventIds ?? [])
  const crafted = new Set(save.game?.craftedRecipeIds ?? [])
  const eligible = library.filter((event) => {
    const minimum = event.minDepth ?? 1
    const maximum = event.maxDepth ?? 5
    const crafting = !event.requiresCrafting || crafted.has(event.requiresCrafting)
    const settlement = !event.settlement || event.settlement === save.prologue.shelterId
    return depth >= minimum && depth <= maximum && crafting && settlement
  })
  const fresh = eligible.filter((event) => !seen.has(event.id))
  const source = fresh.length > 0 ? fresh : eligible.length > 0 ? eligible : library
  const targetTier = depth >= 4 ? 4 : depth >= 2 ? 2 : 1
  const tiered = source.filter((event) => (event.minDepth ?? 1) === targetTier)
  const depthPool = tiered.length > 0 ? [...tiered, ...tiered, ...source.slice(0, Math.max(6, tiered.length / 2))] : source
  const specific = depthPool.filter((event) => event.tags.some((tag) => tags.includes(tag)))
  const weighted = depth >= 3 ? [...depthPool, ...specific, ...depthPool.filter((event) => (event.tension ?? 2) >= 4)] : depthPool
  const pool = specific.length > 0 && Math.random() < 0.76 ? [...specific, ...specific, ...depthPool] : weighted
  return pool[Math.floor(Math.random() * pool.length)]
}
