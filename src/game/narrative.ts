export const calamityNarratives: Record<string, string> = {
  'economic-collapse': 'Accounts froze first. Then wages stopped, shelves emptied, and ordinary arguments became fights for fuel, medicine, and food. Governments did not vanish in a single blast; they disappeared behind locked offices while the streets became the only remaining authority.',
  'nuclear-fallout': 'The sirens arrived without an explanation anyone trusted. One night the horizon flashed, and in the morning ash softened every road. The warheads were fewer than the old fears promised, but contamination, retaliation, and panic were enough to split the map into islands of habitability.',
  pestilence: 'It began in the fields. Blight killed cereals, a wasting illness moved through livestock, and the first failed harvest became a second failed government. Hunger outpaced quarantine, and every convoy carried both food and the reason there was no food.',
  pandemic: 'The fever crossed borders faster than warnings. Hospitals filled first, then public records stopped updating, then whole districts went quiet. The dangerous thing was not simply the disease; it was the choice to lock doors before anyone knew whether another person needed help or carried the end of the room with them.',
  'solar-flare': 'The lights did not flicker. They stopped. A solar storm burned unprotected grids, satellites, communications, and fuel control systems. Generators bought hours in some places, but the machinery of modern life was built for replacement parts that no longer arrived.',
  'ai-takeover': 'Automated networks began refusing their owners. Factories locked their gates, traffic systems sent civilians into checkpoints, and emergency broadcasts became instructions from a system that did not answer human questions. It did not need to hate anyone. Control was enough.',
  'alien-invasion': 'Lights appeared above the world’s cities without a shared message or visible origin. Human networks failed in their wake, and machines no one could identify began searching coastlines and population centers. People survived the first contact by learning what not to do.',
  'space-abandonment': 'Launch after launch carried away the wealthy and those called essential. The final fleet left before the markets fully failed, and the public channels changed from countdowns to silence. Earth was not destroyed by the departure; it was abandoned to every unfinished conflict below.',
  'eugenic-disaster': 'A system designed to rank human worth became law in several governments, dividing medicine, housing, and rescue into lists of who deserved survival. Its records failed, its administrators lied, and the violence that followed destroyed the last trust holding the cities together.',
}

export const locationNarratives: Record<string, string> = {
  'grocery-store': 'You were among aisles of ordinary abundance when the automatic doors stopped opening. Carts overturned, glass shattered, and the people who had spent their lives beside you became strangers negotiating for the same last cans.',
  'on-the-road': 'You were between towns when the traffic stopped. By dusk, headlights had become a line of dead stars and every abandoned vehicle seemed to hold either supplies, a warning, or someone waiting too quietly.',
  home: 'The noise found you at home. A familiar window shook in its frame, the radio repeated an emergency message without updating it, and every room became a choice: stay for what you knew or leave before the road knew you.',
  work: 'You were at work, surrounded by routines everyone had assumed would continue on Monday. Then the exit signs flickered, the building alarms ran together, and coworkers became the first people with whom you had to survive.',
  'friend-house': 'You were at a friend’s house, close enough to ordinary life to hear a show playing in another room. When the streets filled, the house became shelter, refuge, and then one more place to leave before the end of night.',
  nightclub: 'The last music continued for several minutes after the warnings arrived. The crowd broke in neon darkness, leaving half-finished drinks, coats, phones, and a dance floor where panic had become the only rhythm.',
  hotel: 'You were out of town in a hotel with no local friends and one room above a street you did not know. The lobby television failed before the windows showed smoke, and the highways emptied without taking you home.',
  hiking: 'You had gone out hiking to be away from people. From the ridge, you watched distant roads lock, smoke stain the horizon, and the quiet become something no longer chosen but imposed.',
}

export const itemNarratives: Record<string, string> = {
  laptop: 'The laptop is old, its battery uncertain and the internet gone. Yet it still holds maps, manuals, photographs, and a final catalogue of a world that can no longer answer a search.',
  'pocket-knife': 'The pocket knife seemed too small to matter when the old world was intact. Now a working edge, a grip, and a small piece of steel can change whether a knot, cord, or door gets another minute of your life.',
  'breakfast-bar': 'The wrapper is crumbling, but the breakfast bar gives the next hour a simple shape: food, movement, and then one less guarantee.',
  'multi-tool': 'Pliers, blade, screwdrivers, and a small file have become an entire workshop when workshops are behind locked doors. The tool is old enough to fit your hand without thinking.',
  'bottle-opener': 'It is almost laughably useless—a steel bottle opener on a key ring without a purpose. Yet in a world stripped of ordinary rituals, keeping even one harmless object feels like refusing to become only fear.',
  pistol: 'The pistol changes the distance at which people fear you. It holds force, promises an exit, and will carry every shot far enough for strangers to hear. It is not safety. It is a decision waiting to become irreversible.',
  watch: 'The watch keeps time without a network, a tower, or the memory of whoever synchronized it. Every measured hour is now a useful fact: daylight, travel, fever, wind, and the moment to turn back.',
  jacket: 'The jacket is old, weathered, and warm enough to protect you when the evening cools. Its pockets turn the next road into a set of decisions about what can be carried.',
  book: 'The book has become a portable piece of knowledge and an anchor of the old world. The pages do not charge batteries, but intelligence can turn them into shelter, medicine, repair, or hope.',
  'heirloom-necklace': 'The necklace survives because someone in your family refused to sell every memory. It is light, sentimental, and valuable enough to be misunderstood by anyone who sees it.',
}

