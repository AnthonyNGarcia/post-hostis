import type { AttributeName, Attributes, Companion, CompanionTask, GameSave, InventoryItem, PrologueState, ShelterState } from './types'
import { createItem, itemCatalog } from './items'

export interface AcquaintanceRelation {
  id: string
  label: string
  history: string
  trust: number
  baseAttributes: Partial<Attributes>
  role: string
}

export const acquaintanceRelations: AcquaintanceRelation[] = [
  { id: 'coworker', label: 'a coworker', history: 'You shared the same workplace and a few unfinished conversations, but never the sort of life that would make a rescue feel certain.', trust: 24, baseAttributes: { intelligence: 1 }, role: 'The familiar face from work' },
  { id: 'neighbor', label: 'a former neighbor', history: 'You lived near enough to borrow tools, recognize footsteps, and know when a porch light should be on.', trust: 34, baseAttributes: { perception: 1 }, role: 'The neighbor who knew your routines' },
  { id: 'old-friend', label: 'an old friend', history: 'Years separated you, but the voice still carries memories from before work, family, and distance made you strangers in slow motion.', trust: 46, baseAttributes: { charisma: 1, endurance: 1 }, role: 'A friendship interrupted by adulthood' },
  { id: 'cousin', label: 'a distant cousin', history: 'You saw one another at family gatherings more than anyone expects, then shared every old family story without sharing an ordinary week.', trust: 38, baseAttributes: { endurance: 1 }, role: 'Distant family, suddenly close' },
  { id: 'classmate', label: 'a former classmate', history: 'You remember a desk, a shared project, and the promise to stay in touch that neither of you managed to keep.', trust: 30, baseAttributes: { intelligence: 1 }, role: 'The one from school' },
  { id: 'friend-relative', label: 'the sibling of an old friend', history: 'You never knew them well, but they knew your name through someone you both remember. That borrowed history is enough to stop a stranger from becoming a threat.', trust: 28, baseAttributes: { charisma: 1 }, role: 'A familiar story from a different person' },
  { id: 'cafe-regular', label: 'a regular from the same café', history: 'You knew their order and preferred seat better than their plans. Ordinary routines became a kind of friendship neither of you named.', trust: 27, baseAttributes: { perception: 1, charisma: 1 }, role: 'A face from the morning queue' },
  { id: 'former-tenant', label: 'a former tenant or landlord', history: 'Rent, repairs, and a hundred practical conversations created a relationship that had never needed warmth to become dependable.', trust: 25, baseAttributes: { strength: 1 }, role: 'A person from the old household' },
]

export function randomAcquaintance() {
  return acquaintanceRelations[Math.floor(Math.random() * acquaintanceRelations.length)]
}

export function randomCompanionName(gender: 'male' | 'female', fallback = '') {
  const male = ['James', 'Daniel', 'Michael', 'Robert', 'David', 'Andrew', 'Samuel', 'Thomas', 'Eli', 'Marcus', 'Jonah', 'Victor', 'Caleb', 'Isaac', 'Owen', 'Noah']
  const female = ['Sarah', 'Emily', 'Jessica', 'Rachel', 'Amanda', 'Rebecca', 'Megan', 'Nora', 'Mara', 'Leah', 'Grace', 'Riley', 'Clara', 'Iris', 'Talia', 'Naomi']
  const pool = gender === 'male' ? male : female
  const eligible = pool.filter((name) => name.toLowerCase() !== fallback.toLowerCase())
  return eligible[Math.floor(Math.random() * eligible.length)] ?? pool[0]
}

const baseline: Attributes = { charisma: 3, intelligence: 3, strength: 3, endurance: 3, perception: 3 }

function makeCompanion({ id, name, relationship, description, attributes, inventory = [], inParty = false, task = 'idle', trust = 35, traitId = null }: {
  id: string
  name: string
  relationship: string
  description: string
  attributes?: Partial<Attributes>
  inventory?: InventoryItem[]
  inParty?: boolean
  task?: CompanionTask
  trust?: number
  traitId?: string | null
}): Companion {
  const stats = { ...baseline, ...attributes }
  const maxHealth = 55 + stats.endurance * 8
  const maxEnergy = 50 + stats.endurance * 5
  return {
    id,
    name,
    relationship,
    description,
    backgroundId: traitId,
    attributes: stats,
    maxHealth,
    health: maxHealth,
    maxEnergy,
    energy: maxEnergy,
    trust,
    morale: 55 + Math.round(trust / 3),
    inventory,
    inParty,
    task,
    traitId,
    skills: [],
  }
}

