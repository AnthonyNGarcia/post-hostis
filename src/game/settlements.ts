import type { CompanionTask, GameSettings, PrologueState, ShelterState, ShelterType } from './types'

export interface ShelterChoice {
  id: ShelterType
  name: string
  title: string
  description: string
  art: string
  startingBonuses: string
}

export interface ShelterDefinition {
  id: ShelterType
  name: string
  description: string
  security: number
  comfort: number
  water: number
  food: number
  population: number
  standing: number
  residents: string[]
  rules: string[]
  jobs: CompanionTask[]
}

const definitions: Record<ShelterType, ShelterDefinition> = {
  apartments: {
    id: 'apartments', name: 'Reinforced Apartments', description: 'A defensible apartment block with storage, a roof, and an uncertain upper floor.',
    security: 2, comfort: 2, water: 1, food: 0, population: 2, standing: 0,
    residents: ['Ana Ortiz — floor captain', 'Harlan — supplies and doors', 'Mina — upper-floor watcher'],
    rules: ['No open flame above the second floor.', 'Every entrance remains braced except one marked exit.', 'Found food is counted before it is used.'],
    jobs: ['guard', 'firewood', 'salvage', 'forage', 'scout', 'train', 'craft', 'garden', 'tend-water'],
  },
  'road-camp': {
    id: 'road-camp', name: 'Roadside Camp', description: 'A light camp beside the old highway: mobile, visible, exposed, and ready to leave.',
    security: 0, comfort: 0, water: 0, food: 0, population: 2, standing: 0,
    residents: ['Rin — route watcher', 'Osei — camp cook'],
    rules: ['Keep packs ready before dark.', 'No loud tools after dusk.', 'Leave no one asleep beside the road.'],
    jobs: ['guard', 'firewood', 'forage', 'scout', 'hunt', 'train'],
  },
  'river-settlement': {
    id: 'river-settlement', name: 'River Settlement', description: 'A river community with water, trade, guards, rules, and more than thirty pairs of eyes.',
    security: 3, comfort: 2, water: 4, food: 2, population: 34, standing: 12,
    residents: ['Mara Dey — water steward', 'Ellis Finch — scout captain', 'Nadi Kline — quartermaster', 'Sol Venn — medic', 'Omar Bell — gate keeper'],
    rules: ['Weapons stay covered inside the water perimeter.', 'Every capable resident contributes one task or one share.', 'River water is boiled or tested before it enters public stores.', 'No one recruits by threat inside the settlement.'],
    jobs: ['guard', 'firewood', 'forage', 'scout', 'hunt', 'garden', 'tend-water', 'craft', 'train'],
  },
  'friend-house': {
    id: 'friend-house', name: 'Friend’s House Shelter', description: 'The familiar house where the collapse found you, with personal caches and one person who still trusts the old route.',
    security: 1, comfort: 4, water: 2, food: 1, population: 3, standing: 0,
    residents: ['Riley Voss — homeowner and old friend', 'Ms. Cantu — neighbor across the street'],
    rules: ['The back room remains a fallback refuge.', 'Nothing gets burned until the chimney is checked.', 'Personal stores are shared by agreement, not assumed.'],
    jobs: ['guard', 'firewood', 'salvage', 'forage', 'garden', 'tend-water', 'craft', 'train'],
  },
}

export function shelterChoicesFor(prologue: PrologueState): ShelterChoice[] {
  const choices: ShelterChoice[] = [
    { id: 'apartments', name: 'Reinforced Apartments', title: 'Secure a nearby apartment block', description: 'A roof, storage, and defensible stairs—but several residents already hold the upper floors.', art: 'factory', startingBonuses: 'Security +2 · Comfort +2 · 3 residents' },
    { id: 'road-camp', name: 'Roadside Camp', title: 'Build a camp beside the road', description: 'Mobility and fresh sightlines, at the cost of comfort, safety, and weather protection.', art: 'road', startingBonuses: 'Fast travel · Low security · 2 route watchers' },
    { id: 'river-settlement', name: 'River Settlement', title: 'Follow the marked route to the river', description: 'Water, trade, and thirty-four people protected by rules, work, and a guarded perimeter.', art: 'church', startingBonuses: 'Water +4 · Population 34 · Standing 12' },
  ]
  if (prologue.locationId === 'friend-house') {
    choices.unshift({
      id: 'friend-house',
      name: 'Friend’s House Shelter',
      title: 'Return to the friend’s house',
      description: 'You remember the exits, the cellar, and where supplies were hidden. Your friend is still there, alive—but the house is no longer private.',
      art: 'factory',
      startingBonuses: 'Comfort +4 · Friend companion · personal cache',
    })
  }
  return choices
}