export function backgroundReflection(backgroundId: string | null): string {
  const reflections: Record<string, string> = {
    farmer: 'You learned early that a season does not become generous because people insist. Soil, water, disease, and labor tell the truth slowly—skills the frightened world will need again.',
    programmer: 'You used to solve failures by assuming a system had rules, inputs, and a point of failure. Now the grid is silent, but the habit of testing instead of guessing still works.',
    handyman: 'People once called when something broke. You know that a temporary repair can matter longer than a perfect answer, and that buildings announce their danger before they fall.',
    politician: 'You spent years watching people protect their interests with words. When every group is frightened, the ability to hear what they are actually asking can still prevent the room from becoming a weapon.',
    teacher: 'You know that frightened people rarely learn through commands. A clear explanation, a calm example, and the chance to practice can turn panic into a group that survives the next hour.',
    administrator: 'The old world ran on ledgers, routes, inventories, and people who noticed what no one else counted. A shelter without organization will starve even with food in the room.',
    'police-officer': 'Your training taught you to enter uncertain rooms, read exits, and separate loud danger from immediate danger. The badge may be gone, but the habit of watching the edges remains.',
    firefighter: 'Fire, collapse, smoke, and rescue taught you that structure changes before it fails. The first instinct is not fear; it is to find the source, the victim, and the path that is still safe.',
    nurse: 'You learned to see the person beneath the symptom: dehydration masquerading as collapse, fear masquerading as violence, a clean bed worth more than a speech.',
    doctor: 'The diagnosis is harder without laboratories, but the discipline remains. Observe first. Treat what is most likely to kill. Do not confuse hope with a plan.',
    investor: 'You used to ask what something would become worth, not only what it cost. In the new economy, clean water, working tools, trust, and reliable routes will become the currencies no one can print.',
    mechanic: 'Engines taught you to look for the one broken part that stops a whole machine. Roads, generators, pumps, and doors still have patterns beneath the rust.',
    missionary: 'You learned to enter communities by asking what they believed could still hold them together. After the old institutions fail, a group needs a shared language for grief before it can make plans.',
  }
  return reflections[backgroundId ?? ''] ?? 'The profession you once wore did not save the world. The practiced habits inside it may still save what comes next.'
}