export function createAcquaintanceCompanion(prologue: PrologueState): Companion {
  const relation = acquaintanceRelations.find((item) => item.id === prologue.acquaintanceRelationId) ?? acquaintanceRelations[0]
  const roleItems: Record<string, InventoryItem[]> = {
    coworker: [createItem('batteries'), createItem('cloth')],
    neighbor: [createItem('pocket-knife'), createItem('clean-water')],
    'old-friend': [createItem('field-dressing')],
    cousin: [createItem('clean-water')],
    classmate: [createItem('book')],
    'friend-relative': [createItem('ration-pack')],
    'cafe-regular': [createItem('clean-water'), createItem('breakfast-bar')],
    'former-tenant': [createItem('scrap-metal'), createItem('flashlight')],
  }
  return makeCompanion({
    id: 'acquaintance',
    name: prologue.coworkerName || 'A Familiar Voice',
    relationship: relation.label,
    description: relation.history,
    attributes: relation.baseAttributes,
    inventory: roleItems[relation.id] ?? [],
    inParty: true,
    trust: relation.trust,
    traitId: prologue.backgroundId,
  })
}

export const companionTemplates = {
  friend: { id: 'friend-riley', name: 'Riley Voss', relationship: 'Friend', description: 'The friend whose house you were visiting. Practical, stubborn, and unwilling to abandon a good place without a fight.', attributes: { charisma: 4, intelligence: 4, strength: 4, endurance: 4, perception: 3 }, inventory: ['field-dressing', 'clean-water'], trust: 52, traitId: 'handyman' },
  nightclerk: { id: 'nora-hale', name: 'Nora Hale', relationship: 'Night clerk', description: 'A night clerk who knew which hotel rooms had supplies, faulty locks, and guests who never checked out.', attributes: { charisma: 4, intelligence: 4, strength: 2, endurance: 4, perception: 5 }, inventory: ['watch', 'field-dressing'], trust: 34, traitId: 'administrator' },
  orchardist: { id: 'tomas-reed', name: 'Tomas Reed', relationship: 'Orchard keeper', description: 'A quiet grower with a patient eye for soil, weather, and people who take more than windfall.', attributes: { charisma: 3, intelligence: 4, strength: 4, endurance: 5, perception: 4 }, inventory: ['pocket-knife', 'seed-packet'], trust: 28, traitId: 'farmer' },
  raider: { id: 'june-crow', name: 'June Crow', relationship: 'Former raider scout', description: 'A dangerous guide who left a crew after deciding hunger was not the same thing as a cause.', attributes: { charisma: 4, intelligence: 3, strength: 5, endurance: 4, perception: 6 }, inventory: ['pocket-knife', 'ammunition'], trust: 12, traitId: 'police-officer' },
  medic: { id: 'dr-malik', name: 'Dr. Imani Malik', relationship: 'Field doctor', description: 'A physician who treats diagnosis as a promise to observe before acting and to keep learning after every mistake.', attributes: { charisma: 4, intelligence: 7, strength: 3, endurance: 4, perception: 5 }, inventory: ['field-dressing', 'antibiotics'], trust: 25, traitId: 'doctor' },
  mechanic: { id: 'owen-park', name: 'Owen Park', relationship: 'Fleet mechanic', description: 'A mechanic with a calm manner, a violent dislike of waste, and the habit of listening to machines before touching them.', attributes: { charisma: 2, intelligence: 6, strength: 5, endurance: 5, perception: 4 }, inventory: ['multi-tool', 'repair-manual'], trust: 30, traitId: 'mechanic' },
  radio: { id: 'maya-toll', name: 'Maya Toll', relationship: 'Radio operator', description: 'A patient radio operator who can identify a repeater by the rhythm of its static and a person by the lie in their voice.', attributes: { charisma: 4, intelligence: 6, strength: 2, endurance: 4, perception: 6 }, inventory: ['radio', 'batteries'], trust: 22, traitId: 'programmer' },
  nurse: { id: 'eli-turner', name: 'Eli Turner', relationship: 'Community nurse', description: 'A nurse who kept triage running in the shelter after the hospital doors closed.', attributes: { charisma: 5, intelligence: 5, strength: 3, endurance: 5, perception: 5 }, inventory: ['field-dressing', 'pain-relief'], trust: 36, traitId: 'nurse' },
  hunter: { id: 'sana-dell', name: 'Sana Dell', relationship: 'Trail hunter', description: 'A deliberate hunter who considers a wounded animal a heavier responsibility than an empty pack.', attributes: { charisma: 3, intelligence: 4, strength: 5, endurance: 6, perception: 7 }, inventory: ['pocket-knife', 'field-notebook'], trust: 20, traitId: 'farmer' },
  preacher: { id: 'leo-march', name: 'Leo March', relationship: 'Community organizer', description: 'A former missionary who learned that hope is useful only when it becomes food, shelter, and work.', attributes: { charisma: 7, intelligence: 4, strength: 3, endurance: 5, perception: 4 }, inventory: ['book', 'cloth'], trust: 33, traitId: 'missionary' },
}