export function createShelter(id: ShelterType, customName?: string): ShelterState {
  const definition = definitions[id]
  return {
    id,
    name: customName ?? definition.name,
    type: id,
    description: definition.description,
    security: definition.security,
    comfort: definition.comfort,
    water: definition.water,
    food: definition.food,
    population: definition.population,
    standing: definition.standing,
    contributionDue: id === 'river-settlement',
    residents: [...definition.residents],
    rules: [...definition.rules],
    upgrades: [],
  }
}

export function shelterDefinition(id: string) {
  return definitions[id as ShelterType] ?? definitions.apartments
}

export function availableCompanionJobs(id: string) {
  return shelterDefinition(id).jobs
}

export interface ContributionOption {
  id: string
  title: string
  description: string
  pg: string
  immersive: string
  energy: number
  food: number
  material?: string
  standing: number
  security?: number
  water?: number
  xp: number
  requirement?: { charisma: number }
}

export const contributionOptions: ContributionOption[] = [
  {
    id: 'gate-watch', title: 'Take a gate watch', description: 'Spend one period watching the lower river approach.',
    pg: 'Mara assigns a watch sector and explains which routes are safe. You leave the gate with a clearer view of the settlement.',
    immersive: 'Rain, smoke, and one distant lantern become your work for the afternoon. Mara marks every face on the return path, then asks you to remember which one never crossed the rope.',
    energy: -10, food: 0, standing: 8, security: 1, xp: 15,
  },
  {
    id: 'share-food', title: 'Share 2 food with the common pot', description: 'Give a visible, auditable share to the communal meal.',
    pg: 'You place two rations in the common pot. No speech is offered and none is required.',
    immersive: 'The food is opened in public, counted once, and stirred into a pot too large for the quantity. Mara marks your share on a wall ledger where everybody can see it.',
    energy: -2, food: -2, standing: 12, xp: 12,
  },
  {
    id: 'repair-water', title: 'Repair the public water line', description: 'Use 2 salvage metal to restore a leaking valve.',
    pg: 'You repair the line while the quartermaster checks the work. By dusk, less water is lost to the ground.',
    immersive: 'The valve screams before it closes. Brown water runs over the basin, then clear water finds the pipe, and the whole settlement line seems to exhale at once.',
    energy: -15, food: 0, material: 'scrap-metal', standing: 16, water: 2, xp: 22,
  },
  {
    id: 'settle-dispute', title: 'Mediate a ration dispute', description: 'Charisma 6: keep one camp argument from becoming a settlement rule.',
    pg: 'You ask both households to explain what they fear. The quartermaster accepts a compromise and the crowd disperses.',
    immersive: 'The argument is about one ration, but the wound is years older: who was fed, who waited, and who believes waiting has become permission to steal. You make the rule sound like it belongs to everyone.',
    energy: -6, food: 0, standing: 22, xp: 30, requirement: { charisma: 6 },
  },
]

export function contributionText(option: ContributionOption, settings: GameSettings) {
  return settings.filterMode === 'pg' ? option.pg : option.immersive
}

export function applyNightlyShelterState(shelter: ShelterState) {
  let changes = ''
  let water = shelter.water
  let security = shelter.security
  let standing = shelter.standing
  if (shelter.id === 'river-settlement' && shelter.contributionDue) {
    standing = Math.max(0, standing - 5)
    changes = 'You did not contribute to the river community today. Mara notes the omission; standing with the settlement falls by 5.'
  }
  if (shelter.upgrades.includes('rain-collector')) water += 2
  if (shelter.upgrades.includes('watchtower')) security += 1
  if (shelter.upgrades.includes('greenhouse')) changes += ' The greenhouse keeps working through the night, and its next harvest advances.'
  return {
    ...shelter,
    water,
    security,
    standing,
    contributionDue: shelter.id === 'river-settlement',
    lastDailyReport: changes || undefined,
  }
}