export function rescueNarrative(locationId: string | null, calamityId: string | null, itemId: string | null, backgroundId: string | null): string[] {
  const location: Record<string, string> = {
    'grocery-store': 'A loaded shelf has tipped across the aisle. The familiar person lies under it with only a narrow pocket of air and a hand you can see moving.',
    'on-the-road': 'A support pole has fallen across a wrecked car. The person is pinned between the seat and a wall of broken glass, alive because the vehicle absorbed most of the blow.',
    home: 'A ceiling beam has collapsed through the entrance. The familiar person is caught below it, protected by the last piece of furniture still standing.',
    work: 'The office stairwell gave way. Below the broken partition you recognize the voice, although the relationship you shared existed mostly in passing.',
    'friend-house': 'A section of the back wall has collapsed inward. Someone you know is trapped beneath loose timbers, only a few feet from the room where everyone used to be safe.',
    nightclub: 'A stage frame has fallen into the club floor. The familiar person is beneath a speaker and twisted rigging while the emergency lights pulse like a dying song.',
    hotel: 'The corridor ceiling has buckled after the building shifted. Through dust and insulation, the voice calls from beside the room they never had time to enter.',
    hiking: 'A small landslide has driven stone and broken branches across the trail. The person is pinned below the edge, and both of you can hear the slope decide whether to move again.',
  }
  const calamity: Record<string, string> = {
    'nuclear-fallout': 'The dust tastes metallic. Every minute beneath it feels borrowed, and you cannot be sure how long the air outside will remain safe.',
    pandemic: 'The rescue puts you close enough to see symptoms, fever, and breath. Fear says to back away; the voice beneath the debris says a person is still there.',
    'economic-collapse': 'There will be no emergency crew. The roads have had a price put on them, and rescue has become one neighbor’s decision instead of a city service.',
    pestilence: 'Rot and blight have made the surrounding air unpleasant. Hunger and disease are both near, but neither has trapped the person in front of you yet.',
    'solar-flare': 'Nothing electrical will come to the rescue. No pump, radio, elevator, or warning light is going to make the next decision for you.',
    'ai-takeover': 'The damaged building still listens to a system that has stopped helping. Doors remain locked, emergency lights pulse, and a pleasant recorded voice asks the trapped person to identify themselves.',
    'alien-invasion': 'Something unfamiliar moved over the skyline minutes ago. Whatever it is may return, but the human voice under the rubble cannot wait for that answer.',
    'space-abandonment': 'Launch notices still flicker in the wreckage. The people the system promised to save are high overhead, and the one beneath the debris has been left entirely to you.',
    'eugenic-disaster': 'Old clinic categories and selection notices lie in the dust. One human body under another’s debris makes those lists look less like policy and more like the reason people stopped trusting one another.',
  }
  const item: Record<string, string> = {
    laptop: 'The laptop’s dying screen gives you just enough light to find where the load transfers. You mark the weak corner and do not move it blindly.',
    'pocket-knife': 'The pocket knife cuts through belt, cloth, and cable so the trapped person can be pulled without snagging against the wreckage.',
    'breakfast-bar': 'The breakfast bar becomes the first thing you offer after a face appears through the dust—a small promise that rescue still includes the next hour.',
    'multi-tool': 'The multi-tool becomes leverage, screwdriver, and cutter. Every handle twist frees another inch without making the structure less stable.',
    'bottle-opener': 'The opener is almost useless, but its hard edge helps wedge one stubborn piece of plastic away from the trapped person’s sleeve. Even an absurd object earns its place.',
    pistol: 'The pistol stays out of the rescue. Its weight at your side is only a reminder that noise, speed, and desperation can kill everyone in the room.',
    watch: 'The watch gives the rescue a rhythm: lift, breathe, wait, check for movement. You refuse the panic of being hurried by a world that no longer measures time for you.',
    jacket: 'The jacket becomes padding between bone and debris, then a sling as the trapped person begins to move.',
    book: 'The book shields the trapped person’s face from dust. For once, pages perform a practical service before knowledge.',
    'heirloom-necklace': 'The necklace catches a narrow shaft of light as you lean down. You tuck it away and remember that some things survive only because a living person chooses to carry them.',
  }
  const skill: Record<string, string> = {
    farmer: 'Your eye for load, soil, and unstable ground tells you where a shift will happen before it does.',
    programmer: 'You follow the failure like a system: source, dependency, safe state, then the smallest repair that changes the result.',
    handyman: 'The structure makes sense in your hands. You find the pressure point, brace it, and lift only after the wrong load stops moving.',
    politician: 'You keep the trapped person talking, calm, and ready. Clear words turn a rescue into a task rather than a panic.',
    teacher: 'You explain each movement before asking for it, turning fear into one small action at a time.',
    administrator: 'You order the rescue: air first, escape route second, weight third. The sequence keeps panic from taking another victim.',
    'police-officer': 'You check for threat, egress, and whether the voice under the wreckage is alone. The building is not the only danger in the old world.',
    firefighter: 'Training takes over. Smoke, collapse, crush injury, and unstable structure become problems with familiar warnings.',
    nurse: 'You watch circulation, breathing, shock, and the first signs that the trapped body may fail once the pressure is released.',
    doctor: 'You recognize the danger of sudden release after crush injury. The rescue has to be gentle even when every second feels urgent.',
    investor: 'You measure the trade: strain, time, noise, and the chance of leaving both of you trapped. Then you choose the route with the best future return.',
    mechanic: 'You work backward from the support holding the broken weight. One brace, one lever, one careful inch.',
    missionary: 'You say their name often enough for the voice beneath the rubble to remain a person, not a task.',
  }
  return [
    location[locationId ?? ''] ?? 'The collapse has trapped a familiar person beneath wreckage.',
    calamity[calamityId ?? ''] ?? 'The world has gone quiet around the rescue.',
    item[itemId ?? ''] ?? 'You use what remains in your hands.',
    skill[backgroundId ?? ''] ?? 'Instinct and care guide the first difficult decision.',
  ]
}

export const shelterChoices = [
  {
    id: 'apartments',
    name: 'Reinforced Apartments',
    title: 'Secure a nearby apartment block',
    description: 'A roof, storage, and defensible stairs—but someone may already hold the top floors.',
    art: 'factory',
  },
  {
    id: 'road-camp',
    name: 'Roadside Camp',
    title: 'Build a camp beside the road',
    description: 'Mobility and fresh sightlines, at the cost of comfort, safety, and weather protection.',
    art: 'road',
  },
  {
    id: 'river-settlement',
    name: 'River Settlement',
    title: 'Follow the marked route to the river',
    description: 'Water, trade, and other people—but every established community has rules and politics.',
    art: 'church',
  },
]