export type CompanionTemplateId = keyof typeof companionTemplates

export function createCompanionFromTemplate(templateId: CompanionTemplateId | string): Companion | null {
  const template = companionTemplates[templateId as CompanionTemplateId]
  if (!template) return null
  return makeCompanion({
    ...template,
    inventory: template.inventory.map((id) => createItem(id)),
    inParty: false,
    task: 'idle',
  })
}

export function partyCapacity(playerCharisma: number) {
  return 2 + Math.floor(playerCharisma / 5)
}

export function partyAttributes(base: Attributes, companions: Companion[]): Attributes {
  const result = { ...base }
  companions.filter((companion) => companion.inParty && companion.health > 0).forEach((companion) => {
    (Object.keys(result) as AttributeName[]).forEach((attribute) => {
      result[attribute] += Math.max(1, Math.floor(companion.attributes[attribute] / 2))
    })
  })
  return result
}

export function activeCompanions(saveOrCompanions: Companion[] | GameSave) {
  const companions = Array.isArray(saveOrCompanions) ? saveOrCompanions : saveOrCompanions.game?.companions ?? []
  return companions.filter((companion) => companion.inParty && companion.health > 0)
}

export function normalizeCompanion(companion: Companion): Companion {
  const maxHealth = companion.maxHealth || 55 + (companion.attributes?.endurance ?? 3) * 8
  const maxEnergy = companion.maxEnergy || 50 + (companion.attributes?.endurance ?? 3) * 5
  return {
    ...makeCompanion({
      id: companion.id,
      name: companion.name,
      relationship: companion.relationship,
      description: companion.description,
      attributes: companion.attributes,
      inventory: companion.inventory ?? [],
      inParty: companion.inParty,
      task: companion.task ?? 'idle',
      trust: companion.trust,
      traitId: companion.traitId,
    }),
    ...companion,
    attributes: { ...baseline, ...companion.attributes },
    inventory: (companion.inventory ?? []).map((item) => itemCatalog[item.id] ? { ...itemCatalog[item.id], ...item } : item),
    maxHealth,
    health: Math.min(companion.health ?? maxHealth, maxHealth),
    maxEnergy,
    energy: Math.min(companion.energy ?? maxEnergy, maxEnergy),
    skills: companion.skills ?? [],
  }
}

export interface CompanionTaskDefinition {
  id: CompanionTask
  name: string
  description: string
  requiresUpgrade?: string
  requiresItem?: string
  bestAttribute?: AttributeName
  baseReport: string
}

export const companionTasks: CompanionTaskDefinition[] = [
  { id: 'idle', name: 'Keep company', description: 'Recover energy and morale. Available everywhere.', baseReport: 'rested and helped keep the shelter calm' },
  { id: 'firewood', name: 'Gather firewood', description: 'Collect dry wood and light construction fuel.', bestAttribute: 'endurance', baseReport: 'brought back dry lumber and checked nearby smoke' },
  { id: 'forage', name: 'Forage nearby', description: 'Search for edible plants and overlooked supplies.', bestAttribute: 'perception', baseReport: 'foraged close to shelter and tested what was safe' },
  { id: 'salvage', name: 'Salvage nearby wrecks', description: 'Recover low-risk metal and repair material.', bestAttribute: 'intelligence', baseReport: 'worked through nearby wreckage for useful material' },
  { id: 'guard', name: 'Guard the shelter', description: 'Watch approaches and improve shelter security.', bestAttribute: 'perception', baseReport: 'kept watch and marked the quiet approaches' },
  { id: 'scout', name: 'Scout independently', description: 'Explore a short route and report supplies or danger.', bestAttribute: 'perception', baseReport: 'scouted one route and returned with local intelligence' },
  { id: 'hunt', name: 'Hunt', description: 'Use a bow and fieldcraft to secure food.', requiresItem: 'hunting-bow', bestAttribute: 'perception', baseReport: 'hunted carefully and returned with field-dressed food' },
  { id: 'garden', name: 'Tend the greenhouse', description: 'Maintain crops, water, and seed rows.', requiresUpgrade: 'greenhouse', bestAttribute: 'intelligence', baseReport: 'tended the crops and protected the next harvest' },
  { id: 'tend-water', name: 'Tend water systems', description: 'Maintain rain capture and filtration.', requiresUpgrade: 'rain-collector', bestAttribute: 'intelligence', baseReport: 'cleared, tested, and refilled the water system' },
  { id: 'craft', name: 'Make repairs', description: 'Use a workshop to prepare tools and shelter materials.', requiresUpgrade: 'workshop', bestAttribute: 'intelligence', baseReport: 'completed repairs and set aside prepared material' },
  { id: 'train', name: 'Train and teach', description: 'Build skills and trust with the group.', bestAttribute: 'charisma', baseReport: 'ran a short lesson and shared survival knowledge' },
]