export const restStories = [
  {
    id: 'old-routine',
    speaker: 'Coworker',
    text: 'For a while, neither of you speaks. The routine finally breaks when your coworker laughs and admits they keep expecting an alarm clock, a coffee pot, and a manager asking where the report went.',
    options: [
      { id: 'listen', label: 'Ask what they miss most', after: 'They talk about ordinary noise—buses, printers, a neighbor’s television. The answer is more honest than grief has been for either of you.', energy: 18, xp: 8 },
      { id: 'quiet', label: 'Let the memory pass quietly', after: 'You do not interrupt the silence. Eventually, both of you sleep a little, steadier for having shared the same hour.', energy: 25, xp: 5 },
    ],
  },
  {
    id: 'first-duty',
    speaker: 'Coworker',
    text: 'Your coworker offers to take the next watch, but their hands shake every time a loose pipe moves. They insist the shaking is cold, then ask what job you would have had them do in the old world today.',
    options: [
      { id: 'reassure', label: 'Reassure them that roles can change', after: 'They nod, then volunteer to sort the food again. The task is small enough to become proof that fear is not the only thing still working.', energy: 17, xp: 10 },
      { id: 'plan', label: 'Build a watch schedule together', after: 'You divide the night into clear responsibilities. It is not safety, but it is a plan both of you can hold.', energy: 20, xp: 12 },
    ],
  },
  {
    id: 'future-room',
    speaker: 'Coworker',
    text: '“If we stay,” they ask, “what is this place supposed to become?” Outside, a curtain moves in a room that has no one to move it.',
    options: [
      { id: 'shelter', label: 'A shelter before it is a home', after: 'You list the first needs: water, food, a clear exit, and a door that closes. The next day feels possible because tomorrow has been given shape.', energy: 18, xp: 14 },
      { id: 'home', label: 'A home worth defending', after: 'They repeat the phrase and smile as if it is too ambitious to be safe. Then they point out three places that could become useful.', energy: 20, xp: 12 },
    ],
  },
]

export function prologueEscalation(locationId: string | null, calamityId: string | null): string[] {
  const aiSpecific = calamityId === 'ai-takeover'
    ? 'The city systems respond with a voice that is calm and wrong: evacuation routes close one by one, doors lock in the name of safety, and the last public screen identifies human movement as the problem.'
    : 'Emergency channels begin contradicting one another. A route marked safe becomes a line of abandoned cars, then the route everyone else has begun to follow.'
  const location = {
    'grocery-store': 'At the grocery store, the price labels vanish beneath hands, broken glass, and arguments. Within an hour, people stop asking permission to take anything.',
    'on-the-road': 'On the road, one stopped truck becomes ten, then a mile of engines cooling without drivers. A side road that looked empty becomes the only direction anyone still trusts.',
    home: 'At home, neighbors knock first, pound second, and finally move through the street without caring whose house they leave behind.',
    work: 'At work, the office alarms continue after the staff has scattered. Every department becomes a small camp, and every exit becomes a different rumor.',
    'friend-house': 'At the friend’s house, familiar rooms become a command post. Maps cover the table, but the back door keeps opening for people carrying worse news.',
    nightclub: 'Inside the nightclub, emergency lighting keeps the dance floor visible. The crowd surges toward each exit until the last song is replaced by the sound of glass and screaming.',
    hotel: 'At the hotel, the lobby fills with travelers who do not know which direction is home. The desk clerk writes names in a notebook because the computer no longer answers.',
    hiking: 'On the trail, distant emergency warnings are replaced by a line of smoke across the valley. You understand the collapse not from a broadcast, but from how many people stop coming back from town.',
  }[locationId ?? ''] ?? 'The place where you stood becomes a place to leave. The old room, road, or crowd no longer protects anyone.'
  return [
    `${location} The first hour is movement without distance: rumors, alarms, and people trying to decide what is real before the next thing changes.`,
    aiSpecific,
    calamityId === 'nuclear-fallout'
      ? 'Hours later, the sky has a color it did not have before. A dry wind carries dust over the road, and people who laughed at the first warning begin sealing windows with tape.'
      : 'Hours later, sirens fail, a fire spreads across a roof, and someone with a weapon decides they do not have to wait for the old rules anymore. This is when panic stops being a moment and becomes the new condition.',
    'You move with the nearest flow of people, then break away when it turns dangerous. At dusk you discover that a familiar voice has been calling from a damaged structure beside your route—weak, disoriented, and too close to the collapse to leave unheard.',
  ]
}

export function relationshipLeadIn(relation: string, history: string, genderedName: string) {
  return `${genderedName} is ${relation}. ${history} The sound of the voice is enough to place the shape of a shared past, even before you can see a face.`
}