export interface TaskReport {
  companionId: string
  title: string
  text: string
  food: number
  money: number
  itemIds: string[]
  security: number
  water: number
  health: number
  trust: number
  energy: number
}

function companionHasItem(companion: Companion, id: string) {
  return companion.inventory.some((item) => item.id === id && item.equipped)
}

export function resolveCompanionTask(companion: Companion, shelter: ShelterState): TaskReport {
  const definition = companionTasks.find((task) => task.id === companion.task) ?? companionTasks[0]
  const effective = companionEffectiveAttributes(companion)
  const stat = definition.bestAttribute ? effective[definition.bestAttribute] : 3
  const report: TaskReport = {
    companionId: companion.id,
    title: `${companion.name}: ${definition.name}`,
    text: `${companion.name} ${definition.baseReport}.`,
    food: 0,
    money: 0,
    itemIds: [],
    security: 0,
    water: 0,
    health: 0,
    trust: 1,
    energy: -10,
  }
  if (companion.task === 'idle') {
    report.text = `${companion.name} rested, helped with small shelter chores, and used the quiet to recover.`
    report.energy = 18
    report.health = 3
    report.trust = 2
  }
  if (companion.task === 'forage') {
    report.food = 1 + (stat >= 5 ? 1 : 0) + (Math.random() < 0.2 ? 1 : 0)
    if (stat >= 7) report.itemIds.push('field-notebook')
    report.text = `${companion.name} found ${report.food} food and returned with a careful note about which patches are still safe.`
  }
  if (companion.task === 'firewood') {
    report.itemIds.push('lumber', ...(stat >= 5 ? ['lumber'] : []))
    report.security = 1
    report.text = `${companion.name} brought dry lumber, cleared a firebreak, and marked the route for a repeat trip.`
  }
  if (companion.task === 'salvage') {
    report.itemIds.push('scrap-metal', ...(stat >= 6 ? ['scrap-metal'] : []))
    if (Math.random() < 0.15) report.health = -5
    report.money = stat >= 5 ? 2 : 0
    report.text = `${companion.name} stripped useful parts without touching the unstable structures nearby. The return pile is small, clean, and usable.`
  }
  if (companion.task === 'guard') {
    report.security = 1 + (stat >= 6 ? 1 : 0)
    report.text = `${companion.name} watched the approaches, replaced one poor sightline marker, and recorded the sounds to worry about next time.`
  }
  if (companion.task === 'scout') {
    report.money = stat >= 5 ? 2 : 0
    report.security = stat >= 6 ? 1 : 0
    if (stat >= 6) report.itemIds.push('field-notebook')
    report.text = `${companion.name} followed a short route, avoided a trapped road, and mapped a repeatable path back.`
  }
  if (companion.task === 'hunt') {
    if (!companionHasItem(companion, 'hunting-bow')) {
      report.text = `${companion.name} could not hunt without a bow and marked the task as blocked.`
      report.energy = 0
      report.trust = -1
    } else {
      report.food = 2 + (stat >= 6 ? 2 : 0)
      report.energy = -18
      report.text = `${companion.name} used the bow, field-dressed the result cleanly, and brought ${report.food} food back to shelter.`
    }
  }
  if (companion.task === 'garden') {
    if (!shelter.upgrades.includes('greenhouse')) {
      report.text = `${companion.name} found no working greenhouse and returned without progress.`
      report.energy = 0
    } else {
      report.food = 3 + (stat >= 5 ? 2 : 0)
      report.water = -1
      report.text = `${companion.name} protected the seed trays and harvested ${report.food} food from the shelter greenhouse.`
    }
  }
  if (companion.task === 'tend-water') {
    report.water = 2 + (stat >= 5 ? 1 : 0)
    report.text = `${companion.name} cleaned the collection line, checked the filter, and restored ${report.water} water units.`
  }
  if (companion.task === 'craft') {
    report.itemIds.push('scrap-metal')
    report.security = 1
    report.text = `${companion.name} completed small repairs and staged useful material near the workbench.`
  }
  if (companion.task === 'train') {
    report.trust = 3
    report.energy = -6
    report.text = `${companion.name} ran a short lesson in survival, repairs, or first aid. The group feels more coordinated afterward.`
  }
  return report
}

export function companionEffectiveAttributes(companion: Companion): Attributes {
  const result = { ...companion.attributes }
  companion.inventory.filter((item) => item.equipped).forEach((item) => {
    Object.entries(item.bonuses ?? {}).forEach(([key, value]) => {
      result[key as AttributeName] += value ?? 0
    })
  })
  return result
}
